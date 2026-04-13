document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const textInput = document.getElementById('textInput');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const wordCount = document.getElementById('wordCount');
    const clearBtn = document.getElementById('clearBtn');
    const copyBtn = document.getElementById('copyBtn');
    const exampleSelector = document.getElementById('exampleSelector');
    
    // Result elements
    const resultPercentage = document.getElementById('resultPercentage');
    const scoreCirclePath = document.getElementById('scoreCirclePath');
    const resultText = document.getElementById('resultText');
    const legendBox = document.getElementById('legendBox');
    
    // Overlay elements
    const deepAnalysisOverlay = document.getElementById('deepAnalysisOverlay');
    const historyPanel = document.getElementById('historyPanel');
    const historyList = document.getElementById('historyList');

    // New DOM Elements
    const homeView = document.getElementById('home-view');
    const appView = document.getElementById('app-view');
    const navHomeView = document.getElementById('navHomeView');
    const navAppView = document.getElementById('navAppView');
    const getStartedBtn = document.getElementById('getStartedBtn');
    const themeToggle = document.getElementById('themeToggle');
    
    // Stats Elements
    const statTotalScans = document.getElementById('statTotalScans');
    const statTotalWords = document.getElementById('statTotalWords');
    const statAvgAI = document.getElementById('statAvgAI');
    
    // Progress Overlay
    const progressOverlay = document.getElementById('progressOverlay');
    const progressBar = document.getElementById('progressBar');
    const progressStatus = document.getElementById('progressStatus');
    const progressDetail = document.getElementById('progressDetail');

    let mode = 'input'; // 'input' or 'results'
    
    // Stats State
    let totalScans = 0;
    let totalWordsAnalyzed = 0;
    let cumulativeScore = 0;

    // Routing Logic
    function switchView(view) {
        if (view === 'home') {
            homeView.style.display = 'flex';
            appView.style.display = 'none';
            navHomeView.classList.add('active');
            navAppView.classList.remove('active');
        } else {
            homeView.style.display = 'none';
            appView.style.display = 'flex';
            navAppView.classList.add('active');
            navHomeView.classList.remove('active');
        }
    }

    navHomeView.addEventListener('click', (e) => { e.preventDefault(); switchView('home'); });
    navAppView.addEventListener('click', (e) => { e.preventDefault(); switchView('app'); });
    getStartedBtn.addEventListener('click', () => switchView('app'));

    // Theme Toggle Logic
    const currentTheme = localStorage.getItem('theme') || 'dark';
    if (currentTheme === 'light') {
        document.body.classList.add('light-mode');
    }

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        if (document.body.classList.contains('light-mode')) {
            localStorage.setItem('theme', 'light');
        } else {
            localStorage.setItem('theme', 'dark');
        }
    });

    const templates = {
        ai: [
            "This research paper focuses on the development of conservation laws for invariant functionals containing compositions. Invariant functionals are mathematical expressions that remain unchanged under certain transformations. Compositions, on the other hand, refer to the act of combining two or more functions to create a new one. In this study, we apply the Noether's theorem to derive the conservation laws for invariant functionals containing compositions. We demonstrate the effectiveness of our approach by considering several examples, including systems governed by differential equations. The results of this study have important implications for the fields of physics, mathematics, and engineering, as conservation laws are fundamental to understanding the behavior of physical systems. Our findings can be used to develop more accurate models and simulations of complex systems, ultimately leading to improved design and control strategies.",
            "The research paper \"Effective potentials for quasicrystals from ab-initio data\" presents a method to construct effective interatomic potentials for quasicrystals using ab-initio data. The main theme of the paper is to provide a practical approach for the study of quasicrystals by developing simplified models that can be used to accurately predict their properties and behavior. The authors demonstrate the effectiveness of their approach by comparing the results of simulations using the effective potentials to those obtained from the ab-initio calculations. They conclude that their method is a promising tool for the study of quasicrystals and can lead to a better understanding of their unique properties.",
            "This research paper focuses on the study of black hole accretion in low states, specifically examining the electron heating process. The authors use numerical simulations to explore the behavior of electrons in the accretion disk and the resulting radiation emissions. They find that the heating of electrons due to turbulence in the disk plays a crucial role in determining the spectrum of radiation emitted by the black hole. The study provides important insights into the physics of black hole accretion and has implications for the interpretation of observational data."
        ],
        human: [
            "We construct a modification of the standard model which stabilizes the Higgs mass against quadratically divergent radiative corrections, using ideas originally discussed by Lee and Wick in the context of a finite theory of quantum electrodynamics. The Lagrangian includes new higher derivative operators. We show that the higher derivative terms can be eliminated by introducing a set of auxiliary fields; this allows for convenient computation and makes the physical interpretation more transparent. Although the theory is unitary, it does not satisfy the usual analyticity conditions.",
            "Any stretching of Ringel's non-Pappus pseudoline arrangement when projected into the Euclidean plane, implicitly contains a particular arrangement of nine triangles. This arrangement has a complex constraint involving the sines of its angles. These constraints cannot be satisfied by any projection of the initial arrangement. This is sufficient to prove Pappus's theorem. The derivation of the constraint is via systems of inequalities arising from the polar coordinates of the lines. These systems are linear in r for any given theta, and their solubility can be analysed in terms of the signs of determinants. The evaluation of the determinants is via a normal form for sums of products of sines, giving a powerful system of trigonometric identities. The particular result is generalized to arrangements derived from three edge connected totally cyclic directed graphs, conjectured to be sufficient for a complete analysis of angle constraining arrangements of lines, and thus a full response to Ringel's slope conjecture. These methods are generally applicable to the realizability problem for rank 3 oriented matroids.",
            "The recent detection of the hydrocarbon anion C6H- in the interstellar medium has led us to investigate the synthesis of hydrocarbon anions in a variety of interstellar and circumstellar environments. We find that the anion/neutral abundance ratio can be quite large, on the order of at least a few percent, once the neutral has more than five carbon atoms. Detailed modeling shows that the column densities of C6H- observed in IRC+10216 and TMC-1 can be reproduced. Our calculations also predict that other hydrocarbon anions, such as C4H- and C8H-, are viable candidates for detection in IRC+10216, TMC-1 and photon-dominated regions such as the Horsehead Nebula."
        ]
    };

    exampleSelector.addEventListener('change', (e) => {
        const type = e.target.value;
        if(type === 'ai' || type === 'human') {
            const texts = templates[type];
            const randomText = texts[Math.floor(Math.random() * texts.length)];
            
            textInput.value = randomText;
            updateWordCount();
            resetView();
            exampleSelector.value = "";
            showToast("Example template loaded");
        }
    });

    // Toolbar actions
    clearBtn.addEventListener('click', () => {
        textInput.value = "";
        updateWordCount();
        resetView();
        resetRing();
    });

    copyBtn.addEventListener('click', async () => {
        let textToCopy = (mode === 'results') ? deepAnalysisOverlay.innerText : textInput.value;
        if(textToCopy.trim()) {
            await navigator.clipboard.writeText(textToCopy);
            showToast("Text copied to clipboard");
        }
    });

    textInput.addEventListener('input', () => {
        updateWordCount();
        if(mode === 'results') resetView();
    });

    function updateWordCount() {
        const text = textInput.value.trim();
        const count = text ? text.split(/\s+/).filter(w => w).length : 0;
        wordCount.innerText = `${count} word${count !== 1 ? 's' : ''}`;
    }

    function resetView() {
        deepAnalysisOverlay.style.display = 'none';
        document.getElementById('explainerPanel').style.display = 'none';
        mode = 'input';
    }

    function resetRing() {
        scoreCirclePath.setAttribute('stroke-dasharray', `0, 100`);
        scoreCirclePath.className.baseVal = 'circle';
        resultPercentage.innerText = `--`;
        resultText.innerText = "Waiting for document";
        legendBox.style.display = 'none';
        
        resultPercentage.className = 'percentage';
        resultText.className = '';
    }

    // Analysis Logic
    analyzeBtn.addEventListener('click', async () => {
        const fullText = textInput.value.trim();

        if (!fullText) {
            showToast("Please enter a document to analyze.", true);
            return;
        }

        // Setup loading
        analyzeBtn.disabled = true;
        document.getElementById('btnSpinner').style.display = 'block';
        document.querySelector('.btn-text').style.display = 'none';

        try {
            // Show Progress Overlay
            progressOverlay.style.display = 'flex';
            progressBar.style.width = '0%';
            progressStatus.innerText = 'Tokenizing text...';
            progressDetail.innerText = 'Breaking document into sentences for deep evaluation.';
            
            // Wait slightly for animation
            await new Promise(r => setTimeout(r, 600));
            progressBar.style.width = '30%';
            progressStatus.innerText = 'Running Model...';
            progressDetail.innerText = 'Executing neural network to classify linguistic structure.';

            // Split by punctuation
            const sentenceTokens = fullText.match(/[^.!?]+[.!?]*\s*/g) || [fullText];
            const sentences = sentenceTokens.filter(s => s.trim().length > 0);

            // Fetch backend parallel
            const [overallRes, batchRes] = await Promise.all([
                fetch("http://127.0.0.1:5000/predict", {
                    method: "POST", headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({ text: fullText })
                }),
                fetch("http://127.0.0.1:5000/predict", {
                    method: "POST", headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({ texts: sentences })
                })
            ]);
            
            progressBar.style.width = '70%';
            progressStatus.innerText = 'Generating Report...';
            progressDetail.innerText = 'Formatting indicators and calculating probabilistic scores.';

            const overallData = await overallRes.json();
            const batchData = await batchRes.json();

            if (!overallRes.ok) throw new Error(overallData.error || 'Server error');
            if (!batchRes.ok) throw new Error(batchData.error || 'Server error');
            
            await new Promise(r => setTimeout(r, 600));
            progressBar.style.width = '100%';
            await new Promise(r => setTimeout(r, 300));

            const score = Math.round(overallData.probability * 100);
            
            // Stats Update
            totalScans++;
            totalWordsAnalyzed += (fullText.split(/\s+/).filter(w => w).length);
            cumulativeScore += score;
            
            if (statTotalScans) statTotalScans.innerText = totalScans;
            if (statTotalWords) statTotalWords.innerText = totalWordsAnalyzed.toLocaleString();
            if (statAvgAI) statAvgAI.innerText = Math.round(cumulativeScore / totalScans) + '%';
            
            // Visual Update
            let type = score > 60 ? 'ai' : (score < 40 ? 'human' : 'mixed');
            let label = score > 60 ? "High AI Probability" : (score < 40 ? "Likely Human Written" : "Mixed Authorship");
            
            updateCircle(score, type, label);
            legendBox.style.display = 'block';
            addToHistory(score, type);

            // Render Document Overlay
            renderDeepAnalysis(sentences, batchData.probabilities || []);
            
            if (overallData.explanations) {
                renderExplanations(overallData.explanations);
            }

            showToast("Analysis Complete");

        } catch (err) {
            console.error(err);
            showToast(err.message === 'Failed to fetch' ? 'Cannot connect to backend server.' : err.message, true);
        } finally {
            progressOverlay.style.display = 'none';
            analyzeBtn.disabled = false;
            document.getElementById('btnSpinner').style.display = 'none';
            document.querySelector('.btn-text').style.display = 'block';
        }
    });

    function renderDeepAnalysis(sentences, probabilities) {
        deepAnalysisOverlay.innerHTML = '';
        sentences.forEach((s, idx) => {
            const prob = probabilities[idx] || 0;
            const percentage = Math.round(prob * 100);
            
            const span = document.createElement('span');
            span.className = 'sentence';
            
            if(percentage > 60) span.classList.add('s-ai');
            else if(percentage < 40) span.classList.add('s-human');
            else span.classList.add('s-mixed');
            
            span.innerText = s;
            span.title = `AI Score: ${percentage}%`;
            deepAnalysisOverlay.appendChild(span);
        });
        
        deepAnalysisOverlay.style.display = 'block';
        mode = 'results';
    }

    function updateCircle(percentage, type, text) {
        scoreCirclePath.setAttribute('stroke-dasharray', `${percentage}, 100`);
        scoreCirclePath.className.baseVal = `circle color-${type}`;
        
        resultPercentage.innerText = `${percentage}%`;
        
        resultText.innerText = text;
        resultText.className = `color-${type}`;
    }

    function addToHistory(score, type) {
        historyPanel.style.display = 'flex';
        const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

        const div = document.createElement('div');
        div.className = 'hist-item';
        div.innerHTML = `
            <span>Scan at ${time}</span>
            <span class="hist-score color-${type}">${score}% Score</span>
        `;
        
        historyList.insertBefore(div, historyList.firstChild);
    }

    function showToast(msg, isError = false) {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${isError ? 'error' : ''}`;
        toast.innerText = msg;
        
        container.appendChild(toast);
        
        // Trigger reflow for animation
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300); // Wait for transition
        }, 3000);
    }

    function renderExplanations(exp) {
        const panel = document.getElementById('explainerPanel');
        const aiContainer = document.getElementById('aiSignalsContainer');
        const humanContainer = document.getElementById('humanSignalsContainer');
        const aiGroup = document.getElementById('aiSignalGroup');
        const humanGroup = document.getElementById('humanSignalGroup');
        
        aiContainer.innerHTML = '';
        humanContainer.innerHTML = '';
        
        let hasAi = exp.ai_indicators && exp.ai_indicators.length > 0;
        let hasHuman = exp.human_indicators && exp.human_indicators.length > 0;
        
        if(hasAi) {
            aiGroup.style.display = 'flex';
            exp.ai_indicators.forEach(word => {
                const badge = document.createElement('span');
                badge.className = 'signal-badge badge-ai';
                badge.innerText = `"${word}"`;
                aiContainer.appendChild(badge);
            });
        } else {
            aiGroup.style.display = 'none';
        }

        if(hasHuman) {
            humanGroup.style.display = 'flex';
            exp.human_indicators.forEach(word => {
                const badge = document.createElement('span');
                badge.className = 'signal-badge badge-human';
                badge.innerText = `"${word}"`;
                humanContainer.appendChild(badge);
            });
        } else {
            humanGroup.style.display = 'none';
        }
        
        if (hasAi || hasHuman) {
            panel.style.display = 'block';
        } else {
            panel.style.display = 'none';
        }
    }
});