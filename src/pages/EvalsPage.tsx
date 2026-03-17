import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Play, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Rocket,
  Zap,
  Star,
  Award,
  Trophy
} from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { runEvals } from '../lib/api';
import { motion, AnimatePresence } from 'motion/react';

interface EvalResult {
  question: string;
  answer: string;
  passed: boolean;
  score: number;
  reason: string;
}

const EVAL_QUESTIONS = [
  { q: 'What is the main entry point?' },
  { q: 'What programming languages are used?' },
  { q: 'List all main modules.' },
  { q: 'Config files and what they configure.' },
  { q: 'External dependencies.' },
  { q: 'Error handling or logging?' },
  { q: 'Overall architecture in 2-3 sentences.' }
];

export const EvalsPage: React.FC = () => {
  const { repoId } = useParams<{ repoId: string }>();
  const [results, setResults] = useState<EvalResult[]>([]);
  const [running, setRunning] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(-1);
  const [done, setDone] = useState(false);

  const startEvals = async () => {
    setRunning(true);
    setResults([]);
    setDone(false);
    for (let i = 0; i < EVAL_QUESTIONS.length; i++) {
      setCurrentIdx(i);
      const res = await runEvals(repoId!, EVAL_QUESTIONS[i].q);
      setResults(prev => [...prev, { ...res, question: EVAL_QUESTIONS[i].q }]);
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    setRunning(false);
    setCurrentIdx(-1);
    setDone(true);
  };

  const passCount = results.filter(r => r.passed).length;
  const accuracy = Math.round((passCount / EVAL_QUESTIONS.length) * 100);

  return (
    <div className="min-h-screen bg-bg-primary pl-[280px] pr-8 py-8">
      <Sidebar repoId={repoId!} criticalCount={3} evalScore={done ? accuracy : null} />
      
      <main className="mx-auto max-w-[1000px]">
        <header className="mb-8 rounded-2xl border-[3px] border-black bg-brand-green p-8 text-white shadow-neo">
          <div className="flex items-center gap-4 mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-black bg-brand-yellow shadow-neo-hover">
              <Trophy size={24} fill="black" className="text-black" />
            </div>
            <h1 className="text-[32px] font-black tracking-tight drop-shadow-[2px_2px_0px_#000]">AGENT EVALUATIONS</h1>
          </div>
          <p className="text-[18px] font-bold text-white/90">
            Testing DevMind's brain on <span className="underline decoration-brand-yellow decoration-4 underline-offset-4">{repoId}</span>
          </p>
        </header>

        {/* Results Summary */}
        <AnimatePresence>
          {done && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="mb-8 grid grid-cols-3 gap-6"
            >
              {[
                { label: 'HEALTH SCORE', val: '73', color: 'bg-brand-yellow' },
                { label: 'EVAL ACCURACY', val: `${accuracy}%`, color: accuracy > 70 ? 'bg-brand-green' : 'bg-brand-pink' },
                { label: 'TESTS PASSED', val: `${passCount}/7`, color: 'bg-brand-purple' }
              ].map((stat, i) => (
                <motion.div 
                  key={stat.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.02, rotate: i % 2 === 0 ? 1 : -1 }}
                  className={`neo-card flex flex-col items-center justify-center p-6 ${stat.color} text-white`}
                >
                  <div className="text-[12px] font-black text-white/80 mb-1">{stat.label}</div>
                  <div className="text-[36px] font-black drop-shadow-[2px_2px_0px_#000]">{stat.val}</div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Button */}
        {!running && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={startEvals}
            className="mb-10 neo-button w-full bg-brand-purple text-white py-5 text-[20px]"
          >
            {done ? <><RotateCcw size={24} /> RE-RUN EVALUATION SUITE</> : <><Play size={24} fill="white" /> START BRAIN TEST</>}
          </motion.button>
        )}

        {/* Question Cards */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {EVAL_QUESTIONS.map((q, idx) => {
              const result = results[idx];
              const isRunning = currentIdx === idx;
              return (
                <motion.div 
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={idx}
                  className={`neo-card p-6 ${
                    result 
                      ? result.passed ? 'bg-brand-green/5 border-brand-green' : 'bg-brand-pink/5 border-brand-pink'
                      : isRunning ? 'border-brand-purple bg-brand-purple/5' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start gap-6">
                    <motion.div 
                      animate={isRunning ? { scale: [1, 1.1, 1] } : {}}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border-[3px] border-black shadow-neo-hover font-black text-[18px] ${
                        result 
                          ? result.passed ? 'bg-brand-green text-white' : 'bg-brand-pink text-white'
                          : isRunning ? 'bg-brand-purple text-white' : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {result ? (
                        result.passed ? <CheckCircle2 size={24} /> : <XCircle size={24} />
                      ) : isRunning ? (
                        <div className="h-6 w-6 animate-spin-custom rounded-full border-[3px] border-white border-t-transparent" />
                      ) : (
                        idx + 1
                      )}
                    </motion.div>

                    <div className="flex-1">
                      <h3 className="text-[20px] font-black tracking-tight mb-3">{q.q}</h3>
                      
                      {result && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                        >
                          <div className="rounded-xl border-2 border-black bg-white p-4 font-bold text-text-secondary mb-4 shadow-neo-hover">
                            {result.answer}
                          </div>
                          <div className="flex items-center gap-4">
                            <motion.div 
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className={`rounded-lg border-2 border-black px-4 py-1 font-black shadow-neo-hover text-white ${
                                result.score > 80 ? 'bg-brand-green' : result.score > 60 ? 'bg-brand-yellow' : 'bg-brand-pink'
                              }`}
                            >
                              SCORE: {result.score}/100
                            </motion.div>
                            <div className="flex items-center gap-2 font-bold text-brand-purple italic">
                              <Star size={16} fill="currentColor" /> {result.reason}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
