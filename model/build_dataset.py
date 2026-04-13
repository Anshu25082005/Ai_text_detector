import pandas as pd
import os
from datasets import load_dataset

def build():
    print("Fetching genuine real-world ChatGPT vs Human datasets...")
    
    try:
        # Load dataset containing nearly 50,000 real ChatGPT and Human conversational texts
        ds = load_dataset('akoukas/human-vs-chatgpt', split='train')
        
        # We shuffle to map the 3k items robustly
        ds = ds.shuffle(seed=42)
        df = ds.to_pandas()
        
        output_path = "../data/dataset.csv"
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        df.to_csv(output_path, index=False)
        
        print(f"Successfully downloaded and saved {len(df)} real-world text samples to {output_path}!")
    except Exception as e:
        print(f"Failed to fetch real data: {e}")

if __name__ == "__main__":
    build()
