import { motion } from 'framer-motion';

export default function PulsingGlow() {
  return (
    <motion.div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
        w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] rounded-full
        bg-primary/[0.07] blur-[100px] pointer-events-none"
      animate={{
        scale: [1, 1.15, 1],
        opacity: [0.4, 0.7, 0.4],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}