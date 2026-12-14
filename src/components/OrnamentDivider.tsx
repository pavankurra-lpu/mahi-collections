import React from 'react';
import { motion } from 'framer-motion';

export const OrnamentDivider: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const lineColor = dark ? 'bg-[#D4AF37]/40' : 'bg-[#D4AF37]/50';
  return (
    <motion.div
      initial={{ opacity: 0, scaleX: 0.7 }}
      whileInView={{ opacity: 1, scaleX: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55 }}
      className="mx-auto my-3 flex max-w-xs items-center justify-center gap-3"
    >
      <span className={`h-px flex-1 ${lineColor}`} />
      <svg width="24" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true">
        <path
          d="M12 1L15 7L12 13L9 7L12 1Z"
          fill="#D4AF37"
        />
        <circle cx="4" cy="7" r="1.8" fill="#D4AF37" opacity="0.8" />
        <circle cx="20" cy="7" r="1.8" fill="#D4AF37" opacity="0.8" />
      </svg>
      <span className={`h-px flex-1 ${lineColor}`} />
    </motion.div>
  );
};
