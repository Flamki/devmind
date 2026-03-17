import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Download, ChevronRight, ShieldAlert, Code2, Settings, FileText, Heart, Star } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { getHealthReport } from '../lib/api';
import { motion, AnimatePresence } from 'motion/react';

export const HealthPage: React.FC = () => {
  const { repoId } = useParams<{ repoId: string }>();
  const [healthData, setHealthData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'critical' | 'warnings' | 'info'>('critical');
  const [isLoading, setIsLoading] = useState(true);
  const [count, setCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!repoId) return;
      setIsLoading(true);
      const data = await getHealthReport(repoId);
      setHealthData(data);
      setIsLoading(false);
      
      let start = 0;
      const end = data.score;
      const duration = 1000;
      const stepTime = Math.abs(Math.floor(duration / end));
      const timer = setInterval(() => {
        start += 1;
        setCount(start);
        if (start === end) clearInterval(timer);
      }, stepTime);
    };
    fetchData();
  }, [repoId]);

  if (isLoading || !healthData) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-primary pl-[240px]">
        <div className="h-12 w-12 animate-spin-custom rounded-full border-[4px] border-brand-purple border-t-transparent" />
      </div>
    );
  }

  const filteredIssues = healthData.issues.filter((i: any) => {
    if (activeTab === 'critical') return i.severity === 'critical';
    if (activeTab === 'warnings') return i.severity === 'warning';
    return i.severity === 'info';
  });

  const criticalCount = healthData.issues.filter((i: any) => i.severity === 'critical').length;
  const warningCount = healthData.issues.filter((i: any) => i.severity === 'warning').length;
  const infoCount = healthData.issues.filter((i: any) => i.severity === 'info').length;

  const getScoreColor = (score: number) => {
    if (score < 60) return 'bg-brand-pink';
    if (score < 80) return 'bg-brand-yellow';
    return 'bg-brand-green';
  };

  return (
    <div className="min-h-screen bg-bg-primary pl-[280px] pr-8 py-8">
      <Sidebar repoId={repoId!} criticalCount={criticalCount} evalScore={null} />
      
      <main className="mx-auto max-w-[1000px]">
        <header className="mb-8 flex items-center justify-between rounded-xl border-[3px] border-black bg-white p-6 shadow-neo">
          <div>
            <h1 className="text-[28px] font-black tracking-tight flex items-center gap-2">
              <Heart size={24} fill="#F472B6" className="text-brand-pink" />
              CODEBASE HEALTH
            </h1>
            <p className="font-bold text-text-secondary">Proactive scan results for {repoId}</p>
          </div>
          <button 
            onClick={() => {}}
            className="neo-button bg-brand-yellow text-black px-4 py-2 text-[14px]"
          >
            EXPORT <Download size={16} />
          </button>
        </header>

        {/* Score Row */}
        <div className="mb-10 flex items-stretch gap-6">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`flex w-40 flex-col items-center justify-center rounded-2xl border-[3px] border-black shadow-neo-lg p-6 ${getScoreColor(count)}`}
          >
            <motion.span 
              key={count}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-[48px] font-black text-white drop-shadow-[2px_2px_0px_#000] leading-none"
            >
              {count}
            </motion.span>
            <span className="mt-2 text-[12px] font-black text-white/80 uppercase tracking-widest">OVERALL</span>
          </motion.div>

          <div className="grid flex-1 grid-cols-2 gap-4">
            {[
              { label: 'SECURITY', value: healthData.subScores.security, icon: <ShieldAlert size={18} />, color: 'bg-brand-purple' },
              { label: 'QUALITY', value: healthData.subScores.quality, icon: <Code2 size={18} />, color: 'bg-brand-green' },
              { label: 'MAINTAIN', value: healthData.subScores.maintainability, icon: <Settings size={18} />, color: 'bg-brand-yellow' },
              { label: 'TESTS', value: healthData.subScores.testCoverage, icon: <FileText size={18} />, color: 'bg-brand-pink' }
            ].map((sub, i) => (
              <motion.div 
                key={sub.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="neo-card flex items-center gap-4 p-4"
              >
                <motion.div 
                  whileHover={{ rotate: 10 }}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black shadow-neo-hover text-white ${sub.color}`}
                >
                  {sub.icon}
                </motion.div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[12px] font-black">{sub.label}</span>
                    <span className="text-[16px] font-black">{sub.value}%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full border-2 border-black bg-slate-100">
                    <motion.div 
                      className={`h-full ${sub.color}`} 
                      initial={{ width: 0 }}
                      animate={{ width: `${sub.value}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'critical', label: 'CRITICAL', count: criticalCount, color: 'bg-brand-pink' },
            { id: 'warnings', label: 'WARNINGS', count: warningCount, color: 'bg-brand-yellow' },
            { id: 'info', label: 'INFO', count: infoCount, color: 'bg-brand-purple' }
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ y: -2 }}
              whileTap={{ y: 0 }}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-3 px-6 py-3 rounded-xl border-[3px] border-black font-black transition-all ${
                activeTab === tab.id 
                  ? `${tab.color} text-white shadow-neo translate-x-[-2px] translate-y-[-2px]` 
                  : 'bg-white text-black hover:bg-slate-50'
              }`}
            >
              {tab.label}
              <span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-black text-[12px] ${activeTab === tab.id ? 'bg-white text-black' : 'bg-slate-100'}`}>
                {tab.count}
              </span>
            </motion.button>
          ))}
        </div>

        {/* Issues */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {activeTab === 'critical' && (
              <motion.button 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                whileHover={{ scale: 1.01 }}
                onClick={() => navigate(`/chat/${repoId}?issues=all`)}
                className="neo-button w-full bg-brand-pink text-white py-4 text-[16px] mb-6"
              >
                FIX ALL {criticalCount} ISSUES NOW! ⚡️
              </motion.button>
            )}
          </AnimatePresence>

          <AnimatePresence mode="popLayout">
            {filteredIssues.map((issue: any) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={issue.id}
                className="neo-card group p-6 relative overflow-hidden"
              >
              <div className={`absolute left-0 top-0 bottom-0 w-2 ${
                issue.severity === 'critical' ? 'bg-brand-pink' : issue.severity === 'warning' ? 'bg-brand-yellow' : 'bg-brand-purple'
              }`} />
              
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`rounded-lg border-2 border-black px-3 py-1 text-[10px] font-black uppercase shadow-neo-hover text-white ${
                      issue.severity === 'critical' ? 'bg-brand-pink' : issue.severity === 'warning' ? 'bg-brand-yellow' : 'bg-brand-purple'
                    }`}>
                      {issue.severity}
                    </span>
                    <h3 className="text-[18px] font-black tracking-tight">{issue.title}</h3>
                  </div>
                  <div className="font-mono text-[12px] font-bold text-brand-purple bg-brand-purple/5 px-2 py-1 rounded inline-block">
                    {issue.path} : {issue.line}
                  </div>
                </div>
                <button 
                  onClick={() => navigate(`/chat/${repoId}?issue=${issue.title}`)}
                  className="neo-button bg-white px-4 py-2 text-[12px]"
                >
                  FIX THIS <Star size={14} fill="#FACC15" />
                </button>
              </div>
              <p className="font-bold text-text-secondary leading-relaxed">
                {issue.description}
              </p>
            </motion.div>
          ))}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
