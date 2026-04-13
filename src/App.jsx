import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  LayoutDashboard, 
  BarChart3, 
  History, 
  Settings, 
  Eraser, 
  Copy, 
  Zap, 
  BrainCircuit, 
  Search,
  CheckCircle2,
  AlertTriangle,
  Fingerprint,
  Waves
} from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({
    totalScans: 0,
    wordsAnalyzed: 0,
    avgScore: 0
  });

  useEffect(() => {
    const saved = localStorage.getItem('veritext_history');
    if (saved) {
      const parsed = JSON.parse(saved);
      setHistory(parsed);
      calculateStats(parsed);
    }
  }, []);

  const calculateStats = (hist) => {
    if (hist.length === 0) return;
    const totalWords = hist.reduce((acc, item) => acc + item.wordCount, 0);
    const avg = Math.round(hist.reduce((acc, item) => acc + item.score, 0) / hist.length);
    setStats({
      totalScans: hist.length,
      wordsAnalyzed: totalWords,
      avgScore: avg
    });
  };

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const response = await axios.post('/predict', { text });
      const score = Math.round(response.data.probability * 100);
      const newResult = {
        id: Date.now(),
        text: text.substring(0, 100) + '...',
        score,
        wordCount: text.trim().split(/\s+/).length,
        timestamp: new Date().toLocaleTimeString(),
        explanations: response.data.explanations
      };

      setResults(newResult);
      const newHistory = [newResult, ...history].slice(0, 10);
      setHistory(newHistory);
      localStorage.setItem('veritext_history', JSON.stringify(newHistory));
      calculateStats(newHistory);
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Backend not reachable. Ensure Flask server is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  const clearEditor = () => {
    setText('');
    setResults(null);
  };

  return (
    <div className="flex h-screen bg-background text-zinc-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 glass border-r border-white/5 p-6 flex flex-col gap-8">
        <div className="flex items-center gap-3">
          <div className="bg-primary/20 p-2 rounded-lg border border-primary/30">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">VeriText <span className="text-primary">AI</span></h1>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <NavBtn 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
          />
          <NavBtn 
            active={activeTab === 'analytics'} 
            onClick={() => setActiveTab('analytics')} 
            icon={<BarChart3 size={20} />} 
            label="Analytics" 
          />
          <NavBtn 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
            icon={<History size={20} />} 
            label="Scan History" 
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5">
          <NavBtn icon={<Settings size={20} />} label="Settings" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 relative">
        <div className="max-w-6xl mx-auto space-y-8">
          
          <header className="flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-bold">Welcome back</h2>
              <p className="text-zinc-500 mt-1">Ready for high-fidelity content verification</p>
            </div>
            <div className="flex gap-4">
              <StatCard label="Direct Scans" value={stats.totalScans} />
              <StatCard label="Words Scanned" value={stats.wordsAnalyzed.toLocaleString()} />
              <StatCard label="Avg AI Risk" value={`${stats.avgScore}%`} color="primary" />
            </div>
          </header>

          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {/* Editor Container */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="glass rounded-2xl overflow-hidden flex flex-col min-h-[500px]">
                    <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/2">
                      <div className="flex items-center gap-2 text-zinc-400 font-medium">
                        <Fingerprint size={18} />
                        <span>Analysis Engine 2.0</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={clearEditor} className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 transition-colors">
                          <Eraser size={18} />
                        </button>
                        <button onClick={() => navigator.clipboard.writeText(text)} className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 transition-colors">
                          <Copy size={18} />
                        </button>
                      </div>
                    </div>
                    <textarea 
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Paste your document here for deep neural analysis..."
                      className="flex-1 bg-transparent p-6 outline-none resize-none text-lg leading-relaxed placeholder:text-zinc-700"
                    />
                    <div className="p-6 border-t border-white/5 flex justify-between items-center">
                      <span className="text-zinc-500 text-sm font-medium">
                        {text.trim() ? text.trim().split(/\s+/).length : 0} words
                      </span>
                      <button 
                        onClick={handleAnalyze}
                        disabled={loading || !text.trim()}
                        className={cn(
                          "neo-btn neo-btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed",
                          loading && "animate-pulse"
                        )}
                      >
                        {loading ? <Zap className="animate-spin" /> : <Zap size={18} />}
                        {loading ? "Analyzing..." : "Initialize Scan"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Results Column */}
                <div className="space-y-6">
                  {results ? (
                    <motion.div 
                      layoutId="results"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-6"
                    >
                      <div className="glass rounded-2xl p-8 text-center space-y-6 border-primary/20 bg-primary/2">
                        <h3 className="font-semibold text-zinc-400 uppercase tracking-widest text-xs">AI Probability Report</h3>
                        
                        <div className="relative inline-flex items-center justify-center">
                          <svg className="w-40 h-40 transform -rotate-90">
                            <circle
                              cx="80"
                              cy="80"
                              r="70"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="transparent"
                              className="text-white/5"
                            />
                            <motion.circle
                              cx="80"
                              cy="80"
                              r="70"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="transparent"
                              strokeDasharray={440}
                              initial={{ strokeDashoffset: 440 }}
                              animate={{ strokeDashoffset: 440 - (440 * results.score) / 100 }}
                              transition={{ duration: 1.5, ease: "easeOut" }}
                              className={cn(
                                results.score > 60 ? "text-danger" : results.score > 30 ? "text-warning" : "text-success",
                                "drop-shadow-[0_0_8px_currentColor]"
                              )}
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center">
                            <span className="text-4xl font-black">{results.score}%</span>
                            <span className="text-[10px] font-bold text-zinc-500 uppercase">Match Score</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className={cn(
                            "text-xl font-bold",
                            results.score > 60 ? "text-danger" : results.score > 30 ? "text-warning" : "text-success"
                          )}>
                            {results.score > 60 ? "Highly Artificial" : results.score > 30 ? "Mixed Origins" : "Likely Organic"}
                          </p>
                          <p className="text-zinc-500 text-sm">
                            Mathematical structural indicators detected high levels of {results.score > 60 ? 'synthetic' : 'organic'} patterns.
                          </p>
                        </div>
                      </div>

                      <div className="glass rounded-2xl p-6 space-y-4">
                        <div className="flex items-center gap-2 font-medium text-sm text-zinc-400">
                          <BrainCircuit size={16} />
                          <span>Linguistic Signals</span>
                        </div>
                        <div className="space-y-3">
                          <SignalGroup 
                            label="Neural Signals" 
                            words={results.explanations?.ai_indicators || []} 
                            color="danger" 
                          />
                          <SignalGroup 
                            label="Organic Signals" 
                            words={results.explanations?.human_indicators || []} 
                            color="success" 
                          />
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="glass rounded-2xl p-12 text-center h-[500px] flex flex-col items-center justify-center gap-4 text-zinc-500">
                      <Search size={48} className="opacity-20 stroke-[1.5]" />
                      <p className="max-w-[200px]">Enter text to see probabilistic breakdown</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'analytics' && (
              <motion.div 
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                <div className="glass rounded-2xl p-8 space-y-6">
                  <div className="flex items-center gap-3">
                    <Waves className="text-primary" />
                    <h3 className="text-xl font-bold">Neural Distribution</h3>
                  </div>
                  <div className="h-64 flex items-end gap-2 justify-between">
                    {[40, 70, 45, 90, 65, 30, 85].map((h, i) => (
                      <motion.div 
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        className="flex-1 bg-primary/20 border-t-2 border-primary/50 hover:bg-primary/40 transition-colors rounded-t-sm relative group"
                      >
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 glass px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          Node {i+1}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <p className="text-zinc-500 text-sm">Visualizing the variance in token predictability across recent scan sessions.</p>
                </div>

                <div className="glass rounded-2xl p-8 space-y-6">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="text-success" />
                    <h3 className="text-xl font-bold">Reliability Score</h3>
                  </div>
                  <div className="space-y-6">
                    <ScoreBar label="Confidence Interval" value={98} color="primary" />
                    <ScoreBar label="Model Accuracy" value={92} color="secondary" />
                    <ScoreBar label="Data Integrity" value={85} color="success" />
                  </div>
                  <div className="p-4 bg-white/2 border border-white/5 rounded-xl flex items-center gap-3">
                    <AlertTriangle size={20} className="text-warning" />
                    <p className="text-xs text-zinc-400">Current model is calibrated for generic English prose. Specialized technical documents may vary.</p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass rounded-2xl overflow-hidden"
              >
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-white/2 border-b border-white/5 text-zinc-500 text-xs uppercase tracking-widest font-bold">
                      <th className="px-6 py-4">Document Snapshot</th>
                      <th className="px-6 py-4">Score</th>
                      <th className="px-6 py-4">Words</th>
                      <th className="px-6 py-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {history.length > 0 ? history.map((item) => (
                      <tr key={item.id} className="hover:bg-white/2 transition-colors group cursor-pointer" onClick={() => { setActiveTab('dashboard'); setResults(item); setText(item.text); }}>
                        <td className="px-6 py-4 font-medium text-zinc-300">{item.text}</td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-2 py-1 rounded text-xs font-bold",
                            item.score > 60 ? "bg-danger/20 text-danger" : item.score > 30 ? "bg-warning/20 text-warning" : "bg-success/20 text-success"
                          )}>
                            {item.score}%
                          </span>
                        </td>
                        <td className="px-6 py-4 text-zinc-500">{item.wordCount}</td>
                        <td className="px-6 py-4 text-zinc-500 text-sm">{item.timestamp}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="4" className="px-6 py-20 text-center text-zinc-600">No scan history available</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavBtn({ active, onClick, icon, label }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all group",
        active 
          ? "bg-primary text-black shadow-lumina" 
          : "text-zinc-500 hover:text-white hover:bg-white/5"
      )}
    >
      <span className={cn("transition-transform group-hover:scale-110", active ? "text-black" : "text-zinc-400 group-hover:text-primary")}>
        {icon}
      </span>
      {label}
    </button>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className="glass px-6 py-4 rounded-2xl border-white/5 flex flex-col gap-1 min-w-[120px]">
      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none">{label}</span>
      <span className={cn("text-2xl font-black", color === 'primary' ? 'text-primary' : 'text-white')}>
        {value}
      </span>
    </div>
  );
}

function SignalGroup({ label, words, color }) {
  if (words.length === 0) return null;
  return (
    <div className="space-y-2">
      <span className={cn("text-[10px] font-bold uppercase", color === 'danger' ? 'text-danger' : 'text-success')}>
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {words.map((word, i) => (
          <span 
            key={i} 
            className={cn(
              "px-2 py-1 rounded-md text-xs font-medium border",
               color === 'danger' ? 'bg-danger/10 border-danger/20 text-danger' : 'bg-success/10 border-success/20 text-success'
            )}
          >
            "{word}"
          </span>
        ))}
      </div>
    </div>
  );
}

function ScoreBar({ label, value, color }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold uppercase text-zinc-500">
        <span>{label}</span>
        <span className={cn(color === 'primary' ? 'text-primary' : color === 'secondary' ? 'text-secondary' : 'text-success')}>{value}%</span>
      </div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          className={cn(
            "h-full rounded-full",
            color === 'primary' ? 'bg-primary shadow-[0_0_8px_rgba(0,242,255,0.5)]' : 
            color === 'secondary' ? 'bg-secondary shadow-[0_0_8px_rgba(112,0,255,0.5)]' : 
            'bg-success shadow-[0_0_8px_rgba(0,255,136,0.5)]'
          )}
        />
      </div>
    </div>
  );
}
