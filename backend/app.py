import os
import numpy as np
from flask_cors import CORS
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import pickle
import re

# Initialize Flask to serve the root folder where index.html is now located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(BASE_DIR, "..")

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
CORS(app)

# Database Configuration (Defaults to local SQLite if DATABASE_URL is missing)
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'sqlite:///local_fallback.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class PredictionLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text_snippet = db.Column(db.String(1000), nullable=False)
    ai_probability = db.Column(db.Float, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

with app.app_context():
    db.create_all()

@app.route("/")
def index():
    return app.send_static_file("index.html")

# Safely load the model from the correct path relative to this script
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "model", "model.pkl")
VEC_PATH = os.path.join(BASE_DIR, "..", "model", "vectorizer.pkl")

# Load only if files exist
try:
    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    with open(VEC_PATH, "rb") as f:
        vectorizer = pickle.load(f)
except Exception as e:
    print(f"Error loading models: {e}")
    model = None
    vectorizer = None

def clean_text(text):
    if not text:
        return ""
    # Allow TfidfVectorizer to handle lowering and regex parsing correctly.
    # We MUST NOT strip punctuation because AI text detection relies on it heavily!
    return text

@app.route("/predict", methods=["POST"])
def predict():
    if not model or not vectorizer:
        return jsonify({"error": "Model not loaded properly on server"}), 500

    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400

        # Handle batch prediction (for sentences)
        if "texts" in data:
            texts = [t for t in data["texts"] if t.strip()]
            if not texts:
                return jsonify({"probabilities": []})
            vec = vectorizer.transform(texts)
            # Class 0 is AI
            probs = model.predict_proba(vec)[:, 0]
            return jsonify({"probabilities": probs.tolist()})

        # Handle single prediction
        elif "text" in data:
            text = data.get("text", "")
            if not text.strip():
                return jsonify({"error": "Text is empty or invalid"}), 400

            vec = vectorizer.transform([text]) # True AI dataset loaded
            
            # In the akoukas dataset, Label 0 is AI, Label 1 is Human.
            # So predict_proba(vec)[0][0] is the AI probability!
            prob = model.predict_proba(vec)[0][0]
            
            # Extract ML Explainability Coefficients
            feature_names = np.array(vectorizer.get_feature_names_out())
            coefs = model.coef_[0] # Positive pushes to Class 1 (Human), Negative to Class 0 (AI)
            
            active_indices = vec.nonzero()[1]
            active_words = feature_names[active_indices]
            active_coefs = coefs[active_indices]
            
            word_coef_pairs = list(zip(active_words, active_coefs))
            word_coef_pairs.sort(key=lambda x: x[1])
            
            # Most negative coefficients are strong Class 0 (AI) indicators
            ai_words = [w for w, c in word_coef_pairs if c < -0.1][:5]
            # Most positive coefficients are strong Class 1 (Human) indicators
            human_words = [w for w, c in word_coef_pairs if c > 0.1][-5:][::-1]

            # HEURISTIC ENSEMBLE FALLBACK
            # Boosts AI probability for known ChatGPT lexicon missing from small training dataset
            lower_text = text.lower()
            ai_lexicon = ["as an ai", "as an artificial intelligence", "delve", "tapestry", "bustling", "realm", "multifaceted", "in conclusion", "important to note", "landscape", "crucial", "testament", "beacon", "unleash", "navigating", "dynamic", "ever-evolving", "symbiotic", "intricate", "moreover", "furthermore", "worth noting", "transformative", "paradigm", "nuance", "fostering"]
            
            lexicon_hits = [word for word in ai_lexicon if word in lower_text]
            if len(lexicon_hits) > 0:
                prob = min(0.99, prob + (0.15 * len(lexicon_hits)))
                for hit in lexicon_hits:
                    if hit not in ai_words:
                        ai_words.insert(0, hit)
                ai_words = ai_words[:7]

            # Log prediction to relational database cleanly
            try:
                log_entry = PredictionLog(
                    text_snippet=text[:1000], 
                    ai_probability=float(prob)
                )
                db.session.add(log_entry)
                db.session.commit()
            except Exception as e:
                print(f"Warning: Database logging failed: {e}")

            return jsonify({
                "probability": float(prob),
                "explanations": {
                    "ai_indicators": ai_words,
                    "human_indicators": human_words
                }
            })

        return jsonify({"error": "Provide 'text' or 'texts'"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
