const admin = require('firebase-admin');
const Datastore = require('nedb-promises');
const path = require('path');
const fs = require('fs');

const serviceAccountPath = path.join(__dirname, '..', 'firebase-key.json');
if (!fs.existsSync(serviceAccountPath)) {
    console.error('Missing firebase-key.json');
    process.exit(1);
}

admin.initializeApp({
    credential: admin.credential.cert(require(serviceAccountPath))
});

const firestore = admin.firestore();
const DB_DIR = path.join(__dirname, '..', 'data');

const collections = ['users', 'pages', 'posts', 'services', 'packages', 'testimonials', 'media', 'forms', 'bookings', 'settings', 'navigation'];

async function migrate() {
    console.log('Starting Migration to Firestore...');
    for (const colName of collections) {
        const dbFile = path.join(DB_DIR, `${colName}.db`);
        if (!fs.existsSync(dbFile)) {
            console.log(`Skipping ${colName} (No NeDB file)`);
            continue;
        }

        console.log(`Migrating ${colName}...`);
        const localDb = Datastore.create({ filename: dbFile, autoload: true });
        const docs = await localDb.find({});
        
        const firestoreCol = firestore.collection(colName);
        for (const doc of docs) {
            // Keep original _id by setting document ID explicitly
            const { _id, ...data } = doc;
            await firestoreCol.doc(_id).set(data);
        }
        console.log(`✅ Migrated ${docs.length} documents into ${colName}.`);
    }
    console.log('Migration Complete.');
    process.exit(0);
}

migrate().catch(console.error);
