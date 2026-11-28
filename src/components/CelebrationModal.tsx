import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, Sparkles, Star, TreeDeciduous, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CelebrationModal: React.FC = () => {
  const { celebration, dismissCelebration } = useApp();

  return (
    <AnimatePresence>
      {celebration && (
        <motion.div
          key={celebration.id}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md no-print"
          role="status"
          aria-live="polite"
        >
          <div className="relative overflow-hidden rounded-2xl bg-white border border-violet-200 shadow-xl shadow-violet-500/15 p-4 flex items-center gap-4">
            {/* Confetti dots for big celebrations */}
            {(celebration.kind === 'all_daily' || celebration.kind === 'levelup' || celebration.kind === 'sticker') && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {[12, 28, 46, 65, 82, 92].map((left, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ y: -12, opacity: 1, rotate: 0 }}
                    animate={{ y: 76, opacity: 0, rotate: 180 }}
                    transition={{ duration: 1.4, delay: idx * 0.08 }}
                    style={{ left: `${left}%` }}
                    className={`absolute top-0 w-2 h-2 rounded-sm ${
                      idx % 3 === 0 ? 'bg-[#FBBF24]' : idx % 3 === 1 ? 'bg-[#8B5CF6]' : 'bg-[#22C55E]'
                    }`}
                  />
                ))}
              </div>
            )}

            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                celebration.kind === 'levelup'
                  ? 'bg-emerald-50 text-[#22C55E]'
                  : celebration.kind === 'sticker'
                  ? 'bg-amber-50 text-amber-500'
                  : 'bg-[#EDE9FE] text-[#8B5CF6]'
              }`}
            >
              {celebration.kind === 'levelup' ? (
                <TreeDeciduous className="w-6 h-6" />
              ) : celebration.kind === 'sticker' ? (
                <Award className="w-6 h-6" />
              ) : celebration.kind === 'all_daily' ? (
                <Sparkles className="w-6 h-6" />
              ) : (
                <Star className="w-6 h-6" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-base font-bold text-[#1E293B] truncate">{celebration.title}</p>
              <p className="text-sm text-slate-600 mt-0.5">{celebration.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={dismissCelebration}
              aria-label="축하 알림 닫기"
              className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
