/**
 * Service de gestion des notifications pour l'app Notre Anniversaire
 * Gère l'enregistrement du service worker et les notifications
 */

/**
 * Vérifie si les notifications sont supportées par le navigateur
 */
export const isNotificationSupported = () => {
  return 'Notification' in window;
};

/**
 * Vérifie si le service worker est supporté
 */
export const isServiceWorkerSupported = () => {
  return 'serviceWorker' in navigator;
};

/**
 * Enregistre le service worker
 */
export const registerServiceWorker = async () => {
  if (!isServiceWorkerSupported()) {
    console.log('Service Workers non supportés');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
      updateViaCache: 'none', // Force la vérification de mises à jour
    });

    console.log('Service Worker enregistré:', registration);

    // Vérifier les mises à jour tous les 10 minutes
    setInterval(() => {
      registration.update();
    }, 10 * 60 * 1000);

    return registration;
  } catch (error) {
    console.error('Erreur lors de l\'enregistrement du Service Worker:', error);
    return null;
  }
};

/**
 * Demande la permission de notifications si nécessaire
 */
export const requestNotificationPermission = async () => {
  if (!isNotificationSupported()) {
    console.log('Notifications non supportées');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission === 'denied') {
    return false;
  }

  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch (error) {
    console.error('Erreur lors de la demande de permission:', error);
    return false;
  }
};

/**
 * Envoie une notification simple
 */
export const sendNotification = (title, options = {}) => {
  if (!isNotificationSupported()) {
    console.log('Notifications non supportées');
    return null;
  }

  if (Notification.permission !== 'granted') {
    console.log('Permission de notification refusée');
    return null;
  }

  try {
    const notification = new Notification(title, {
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><defs><style>.heart{fill:%23c96478;}</style></defs><rect width="192" height="192" fill="%230a0a0a"/><path class="heart" d="M96,168c-8,0-16-3-21-8l-36-36c-12-12-18-28-18-44 0-16,6-32,18-44 12-12,28-18,44-18 16,0 32,6 44,18 12,12 18,28 18,44 0,16-6,32-18,44l-36,36C112,165 104,168 96,168Z" transform="translate(-15,-15) scale(1.15)"/></svg>',
      badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><text x="48" y="48" font-size="48" fill="%23c96478" text-anchor="middle" dominant-baseline="middle" font-family="monospace" font-weight="bold">02</text></svg>',
      tag: 'notre-anniversaire',
      requireInteraction: false,
      ...options,
    });

    // Focus la fenêtre au clic si supporté
    if (notification.onclick === undefined) {
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }

    return notification;
  } catch (error) {
    console.error('Erreur lors de l\'envoi de la notification:', error);
    return null;
  }
};

/**
 * Envoie une notification de Notre Anniversaire
 */
export const sendAnniversaryNotification = async (swRegistration) => {
  const hasPermission = Notification.permission === 'granted';

  if (!hasPermission) {
    const granted = await requestNotificationPermission();
    if (!granted) {
      console.log('Permission refusée pour les notifications');
      return;
    }
  }

  if (swRegistration && 'showNotification' in swRegistration) {
    // Utiliser le service worker pour envoyer la notification
    swRegistration.showNotification('🎉 Notre Anniversaire!', {
      body: 'Aujourd\'hui est à nous. Je t\'aime, mon amour ♡',
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><defs><style>.heart{fill:%23c96478;}</style></defs><rect width="192" height="192" fill="%230a0a0a"/><path class="heart" d="M96,168c-8,0-16-3-21-8l-36-36c-12-12-18-28-18-44 0-16,6-32,18-44 12-12,28-18,44-18 16,0 32,6 44,18 12,12 18,28 18,44 0,16-6,32-18,44l-36,36C112,165 104,168 96,168Z" transform="translate(-15,-15) scale(1.15)"/></svg>',
      badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><text x="48" y="48" font-size="48" fill="%23c96478" text-anchor="middle" dominant-baseline="middle" font-family="monospace" font-weight="bold">02</text></svg>',
      tag: 'notre-anniversaire-main',
      requireInteraction: false,
    });
  } else {
    // Fallback: utiliser l'API standard Notification
    sendNotification('🎉 Notre Anniversaire!', {
      body: 'Aujourd\'hui est à nous. Je t\'aime, mon amour ♡',
      tag: 'notre-anniversaire-main',
    });
  }
};

/**
 * Configure les notifications de rappel pour le jour de Notre Anniversaire
 * Envoie une notification si:
 * - C'est le 2 du mois
 * - L'utilisateur a donné la permission
 * - Pas encore notifié aujourd'hui
 */
export const setupAnniversaryReminder = async (swRegistration) => {
  const now = new Date();
  const day = now.getDate();

  // Vérifier si on doit envoyer une notification
  if (day === 2) {
    const lastNotificationDate = localStorage.getItem('lastNotificationDate');
    const today = now.toISOString().split('T')[0];

    if (lastNotificationDate !== today) {
      // Envoyer la notification
      await sendAnniversaryNotification(swRegistration);
      // Marquer que la notification a été envoyée aujourd'hui
      localStorage.setItem('lastNotificationDate', today);
    }
  }
};

/**
 * Planifie un contrôle quotidien à minuit pour les notifications
 */
export const scheduleNotificationCheck = (swRegistration) => {
  const checkAndNotify = async () => {
    await setupAnniversaryReminder(swRegistration);
  };

  // Vérifier immédiatement au chargement
  checkAndNotify();

  // Calculer le temps jusqu'à minuit
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const timeUntilMidnight = tomorrow.getTime() - now.getTime();

  // Programmer le premier check à minuit
  setTimeout(() => {
    checkAndNotify();
    // Puis vérifier toutes les 24 heures
    setInterval(checkAndNotify, 24 * 60 * 60 * 1000);
  }, timeUntilMidnight);
};

/**
 * Initialise le PWA: enregistre le SW et configure les notifications
 */
export const initializePWA = async () => {
  const swRegistration = await registerServiceWorker();

  if (swRegistration) {
    await setupAnniversaryReminder(swRegistration);
    scheduleNotificationCheck(swRegistration);
  }

  return swRegistration;
};
