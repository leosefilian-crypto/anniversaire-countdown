import { useState, useEffect } from 'react';
import { Bell, Download, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { requestNotificationPermission, isNotificationSupported } from '@/lib/pwa-notifier';
import { Button } from '@/components/ui/button';

export default function PWAPrompt() {
  const [showNotificationPrompt, setShowNotificationPrompt] = useState(false);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [notificationEnabled, setNotificationEnabled] = useState(false);

  useEffect(() => {
    // Vérifier le statut des notifications
    if (isNotificationSupported()) {
      const hasPermission = Notification.permission === 'granted';
      const hasPromptedBefore = localStorage.getItem('notificationPromptShown');
      
      setNotificationEnabled(hasPermission);
      
      // Montrer le prompt de notification seulement si:
      // - Les notifications ne sont pas déjà activées
      // - L'utilisateur n'a pas déjà refusé le prompt
      if (!hasPermission && !hasPromptedBefore && Notification.permission !== 'denied') {
        // Attendre un peu avant de montrer le prompt
        const timer = setTimeout(() => {
          setShowNotificationPrompt(true);
          localStorage.setItem('notificationPromptShown', 'true');
        }, 3000); // Montrer après 3 secondes
        
        return () => clearTimeout(timer);
      }
    }
  }, []);

  useEffect(() => {
    // Gestionnaire pour l'invite d'installation PWA
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      
      // Attendre un peu avant de montrer l'invite d'installation
      setTimeout(() => {
        setShowInstallPrompt(true);
      }, 5000); // Montrer après 5 secondes
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      setNotificationEnabled(true);
      setShowNotificationPrompt(false);
    }
  };

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowInstallPrompt(false);
        setDeferredPrompt(null);
      }
    }
  };

  return (
    <AnimatePresence mode="wait">
      {/* Notification Prompt */}
      {!notificationEnabled && showNotificationPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-24 left-4 right-4 sm:left-auto sm:right-8 sm:w-80 z-40 bg-card border border-border rounded-lg shadow-xl p-4"
        >
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-sm text-foreground mb-1">
                Activez les notifications
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                Recevez un rappel le jour de votre Notre Anniversaire
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleEnableNotifications}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-7"
                >
                  Activer
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowNotificationPrompt(false)}
                  className="text-xs h-7"
                >
                  Plus tard
                </Button>
              </div>
            </div>
            <button
              onClick={() => setShowNotificationPrompt(false)}
              className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Install PWA Prompt */}
      {showInstallPrompt && deferredPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-8 left-4 right-4 sm:left-auto sm:right-8 sm:w-80 z-40 bg-card border border-border rounded-lg shadow-xl p-4"
        >
          <div className="flex items-start gap-3">
            <Download className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-sm text-foreground mb-1">
                Installez l'app
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                Accédez rapidement sans passer par le navigateur
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleInstallApp}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-7"
                >
                  Installer
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowInstallPrompt(false)}
                  className="text-xs h-7"
                >
                  Non, merci
                </Button>
              </div>
            </div>
            <button
              onClick={() => setShowInstallPrompt(false)}
              className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
