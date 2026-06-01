import { motion } from 'framer-motion';
import HeartParticles from './HeartParticles';
import PhotoGallery from './PhotoGallery';
import ShareButton from '../ShareButton';

export default function CelebrationView() {
  return (
    <>
      <HeartParticles />
      
      {/* Share Button */}
      <div className="fixed top-6 right-6 z-50 pointer-events-auto [&_*]:pointer-events-auto">
        <ShareButton />
      </div>
      
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center pointer-events-auto"
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="font-body font-extralight text-primary tracking-[0.4em] uppercase text-xs sm:text-sm mb-6"
          >
            Le 02 est arrivé
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-display italic text-foreground text-4xl sm:text-5xl md:text-7xl lg:text-8xl leading-tight"
          >
            Aujourd'hui
            <br />
            <span className="text-accent">est à nous.</span>
          </motion.h1>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="w-24 h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent mx-auto mt-10"
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="font-body font-extralight text-muted-foreground text-sm sm:text-base mt-8 tracking-wide"
          >
            Je t'aime, mon amour ♡
          </motion.p>

          {/* Photo Gallery */}
          <PhotoGallery />
        </motion.div>
      </div>
    </>
  );
}