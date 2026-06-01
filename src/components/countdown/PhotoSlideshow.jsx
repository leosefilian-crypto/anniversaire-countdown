import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ImagePlus } from 'lucide-react';

const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

const SLIDE_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

export default function PhotoSlideshow() {
  const [photos, setPhotos] = useState(() => {
    try {
      const saved = localStorage.getItem('couple_photos');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Save to localStorage whenever photos change
  useEffect(() => {
    localStorage.setItem('couple_photos', JSON.stringify(photos));
  }, [photos]);

  // Auto-advance every hour
  useEffect(() => {
    if (photos.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex(i => (i + 1) % photos.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [photos.length]);

  // Keep index in bounds
  useEffect(() => {
    if (photos.length > 0 && currentIndex >= photos.length) {
      setCurrentIndex(0);
    }
  }, [photos.length, currentIndex]);

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await db.integrations.Core.UploadFile({ file });
      setPhotos(prev => [...prev, file_url]);
    } finally {
      setUploading(false);
      setShowModal(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function removePhoto(index) {
    setPhotos(prev => {
      const next = prev.filter((_, i) => i !== index);
      return next;
    });
    setCurrentIndex(0);
  }

  const currentPhoto = photos[currentIndex];

  return (
    <>
      {/* Photo display */}
      <div
        className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full overflow-hidden cursor-pointer group shadow-2xl"
        style={{ boxShadow: '0 0 60px rgba(180,80,110,0.2), 0 0 0 1px rgba(180,80,110,0.15)' }}
        onClick={() => setShowModal(true)}
        title="Cliquer pour ajouter des photos"
      >
        <AnimatePresence mode="wait">
          {currentPhoto ? (
            <motion.img
              key={currentPhoto}
              src={currentPhoto}
              alt="Notre photo"
              className="w-full h-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5 }}
            />
          ) : (
            <motion.div
              key="placeholder"
              className="w-full h-full flex flex-col items-center justify-center bg-secondary/60 text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <ImagePlus className="w-8 h-8 mb-2 opacity-50" />
              <span className="text-[10px] tracking-widest uppercase opacity-50">Nos photos</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
          <Plus className="w-8 h-8 text-primary" />
        </div>

        {/* Photo count indicator */}
        {photos.length > 1 && (
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1">
            {photos.map((_, i) => (
              <div
                key={i}
                className={`w-1 h-1 rounded-full transition-all duration-500 ${i === currentIndex ? 'bg-primary scale-125' : 'bg-white/40'}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
          >
            <div className="absolute inset-0 bg-background/80 backdrop-blur-md" />
            <motion.div
              className="relative z-10 w-full max-w-sm rounded-2xl border border-border bg-card p-6"
              style={{ boxShadow: '0 0 80px rgba(180,80,110,0.12)' }}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <p className="font-display italic text-foreground text-xl mb-1">Nos souvenirs</p>
              <p className="font-body font-extralight text-muted-foreground text-xs tracking-wider mb-6">
                {photos.length === 0 ? 'Aucune photo pour l\'instant' : `${photos.length} photo${photos.length > 1 ? 's' : ''}`}
              </p>

              {/* Existing photos grid */}
              {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mb-5">
                  {photos.map((url, i) => (
                    <div key={i} className="relative group/photo aspect-square rounded-lg overflow-hidden">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => removePhoto(i)}
                        className="absolute inset-0 bg-background/70 opacity-0 group-hover/photo:opacity-100 
                          transition-opacity flex items-center justify-center"
                      >
                        <X className="w-4 h-4 text-primary" />
                      </button>
                      {i === currentIndex && (
                        <div className="absolute bottom-1 left-1 w-2 h-2 rounded-full bg-primary" />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Upload button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full py-3 rounded-xl border border-primary/30 text-primary font-body font-light text-sm
                  tracking-widest uppercase hover:bg-primary/10 transition-all duration-300 flex items-center justify-center gap-2
                  disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <div className="w-4 h-4 border border-primary/40 border-t-primary rounded-full animate-spin" />
                    Chargement…
                  </>
                ) : (
                  <>
                    <ImagePlus className="w-4 h-4" />
                    Ajouter une photo
                  </>
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}