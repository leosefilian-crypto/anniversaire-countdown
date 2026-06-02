import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, ImagePlus } from 'lucide-react';
import { db } from '@/lib/firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function PhotoGallery() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const fileInputRef = useRef(null);
  const [pendingPhotoIndex, setPendingPhotoIndex] = useState(null);

  // Load photos from Firestore on mount
  useEffect(() => {
    loadPhotos();
  }, []);

  async function loadPhotos() {
    try {
      const photosRef = doc(db, 'couple_photos', 'photos');
      const snapshot = await getDoc(photosRef);
      
      if (snapshot.exists()) {
        setPhotos(snapshot.data().photos || []);
      } else {
        setPhotos([]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des photos:', error);
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  }

  async function savePhotos(newPhotos) {
    try {
      const photosRef = doc(db, 'couple_photos', 'photos');
      await setDoc(photosRef, { photos: newPhotos }, { merge: true });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des photos:', error);
    }
  }

  // Display exactly 3 photo slots
  const displayPhotos = Array(3)
    .fill(null)
    .map((_, i) => photos[i] || null);

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file || pendingPhotoIndex === null) return;

    setUploading(true);
    setUploadingIndex(pendingPhotoIndex);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target.result;
        
        const newPhotos = [...photos];
        if (pendingPhotoIndex >= photos.length) {
          newPhotos.push(base64);
        } else {
          newPhotos[pendingPhotoIndex] = base64;
        }
        
        setPhotos(newPhotos);
        await savePhotos(newPhotos);
        
        setUploading(false);
        setUploadingIndex(null);
        setPendingPhotoIndex(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'image:', error);
      setUploading(false);
      setUploadingIndex(null);
      setPendingPhotoIndex(null);
    }
  }

  function handlePhotoSlotClick(index) {
    setPendingPhotoIndex(index);
    fileInputRef.current?.click();
  }

  async function removePhoto(index) {
    const newPhotos = [...photos];
    newPhotos.splice(index, 1);
    setPhotos(newPhotos);
    await savePhotos(newPhotos);
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.8, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const heights = [
    'h-32 sm:h-40 md:h-48 lg:h-56',
    'h-40 sm:h-48 md:h-56 lg:h-64',
    'h-32 sm:h-40 md:h-48 lg:h-56',
  ];

  if (loading) {
    return <div className="text-center mt-8 text-muted-foreground">Chargement des photos...</div>;
  }

  return (
    <>
      <motion.div
        className="flex justify-center items-end gap-4 sm:gap-6 md:gap-8 mt-16 sm:mt-20 md:mt-24"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {displayPhotos.map((photo, index) => (
          <motion.div
            key={index}
            className={`${heights[index]} aspect-[3/4] rounded-2xl overflow-hidden flex-shrink-0 group cursor-pointer relative`}
            style={{
              boxShadow:
                '0 0 60px rgba(180,80,110,0.15), 0 0 0 1px rgba(180,80,110,0.1)',
            }}
            variants={itemVariants}
            onClick={() => handlePhotoSlotClick(index)}
          >
            {photo ? (
              <>
                <img
                  src={photo}
                  alt={`Notre souvenir ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                  <Plus className="w-5 h-5 text-primary" />
                  <span className="text-xs text-primary font-light">Modifier</span>
                </div>
              </>
            ) : (
              <>
                <div className="w-full h-full flex flex-col items-center justify-center bg-secondary/40 text-muted-foreground group-hover:bg-secondary/60 transition-colors duration-300">
                  <ImagePlus className="w-8 h-8 mb-2 opacity-60 group-hover:opacity-100 transition-opacity" />
                  <span className="text-[10px] tracking-widest uppercase opacity-60 group-hover:opacity-100 transition-opacity">
                    Ajouter
                  </span>
                </div>
                <div className="absolute inset-0 bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <Plus className="w-5 h-5 text-primary" />
                </div>
              </>
            )}

            {uploadingIndex === index && (
              <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-primary/40 border-t-primary rounded-full animate-spin" />
              </div>
            )}

            {photo && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removePhoto(index);
                }}
                className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background"
              >
                <X className="w-4 h-4 text-destructive" />
              </button>
            )}
          </motion.div>
        ))}
      </motion.div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileUpload}
      />
    </>
  );
}
