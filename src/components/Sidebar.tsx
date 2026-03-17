import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  MessageSquare, 
  Activity, 
  BarChart3, 
  ChevronRight,
  Sparkles,
  Heart,
  Zap
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { motion } from 'motion/react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  repoId: string;
  criticalCount: number;
  evalScore: number | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ repoId, criticalCount, evalScore }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    {
      label: 'Chat',
      path: `/chat/${repoId}`,
      icon: <MessageSquare size={20} />,
      active: location.pathname.startsWith('/chat'),
      color: 'bg-brand-purple'
    },
    {
      label: 'Health',
      path: `/health/${repoId}`,
      icon: <Activity size={20} />,
      active: location.pathname.startsWith('/health'),
      color: 'bg-brand-pink',
      badge: criticalCount > 0 ? (
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="ml-auto flex h-6 w-6 items-center justify-center rounded-full border-2 border-black bg-brand-yellow text-[12px] font-black text-black shadow-[2px_2px_0px_0px_#000]"
        >
          {criticalCount}
        </motion.div>
      ) : null
    },
    {
      label: 'Evals',
      path: `/evals/${repoId}`,
      icon: <BarChart3 size={20} />,
      active: location.pathname.startsWith('/evals'),
      color: 'bg-brand-green',
      badge: evalScore !== null ? (
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="ml-auto rounded-full border-2 border-black bg-brand-green px-2 py-0.5 text-[10px] font-black text-white shadow-[2px_2px_0px_0px_#000]"
        >
          {evalScore}%
        </motion.div>
      ) : null
    }
  ];

  return (
    <aside className="fixed left-4 top-4 bottom-4 flex w-[240px] flex-col rounded-xl border-[3px] border-black bg-white shadow-neo-lg overflow-hidden">
      {/* Zone 1: Logo */}
      <motion.div 
        whileHover={{ backgroundColor: '#5850ec' }}
        className="flex h-[70px] cursor-pointer items-center gap-3 border-b-[3px] border-black bg-brand-purple px-5 transition-colors"
        onClick={() => navigate('/')}
      >
        <motion.div 
          whileHover={{ rotate: 15, scale: 1.1 }}
          className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border-2 border-black bg-brand-yellow shadow-neo-hover"
        >
          <Zap size={18} fill="black" />
        </motion.div>
        <span className="text-[20px] font-black tracking-tight text-white drop-shadow-[2px_2px_0px_#000]">DevMind</span>
      </motion.div>

      {/* Zone 2: Repo */}
      <div className="border-b-[3px] border-black p-5 bg-brand-purple/5">
        <div className="text-label mb-1 flex items-center gap-1.5">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <Heart size={12} fill="#6366F1" className="text-brand-purple" />
          </motion.div>
          Current Repo
        </div>
        <div className="truncate text-[15px] font-black text-text-primary">
          {repoId}
        </div>
        <Link 
          to="/" 
          className="mt-2 inline-flex items-center gap-1 text-[12px] font-bold text-brand-purple hover:underline"
        >
          <ChevronRight size={14} className="rotate-180" /> analyze another
        </Link>
      </div>

      {/* Zone 3: Navigation */}
      <nav className="flex-1 space-y-2 p-4">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "sidebar-nav-item",
              item.active ? "active" : "hover:scale-[1.02]"
            )}
          >
            <motion.div 
              whileHover={{ rotate: -5 }}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-md border-2 border-black shadow-[2px_2px_0px_0px_#000]",
                item.active ? "bg-brand-yellow text-black" : "bg-white text-black"
              )}
            >
              {item.icon}
            </motion.div>
            <span className="text-[15px]">{item.label}</span>
            {item.badge}
          </Link>
        ))}

        <div className="mt-8 px-2">
          <div className="text-label mb-3 flex items-center gap-1.5">
            <Sparkles size={12} fill="currentColor" /> Suggested
          </div>
          <div className="space-y-2">
            {[
              'Entry point?',
              'Architecture?',
              'API Endpoints?'
            ].map((q) => (
              <button
                key={q}
                onClick={() => navigate(`/chat/${repoId}?q=${encodeURIComponent(q)}`)}
                className="w-full truncate rounded-lg border-2 border-black bg-white px-3 py-2 text-left text-[12px] font-bold shadow-neo-hover transition-all hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-neo"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Zone 5: Action Buttons */}
      <div className="mt-auto space-y-2 border-t-[3px] border-black p-4 bg-brand-yellow/10">
        <button 
          onClick={() => navigate(`/health/${repoId}`)}
          className="neo-button w-full bg-brand-pink text-white py-2.5 text-[13px]"
        >
          Health Report
        </button>
        <button 
          onClick={() => navigate(`/evals/${repoId}`)}
          className="neo-button w-full bg-brand-green text-white py-2.5 text-[13px]"
        >
          Run Evals
        </button>
      </div>
    </aside>
  );
};
