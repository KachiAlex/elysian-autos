const admin = require('firebase-admin');

let firestoreInstance = null;

function initializeFirestoreIfEnabled() {
  if (process.env.FIRESTORE_ENABLED !== 'true') {
    return null;
  }

  if (firestoreInstance) {
    return firestoreInstance;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    console.warn('FIRESTORE_ENABLED is true but Firebase admin credentials are missing.');
    return null;
  }

  // Handle escaped newlines for private key
  privateKey = privateKey.replace(/\\n/g, '\n');

  try {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
    }
    firestoreInstance = admin.firestore();
    console.log('✅ Firestore initialized');
    return firestoreInstance;
  } catch (error) {
    console.error('❌ Failed to initialize Firestore:', error);
    return null;
  }
}

module.exports = {
  initializeFirestoreIfEnabled,
};


