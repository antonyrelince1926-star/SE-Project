import React, { useState } from 'react';
import {
  Brain,
  Flame,
  UserPlus,
  LogIn,
  Sparkles,
  Target,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { AuthModal } from './AuthModal';

export const SignedOutView: React.FC = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');

  const openAuth = (tab: 'signin' | 'register') => {
    setAuthTab(tab);
    setIsAuthModalOpen(true);
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 space-y-8">
      {/* Hero Welcome Card */}
      <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-500/30 shadow-2xl relative overflow-hidden text-center">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 mx-auto flex items-center justify-center mb-5 text-indigo-300">
          <Brain className="w-9 h-9 text-indigo-400" />
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          Welcome to DopamineFlow
        </h2>
        <p className="text-sm text-indigo-200/80 max-w-xl mx-auto mt-3 leading-relaxed">
          Your personal neuroscience-backed habit intelligence platform. Track your daily digital stimulus, maintain active streaks, and receive personalized dopamine baseline protocols.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => openAuth('signin')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs text-slate-200 bg-white/10 hover:bg-white/15 border border-white/10 transition-all active:scale-95 cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-indigo-400" />
            <span>Sign In with Email</span>
          </button>
          <button
            onClick={() => openAuth('register')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs text-slate-200 bg-white/10 hover:bg-white/15 border border-white/10 transition-all active:scale-95 cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-emerald-400" />
            <span>Create New Account</span>
          </button>
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Flame className="w-5 h-5 fill-amber-500 text-amber-500" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Active Habit Streaks</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Build consistency milestones without guilt. Track daily log continuity with automatic streak protection.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Dopamine Baseline</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Real-time algorithmic scoring calculated from screen time, deep work, sleep quality, and physical movement.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">AI Recommendations</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Circadian biology protocols and actionable neuroscience routines tailored to your personal daily patterns.
          </p>
        </div>
      </div>

      {/* Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialTab={authTab}
      />
    </div>
  );
};
