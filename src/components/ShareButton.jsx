import { useState } from 'react';
import { Share2, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';

export default function ShareButton() {
  const [copied, setCopied] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const shareUrl = window.location.href;
  const shareTitle = 'Notre Anniversaire';
  const shareText = 'Compte à rebours pour votre prochain 02 - Célébrez chaque Notre Anniversaire ♡';

  const isShareSupported = () => {
    return navigator.share !== undefined;
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
      setShowMenu(false);
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Erreur lors du partage:', err);
      }
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setShowMenu(false);

      // Réinitialiser après 2 secondes
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error('Erreur lors de la copie:', err);
    }
  };

  const handleCopyMessage = async () => {
    try {
      const message = `${shareText}\n\n${shareUrl}`;
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setShowMenu(false);

      // Réinitialiser après 2 secondes
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error('Erreur lors de la copie:', err);
    }
  };

  return (
    <div className="relative">
      <Button
        onClick={() => setShowMenu(!showMenu)}
        variant="outline"
        size="sm"
        className="gap-2 text-xs h-8 pointer-events-auto"
        title="Partager ce lien"
      >
        <Share2 className="w-4 h-4" />
        <span className="hidden sm:inline">Partager</span>
      </Button>

      <AnimatePresence>
        {showMenu && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMenu(false)}
              className="fixed inset-0 z-30"
            />

            {/* Menu */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute top-10 right-0 z-40 w-56 bg-card border border-border rounded-lg shadow-lg p-2"
            >
              {/* Share via native API */}
              {isShareSupported() && (
                <button
                  onClick={handleNativeShare}
                  className="w-full px-3 py-2 text-left text-sm text-foreground hover:bg-accent/50 rounded transition-colors flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4 text-primary" />
                  Partager via
                </button>
              )}

              {/* Copy Link */}
              <button
                onClick={handleCopyLink}
                className="w-full px-3 py-2 text-left text-sm text-foreground hover:bg-accent/50 rounded transition-colors flex items-center gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-primary" />
                    Lien copié!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-primary" />
                    Copier le lien
                  </>
                )}
              </button>

              {/* Copy Message */}
              <button
                onClick={handleCopyMessage}
                className="w-full px-3 py-2 text-left text-sm text-foreground hover:bg-accent/50 rounded transition-colors flex items-center gap-2"
              >
                <Share2 className="w-4 h-4 text-primary" />
                Copier le message
              </button>

              {/* QR Code Info */}
              <div className="border-t border-border mt-2 pt-2">
                <p className="px-3 py-2 text-xs text-muted-foreground">
                  Partagez ce lien pour que votre moitié puisse voir le compte à rebours ♡
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
