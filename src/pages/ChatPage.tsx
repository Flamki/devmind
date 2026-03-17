import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Send, Sparkles, Zap, History, Settings, Command, Heart, Star } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { sendMessage } from '../lib/api';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  files?: string[];
  loading?: boolean;
}

export const ChatPage: React.FC = () => {
  const { repoId } = useParams<{ repoId: string }>();
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: `Hey there! 👋 I've fully analyzed the **${repoId}** codebase. I found **3 critical issues** that we should probably fix ASAP. How can I help you today?`
      }
    ]);
    const q = searchParams.get('q');
    if (q) handleSend(q);
  }, [repoId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim() || isLoading) return;
    const userMsg: Message = { role: 'user', content: messageText };
    const loadingMsg: Message = { role: 'assistant', content: '', loading: true };
    setMessages(prev => [...prev, userMsg, loadingMsg]);
    setInput('');
    setIsLoading(true);
    try {
      const response = await sendMessage(repoId!, messageText, []);
      setMessages(prev => {
        const newMsgs = [...prev];
        newMsgs[newMsgs.length - 1] = {
          role: 'assistant',
          content: response.reply,
          files: response.files_referenced
        };
        return newMsgs;
      });
    } catch (err) {
      setMessages(prev => {
        const newMsgs = [...prev];
        newMsgs[newMsgs.length - 1] = {
          role: 'assistant',
          content: 'Oops! Something went wrong. Try again?'
        };
        return newMsgs;
      });
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const scrollToFile = (fileName: string, messageIdx: number) => {
    const messageEl = document.getElementById(`msg-${messageIdx}`);
    if (!messageEl) return;

    // Look for elements that might contain the filename (headers, bold text, or code blocks)
    const targets = messageEl.querySelectorAll('h1, h2, h3, h4, h5, h6, p, code, strong, b');
    
    let targetEl: Element | null = null;
    
    for (const el of Array.from(targets)) {
      const text = el.textContent?.trim() || '';
      // Check if the element text contains the filename
      if (text.includes(fileName)) {
        // Prefer headers as they are usually the start of a section
        if (['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(el.tagName)) {
          targetEl = el;
          break;
        }
        // Fallback to the first element found that contains the name
        if (!targetEl) targetEl = el;
      }
    }

    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex h-screen bg-bg-primary pl-[280px] pr-8 py-8">
      <Sidebar repoId={repoId!} criticalCount={3} evalScore={null} />
      
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border-[3px] border-black bg-white shadow-neo-lg">
        {/* Header */}
        <header className="flex h-[70px] flex-shrink-0 items-center justify-between border-b-[3px] border-black bg-brand-purple px-6 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-brand-yellow shadow-neo-hover">
              <Sparkles size={20} fill="black" className="text-black" />
            </div>
            <div>
              <h2 className="text-[18px] font-black tracking-tight flex items-center gap-2">
                SENIOR AI ENGINEER
                <div className="flex items-center gap-1.5 rounded-full bg-brand-green border-2 border-black px-2 py-0.5 text-[10px] font-black shadow-[2px_2px_0px_0px_#000]">
                  ONLINE
                </div>
              </h2>
              <div className="text-[12px] font-bold text-white/80">
                Analyzing <span className="font-mono text-brand-yellow">{repoId}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="neo-button bg-white text-black p-2 rounded-lg"><History size={18} /></button>
            <button className="neo-button bg-white text-black p-2 rounded-lg"><Settings size={18} /></button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-8 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
          <div className="mx-auto flex max-w-[800px] flex-col gap-6">
            <AnimatePresence initial={false}>
              {messages.map((msg, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                  key={idx} 
                  id={`msg-${idx}`}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex max-w-[85%] gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <motion.div 
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border-[3px] border-black shadow-neo-hover font-black ${
                        msg.role === 'user' ? 'bg-brand-pink text-white' : 'bg-brand-yellow text-black'
                      }`}
                    >
                      {msg.role === 'user' ? 'U' : 'AI'}
                    </motion.div>

                    <div className="flex flex-col gap-2">
                      <motion.div 
                        whileHover={{ scale: 1.005 }}
                        className={`rounded-2xl border-[3px] border-black p-5 font-bold shadow-neo ${
                          msg.role === 'user' ? 'bg-brand-purple text-white' : 'bg-white text-black'
                        }`}
                      >
                        {msg.loading ? (
                          <div className="flex gap-2 py-1">
                            <motion.div 
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6 }}
                              className="h-2 w-2 rounded-full bg-brand-purple" 
                            />
                            <motion.div 
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                              className="h-2 w-2 rounded-full bg-brand-purple" 
                            />
                            <motion.div 
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                              className="h-2 w-2 rounded-full bg-brand-purple" 
                            />
                          </div>
                        ) : (
                          <div className="prose prose-sm max-w-none prose-p:leading-relaxed">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                        )}
                      </motion.div>
                      
                      {msg.files && (
                        <div className="flex flex-wrap gap-2">
                          {msg.files.map((file, i) => (
                            <motion.button 
                              key={file}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: i * 0.05 }}
                              whileHover={{ scale: 1.05, backgroundColor: '#f0fdf4' }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => scrollToFile(file, idx)}
                              className="cursor-pointer rounded-lg border-2 border-black bg-brand-green/10 px-3 py-1 font-mono text-[11px] font-black text-brand-green shadow-neo-hover transition-colors"
                            >
                              {file}
                            </motion.button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={scrollRef} />
          </div>
        </div>

        {/* Input */}
        <div className="border-t-[3px] border-black p-6 bg-white">
          <div className="mx-auto max-w-[800px]">
            <motion.div 
              className="flex items-end gap-4 rounded-2xl border-[3px] border-black bg-slate-50 p-4 shadow-neo focus-within:-translate-y-1 transition-all"
              whileFocus={{ scale: 1.01 }}
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
                }}
                placeholder="Ask me anything about your code..."
                className="flex-1 resize-none bg-transparent py-1 text-[16px] font-bold text-text-primary outline-none placeholder:text-slate-400"
                disabled={isLoading}
              />
              <motion.button
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.9, rotate: -5 }}
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="neo-button bg-brand-purple text-white h-12 w-12 p-0 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={20} fill="white" />
              </motion.button>
            </motion.div>
            <div className="mt-3 text-center text-[12px] font-black text-brand-purple/60 uppercase tracking-widest">
              PRESS ENTER TO SEND ⚡️ SHIFT+ENTER FOR NEW LINE
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
