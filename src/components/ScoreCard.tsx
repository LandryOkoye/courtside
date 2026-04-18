import React, { useState } from 'react';
import { Game, Prediction } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, Brain, TrendingUp, Info, RefreshCw } from 'lucide-react';
import { predictMatch } from '../services/geminiService';

interface ScoreCardProps {
  game: Game;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({ game }) => {
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [showFullAnalysis, setShowFullAnalysis] = useState(false);

  const handlePredict = async () => {
    if (isPredicting || prediction) {
       setShowFullAnalysis(!showFullAnalysis);
       return;
    }
    setIsPredicting(true);
    try {
      const pred = await predictMatch(game);
      setPrediction(pred);
      setShowFullAnalysis(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsPredicting(false);
    }
  };

  const isLive = game.gameStatus === 2;

  return (
    <motion.div 
      layout
      className={`sophisticated-card overflow-hidden flex flex-col group ${game.isSimulated ? 'border-brand-accent/20' : ''}`}
    >
      <div className="p-8 flex flex-col gap-6 relative">
        {game.isSimulated && (
          <div className="absolute top-0 right-8 bg-brand-accent text-black px-2 py-0.5 text-[8px] font-bold uppercase tracking-tighter rounded-b-sm">
            Simulated
          </div>
        )}
        <div className="flex justify-between items-center text-[10px] uppercase tracking-[0.2em] text-brand-muted font-semibold">
          <span>{game.gameStatusText}</span>
          <span>{game.gameTimeUTC.split('T')[1].substring(0, 5)} GMT</span>
        </div>

        <div className="flex flex-col gap-2">
           <div className="flex justify-between items-end">
             <span className="text-2xl font-light tracking-tight">{game.awayTeam.teamCity} {game.awayTeam.teamName}</span>
             <span className="text-2xl font-mono tabular-nums">{game.awayTeam.score}</span>
           </div>
           <div className="flex justify-between items-end">
             <span className="text-2xl font-light tracking-tight">{game.homeTeam.teamCity} {game.homeTeam.teamName}</span>
             <span className="text-2xl font-mono tabular-nums">{game.homeTeam.score}</span>
           </div>
        </div>

        <div className="pt-4 border-t border-brand-border flex flex-col gap-3">
          <button 
            onClick={handlePredict}
            disabled={isPredicting}
            className="w-full py-3.5 rounded-lg text-[10px] uppercase tracking-[0.3em] font-bold border border-white/10 hover:bg-white/5 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
          >
            {isPredicting ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Brain size={14} className="text-brand-accent" />
            )}
            {isPredicting ? 'Analyzing Feed...' : prediction ? (showFullAnalysis ? 'Collapse Insight' : 'View AI Insight') : 'Request Model Edge'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {prediction && showFullAnalysis && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-brand-surface border-t border-brand-border"
          >
            <div className="p-8 space-y-4">
              <div className="prediction-pill">
                <span className="text-[10px] uppercase tracking-widest text-brand-muted font-bold">Market / Edge</span>
                <span className="text-sm font-mono text-brand-accent">{prediction.market}: {prediction.prediction}</span>
              </div>
              
              <div className="prediction-pill">
                <span className="text-[10px] uppercase tracking-widest text-brand-muted font-bold">Confidence</span>
                <span className="text-sm font-mono text-brand-accent">{(prediction.probability * 100).toFixed(1)}%</span>
              </div>

              <div className="mt-6">
                <h4 className="data-label mb-3">Model Analysis</h4>
                <p className="font-serif italic text-sm text-gray-400 leading-relaxed font-light">
                  "{prediction.analysis}"
                </p>
              </div>

              <div className="pt-4 space-y-2">
                {prediction.keyFactors.slice(0, 2).map((factor, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-[10px] uppercase tracking-widest text-brand-muted font-semibold">
                    <div className="w-1 h-1 rounded-full bg-brand-accent mt-1" />
                    {factor}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

