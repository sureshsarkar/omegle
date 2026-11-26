// Languages offered for partner matching. UI strings are translated where a dictionary exists, otherwise English.
export const LANGUAGES = [
  { code: 'any', label: 'Any language' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'pt', label: 'Português' },
  { code: 'ar', label: 'العربية' },
  { code: 'zh', label: '中文' },
];

const en = {
  features: 'Features',
  how: 'How it works',
  safety: 'Safety',
  heroTitle1: 'Meet someone new,',
  heroTitle2: 'face to face.',
  heroSub: 'Instant random video chat with people around the world. No sign-up. No login. Just click and connect.',
  startVideo: 'Start Video Chat',
  startText: 'Text only',
  online: 'online now',
  searching: 'Finding Your Random Partner',
  searchingSub: 'Hang tight — we are looking for someone to talk to.',
  cancel: 'Cancel Search',
  connecting: 'Connecting…',
  connected: 'Connected',
  next: 'Next',
  end: 'End call',
  report: 'Report',
  mute: 'Mute',
  unmute: 'Unmute',
  camOff: 'Turn camera off',
  camOn: 'Turn camera on',
  flip: 'Switch camera',
  fullscreen: 'Fullscreen',
  typeMessage: 'Type a message…',
  send: 'Send',
  stranger: 'Stranger',
  partnerLeft: 'Your partner left. Looking for someone new…',
  chatEmpty: 'Say hi 👋 Be kind and respectful.',
  errorTitle: 'Connection problem',
  reconnect: 'Reconnect',
  findAnother: 'Find Another Person',
  home: 'Back to home',
  language: 'Language',
};

const es = {
  ...en,
  features: 'Funciones', how: 'Cómo funciona', safety: 'Seguridad',
  heroTitle1: 'Conoce a alguien nuevo,', heroTitle2: 'cara a cara.',
  heroSub: 'Videochat aleatorio al instante con personas de todo el mundo. Sin registro. Sin login. Solo haz clic y conecta.',
  startVideo: 'Iniciar videochat', startText: 'Solo texto', online: 'en línea',
  searching: 'Buscando a tu pareja aleatoria', searchingSub: 'Un momento, buscamos a alguien con quien hablar.',
  cancel: 'Cancelar búsqueda', connecting: 'Conectando…', connected: 'Conectado', next: 'Siguiente', end: 'Terminar',
  report: 'Reportar', mute: 'Silenciar', unmute: 'Activar micrófono', camOff: 'Apagar cámara', camOn: 'Encender cámara',
  flip: 'Cambiar cámara', fullscreen: 'Pantalla completa', typeMessage: 'Escribe un mensaje…', send: 'Enviar',
  stranger: 'Desconocido', partnerLeft: 'Tu pareja se fue. Buscando a alguien nuevo…', chatEmpty: 'Saluda 👋 Sé amable y respetuoso.',
  errorTitle: 'Problema de conexión', reconnect: 'Reconectar', findAnother: 'Buscar otra persona', home: 'Volver al inicio', language: 'Idioma',
};

const fr = {
  ...en,
  features: 'Fonctionnalités', how: 'Comment ça marche', safety: 'Sécurité',
  heroTitle1: 'Rencontrez quelqu’un de nouveau,', heroTitle2: 'face à face.',
  heroSub: 'Chat vidéo aléatoire instantané avec des gens du monde entier. Sans inscription. Sans connexion. Cliquez et connectez-vous.',
  startVideo: 'Démarrer le chat vidéo', startText: 'Texte seulement', online: 'en ligne',
  searching: 'Recherche de votre partenaire', searchingSub: 'Un instant, nous cherchons quelqu’un à qui parler.',
  cancel: 'Annuler la recherche', connecting: 'Connexion…', connected: 'Connecté', next: 'Suivant', end: 'Raccrocher',
  report: 'Signaler', mute: 'Couper le micro', unmute: 'Activer le micro', camOff: 'Désactiver la caméra', camOn: 'Activer la caméra',
  flip: 'Changer de caméra', fullscreen: 'Plein écran', typeMessage: 'Écrivez un message…', send: 'Envoyer',
  stranger: 'Inconnu', partnerLeft: 'Votre partenaire est parti. Recherche en cours…', chatEmpty: 'Dites bonjour 👋 Soyez respectueux.',
  errorTitle: 'Problème de connexion', reconnect: 'Se reconnecter', findAnother: 'Trouver quelqu’un d’autre', home: 'Accueil', language: 'Langue',
};

const hi = {
  ...en,
  features: 'सुविधाएँ', how: 'कैसे काम करता है', safety: 'सुरक्षा',
  heroTitle1: 'किसी नए से मिलिए,', heroTitle2: 'आमने-सामने।',
  heroSub: 'दुनिया भर के लोगों के साथ तुरंत रैंडम वीडियो चैट। कोई साइन-अप नहीं, कोई लॉगिन नहीं। बस क्लिक करें और जुड़ें।',
  startVideo: 'वीडियो चैट शुरू करें', startText: 'सिर्फ़ टेक्स्ट', online: 'ऑनलाइन',
  searching: 'आपका रैंडम पार्टनर खोजा जा रहा है', searchingSub: 'कृपया प्रतीक्षा करें — हम किसी से बात कराने के लिए खोज रहे हैं।',
  cancel: 'खोज रद्द करें', connecting: 'जुड़ रहा है…', connected: 'जुड़ गया', next: 'अगला', end: 'कॉल खत्म करें',
  report: 'रिपोर्ट', mute: 'म्यूट', unmute: 'अनम्यूट', camOff: 'कैमरा बंद करें', camOn: 'कैमरा चालू करें',
  flip: 'कैमरा बदलें', fullscreen: 'फुलस्क्रीन', typeMessage: 'संदेश लिखें…', send: 'भेजें',
  stranger: 'अजनबी', partnerLeft: 'आपका पार्टनर चला गया। नया खोज रहे हैं…', chatEmpty: 'नमस्ते कहें 👋 विनम्र रहें।',
  errorTitle: 'कनेक्शन समस्या', reconnect: 'फिर से जुड़ें', findAnother: 'दूसरा व्यक्ति खोजें', home: 'होम पर जाएँ', language: 'भाषा',
};

export const dictionaries = { en, es, fr, hi };

export const translate = (lang, key) => (dictionaries[lang] || en)[key] ?? en[key] ?? key;
