import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Github, ArrowRight, Sparkles, Zap, Star, Rocket } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ingestRepo } from '../lib/api';

export const LandingPage: React.FC = () => {
  const [repoUrl, setRepoUrl] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const navigate = useNavigate();

  const stages = [
    { threshold: 10, label: 'Connecting...' },
    { threshold: 30, label: 'Cloning...' },
    { threshold: 55, label: 'Indexing...' },
    { threshold: 80, label: 'Scanning...' },
    { threshold: 100, label: 'Ready! 🚀' }
  ];

  useEffect(() => {
    if (status === 'loading') {
      let currentStage = 0;
      const interval = setInterval(() => {
        if (currentStage < stages.length - 1) {
          currentStage++;
          setProgress(stages[currentStage].threshold);
          setProgressLabel(stages[currentStage].label);
        } else {
          clearInterval(interval);
          setTimeout(() => {
            const repoId = repoUrl.split('/').pop() || 'repo';
            navigate(`/health/${repoId}`);
          }, 600);
        }
      }, 900);
      return () => clearInterval(interval);
    }
  }, [status, navigate, repoUrl]);

  const handleAnalyze = async () => {
    if (!repoUrl) return;
    const githubRegex = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+/;
    if (!githubRegex.test(repoUrl)) {
      setStatus('error');
      setErrorMsg('Oops! That doesn\'t look like a valid GitHub URL.');
      return;
    }
    setStatus('loading');
    setProgress(10);
    setProgressLabel(stages[0].label);
    try {
      await ingestRepo(repoUrl);
    } catch (err) {
      setStatus('error');
      setErrorMsg('Failed to connect. Is the backend awake?');
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary selection:bg-brand-yellow selection:text-black">
      {/* Top Nav */}
      <nav className="flex items-center justify-between border-b-[3px] border-black bg-white px-10 py-4 shadow-neo">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-brand-purple shadow-neo-hover">
            <Zap size={20} fill="white" className="text-white" />
          </div>
          <span className="text-[24px] font-black tracking-tight text-text-primary">DevMind</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#" className="font-bold text-text-primary hover:text-brand-purple">Docs</a>
          <div className="flex h-8 items-center rounded-lg border-2 border-black bg-brand-yellow px-3 text-[12px] font-black shadow-neo-hover">
            BETA 1.0
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-[900px] px-10 pb-20 pt-24 text-center">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          className="mb-8 inline-flex items-center gap-2 rounded-full border-2 border-black bg-white px-4 py-2 font-black shadow-neo"
        >
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          >
            <Star size={16} fill="#FACC15" className="text-brand-yellow" />
          </motion.div>
          TRUSTED BY 10,000+ DEVS
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 text-[64px] font-black leading-[0.95] tracking-tighter text-text-primary"
        >
          YOUR AI ENGINEER <br />
          <motion.span 
            whileHover={{ scale: 1.05, rotate: 0 }}
            className="bg-brand-purple px-4 text-white shadow-neo-lg inline-block rotate-[-1deg] cursor-default"
          >
            NEVER SLEEPS
          </motion.span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mx-auto mb-12 max-w-[600px] text-[20px] font-bold leading-relaxed text-text-secondary"
        >
          Paste any GitHub repo. We'll read every file, find every bug, and answer every question before you even ask.
        </motion.p>

        {/* URL Input */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mx-auto max-w-[700px]"
        >
          <div className={`flex items-center gap-4 rounded-xl bg-white p-3 border-[3px] border-black shadow-neo-lg transition-all ${status === 'loading' ? 'opacity-50' : 'focus-within:shadow-neo focus-within:-translate-x-1 focus-within:-translate-y-1'}`}>
            <Github size={24} className="ml-2 text-black" />
            <input 
              type="text"
              value={repoUrl}
              onChange={(e) => {
                setRepoUrl(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
              placeholder="https://github.com/owner/repository"
              className="flex-1 bg-transparent text-[18px] font-bold text-text-primary outline-none placeholder:text-slate-400"
              disabled={status === 'loading'}
            />
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAnalyze}
              disabled={!repoUrl || status === 'loading'}
              className="neo-button bg-brand-purple text-white px-8 py-4 text-[16px]"
            >
              {status === 'loading' ? '...' : 'ANALYZE'}
            </motion.button>
          </div>

          {/* Progress */}
          <AnimatePresence>
            {status === 'loading' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="mt-8 rounded-xl border-[3px] border-black bg-white p-6 shadow-neo"
              >
                <div className="mb-4 flex items-center justify-between font-black">
                  <span className="flex items-center gap-2">
                    <motion.div
                      animate={{ y: [0, -5, 0] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                    >
                      <Rocket size={18} className="text-brand-purple" />
                    </motion.div>
                    {progressLabel}
                  </span>
                  <span className="text-brand-purple">{progress}%</span>
                </div>
                <div className="h-6 w-full overflow-hidden rounded-lg border-[3px] border-black bg-slate-100">
                  <motion.div 
                    className="h-full bg-brand-green border-r-[3px] border-black"
                    initial={{ width: '0%' }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          {status === 'error' && (
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-6 rounded-lg border-2 border-black bg-red-100 p-3 font-bold text-red-600 shadow-neo-hover"
            >
              {errorMsg}
            </motion.div>
          )}
        </motion.div>

        {/* Feature Cards */}
        <div className="mt-24 grid grid-cols-3 gap-6 text-left">
          {[
            { num: '01', title: 'SMART CHAT', desc: 'Talk to a senior engineer who knows your code inside out.', color: 'bg-brand-purple' },
            { num: '02', title: 'HEALTH SCAN', desc: 'Proactive bug hunting and security audits on every commit.', color: 'bg-brand-pink', badge: 'NEW' },
            { num: '03', title: 'EVAL SUITE', desc: 'Quantitative proof of how well the AI understands you.', color: 'bg-brand-green' }
          ].map((f, i) => (
            <motion.div 
              key={f.num}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + (i * 0.1) }}
              whileHover={{ y: -5 }}
              className="neo-card relative overflow-hidden p-8"
            >
              {f.badge && (
                <div className="absolute -right-8 top-4 rotate-45 bg-brand-yellow border-y-2 border-black px-10 py-1 text-[10px] font-black">
                  {f.badge}
                </div>
              )}
              <div className={`mb-6 flex h-12 w-12 items-center justify-center rounded-lg border-2 border-black font-black text-white shadow-neo-hover ${f.color}`}>
                {f.num}
              </div>
              <h3 className="mb-3 text-[20px] font-black tracking-tight">{f.title}</h3>
              <p className="font-bold leading-relaxed text-text-secondary">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
};
