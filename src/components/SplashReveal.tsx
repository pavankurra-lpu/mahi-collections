import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useStore } from '../context/StoreContext';

export const SplashReveal: React.FC = () => {
  const { settings } = useStore();
  const shouldReduce = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem('mahi_splash_seen');
  });

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem('mahi_splash_seen', '1');
    }, shouldReduce ? 400 : 1450);
    return () => clearTimeout(t);
  }, [visible, shouldReduce]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeOut' } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#2B0610] via-[#3E0A16] to-[#5A0F22] px-6 text-center"
        >
          <motion.div
            initial={shouldReduce ? { opacity: 1 } : { scale: 0.82, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center"
          >
            <img
              src={settings.logoUrl || '/logo.png'}
              alt="MAHI Sarees and Dresses"
              className="h-32 w-32 sm:h-40 sm:w-40 object-contain bg-transparent"
            />
            <motion.h2
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="mt-4 font-display text-2xl sm:text-3xl font-semibold tracking-widest gold-shimmer-text"
            >
              MAHI SAREES &amp; DRESSES
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-1 text-xs tracking-[0.28em] uppercase text-[#FBF6EE]/80"
            >
              Brodipet 5th Line • Guntur
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
