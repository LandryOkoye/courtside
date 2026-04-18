/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useNBAData } from './hooks/useNBAData';
import { ScoreCard } from './components/ScoreCard';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart3, Clock, LayoutGrid, List, RefreshCw, Zap, LineChart, Cpu, History, Wallet, Settings, LogOut } from 'lucide-react';

export default function App() {
  const { games, loading, error, refresh } = useNBAData();
  const [activeTab, setActiveTab] = React.useState('Live Analytics');
  const [notification, setNotification] = React.useState<string | null>(null);

  const handleNavClick = (tab: string) => {
    setActiveTab(tab);
    if (tab !== 'Live Analytics') {
      setNotification(`Accessing ${tab} database... (Simulated)`);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  return (
    <div className="flex min-h-screen bg-brand-bg relative">
      {/* Toast Notification Simulation */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-brand-accent text-black px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-2xl"
          >
            {notification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className="w-[260px] border-r border-brand-border p-10 flex flex-col gap-8 sticky top-0 h-screen shrink-0 overflow-y-auto">
        <div className="font-serif italic text-2xl tracking-tighter text-brand-accent mb-4">Courtside.ai</div>
        
        <nav className="flex flex-col gap-6">
          <div 
            onClick={() => handleNavClick('Live Analytics')}
            className={`nav-item ${activeTab === 'Live Analytics' ? 'active' : ''}`}
          >
            <span className={activeTab === 'Live Analytics' ? 'nav-dot' : 'w-1.5 h-1.5 rounded-full border border-brand-muted'} />
            Live Analytics
          </div>
          <div onClick={() => handleNavClick('Market Outlook')} className={`nav-item ${activeTab === 'Market Outlook' ? 'active' : ''}`}>
             <LineChart size={14} /> Market Outlook
          </div>
          <div onClick={() => handleNavClick('Model Training')} className={`nav-item ${activeTab === 'Model Training' ? 'active' : ''}`}>
             <Cpu size={14} /> Model Training
          </div>
          <div onClick={() => handleNavClick('Historical Data')} className={`nav-item ${activeTab === 'Historical Data' ? 'active' : ''}`}>
             <History size={14} /> Historical Data
          </div>
          <div onClick={() => handleNavClick('Bankroll Manager')} className={`nav-item ${activeTab === 'Bankroll Manager' ? 'active' : ''}`}>
             <Wallet size={14} /> Bankroll Manager
          </div>
        </nav>

        <div className="mt-auto space-y-4 pt-10 border-t border-brand-border">
          <div onClick={() => handleNavClick('Settings')} className="nav-item"><Settings size={14} /> Settings</div>
          <div onClick={() => handleNavClick('Sign Out')} className="nav-item"><LogOut size={14} /> Sign Out</div>
        </div>
      </aside>

      {/* Main View */}
      <main className="flex-1 p-10 flex flex-col gap-10">
        <header className="flex justify-between items-end">
          <div className="space-y-2">
            <span className="data-label">Daily Edge • {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
            <h1 className="font-serif text-5xl font-normal leading-none tracking-tight">
              {activeTab === 'Live Analytics' ? 'Predictions.' : activeTab}
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-[10px] font-bold text-brand-accent border border-brand-accent px-3 py-1.5 rounded-full uppercase tracking-widest">
              <span className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-pulse" />
              System Online
            </div>
            <button 
               onClick={refresh}
               className="p-2 text-brand-muted hover:text-white transition-colors"
            >
               <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-6">
          <div className="sophisticated-card p-8 flex flex-col justify-between h-32">
             <span className="data-label">Market Efficiency</span>
             <span className="text-2xl font-mono tracking-tighter">98.4%</span>
          </div>
          <div className="sophisticated-card p-8 flex flex-col justify-between h-32">
             <span className="data-label">Prediction Latency</span>
             <span className="text-2xl font-mono tracking-tighter">14ms</span>
          </div>
          <div className="sophisticated-card p-8 flex flex-col justify-between h-32">
             <span className="data-label">Model Engine</span>
             <span className="text-2xl font-mono tracking-tighter tracking-widest">V4.2.1</span>
          </div>
        </div>

        {/* Matches Grid */}
        <section>
          {loading && games.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {[...Array(6)].map((_, i) => (
                  <div key={i} className="sophisticated-card h-80 animate-pulse" />
               ))}
            </div>
          ) : error ? (
            <div className="sophisticated-card p-12 text-center">
              <p className="text-red-400 mb-4">{error}</p>
              <button onClick={refresh} className="px-6 py-2 border border-white/20 rounded-lg hover:bg-white/5 transition-colors">Retry connection</button>
            </div>
          ) : games.length === 0 ? (
            <div className="sophisticated-card p-20 text-center border-dashed">
               <span className="data-label">No scheduled games for today</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {games.map((game) => (
                <ScoreCard key={game.gameId} game={game} />
              ))}
            </div>
          )}
        </section>

        <footer className="mt-auto pt-8 border-t border-brand-border flex justify-between items-center text-[10px] text-brand-muted uppercase tracking-[0.2em] font-medium">
          <span>Model Engine: V4.2.1 Alpha</span>
          <span>Real-time stream active • Latency: 14ms</span>
          <span>© 2024 Courtside Intelligence</span>
        </footer>
      </main>
    </div>
  );
}


