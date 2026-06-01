import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountdownUnit from '../components/countdown/CountdownUnit';
import Separator from '../components/countdown/Separator';
import PulsingGlow from '../components/countdown/PulsingGlow';
import CelebrationView from '../components/countdown/CelebrationView';
import PhotoSlideshow from '../components/countdown/PhotoSlideshow';
import PWAPrompt from '../components/PWAPrompt';
import ShareButton from '../components/ShareButton';

function getNext2nd() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();

  // If we're before the 2nd this month, target this month's 2nd
  if (day < 2) {
    return new Date(year, month, 2, 0, 0, 0, 0);
  }
  // Target next month's 2nd
  return new Date(year, month + 1, 2, 0, 0, 0, 0);
}

function isToday2nd() {
  return new Date().getDate() === 2;
}

function getTimeLeft(target) {
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds };
}

export default function Home() {
  const [isCelebration, setIsCelebration] = useState(isToday2nd);
  const [target, setTarget] = useState(() => getNext2nd());
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(getNext2nd()));

  const tick = useCallback(() => {
    const today2nd = isToday2nd();
    setIsCelebration(today2nd);

    if (today2nd) return;

    const currentTarget = getNext2nd();
    setTarget(currentTarget);
    setTimeLeft(getTimeLeft(currentTarget));
  }, []);

  useEffect(() => {
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Background image with parallax */}
      <div
        className="fixed inset-0 z-0 opacity-20"
        style={{
          backgroundImage: `url('https://media.db.com/images/public/6a1dfdbe202f74698d91cd7a/f3703bcdc_generated_bf490a72.png')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Dark overlay */}
      <div className="fixed inset-0 z-0 bg-background/70" />

      {/* Share Button */}
      <div className="fixed top-6 right-6 z-50">
        <ShareButton />
      </div>

      <AnimatePresence mode="wait">
        {isCelebration ? (
          <motion.div
            key="celebration"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
          >
            <CelebrationView />
          </motion.div>
        ) : (
          <motion.div
            key="countdown"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4"
          >
            <PulsingGlow />

            {/* Title */}
            <motion.p
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 1 }}
              className="font-body font-extralight text-primary tracking-[0.4em] uppercase text-[10px] sm:text-xs mb-12 md:mb-16"
            >
              Compte à rebours
            </motion.p>

            {/* Countdown */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center gap-3 sm:gap-5 md:gap-8 lg:gap-10"
            >
              <CountdownUnit value={timeLeft.days} label="Jours" />
              <Separator />
              <CountdownUnit value={timeLeft.hours} label="Heures" />
              <Separator />
              <CountdownUnit value={timeLeft.minutes} label="Minutes" />
              <Separator />
              <CountdownUnit value={timeLeft.seconds} label="Secondes" />
            </motion.div>

            {/* Photo + footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 1 }}
              className="mt-14 md:mt-20 flex flex-col items-center gap-8"
            >
              <PhotoSlideshow />
              <div className="text-center">
                <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent mx-auto mb-5" />
                <p className="font-display italic text-muted-foreground text-sm sm:text-base tracking-wide">
                  Jusqu'à notre prochain 02.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Signature footer */}
      <div className="fixed bottom-6 left-0 right-0 z-30 text-center">
        <p className="font-body font-extralight text-muted-foreground/40 text-[10px] tracking-[0.3em] uppercase">
          Pour toujours, une seconde à la fois.
        </p>
      </div>

      {/* PWA Prompts */}
      <PWAPrompt />
    </div>
  );
}