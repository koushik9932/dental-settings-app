const path = require('path');
const bcrypt = require('bcryptjs');
const admin = require('firebase-admin');
const fs = require('fs');

// Initialize Firebase Admin
const serviceAccountPath = path.join(__dirname, '..', 'firebase-key.json');
let firestore = null;

if (fs.existsSync(serviceAccountPath)) {
    try {
        const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
        if (!admin.apps.length) {
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                storageBucket: serviceAccount.project_id + '.appspot.com'
            });
        }
        firestore = admin.firestore();
        console.log('✅ Connected to Firebase Firestore NoSQL Database');
    } catch (e) {
        console.error('❌ Failed to parse or load firebase-key.json', e.message);
    }
} else {
    console.error('❌ Firebase Service Account Key not found at', serviceAccountPath);
}

// Custom Adapter to make Firestore act exactly like local NeDB promises
class FirestoreAdapter {
    constructor(collectionName) {
        this.collectionName = collectionName;
        this.col = firestore ? firestore.collection(collectionName) : null;
    }

    async find(query = {}) {
        if (!this.col) return [];
        if (query._id) {
            let doc = await this.col.doc(query._id).get();
            if (!doc.exists) return [];
            return [{ _id: doc.id, ...doc.data() }];
        }
        
        let qs = this.col;
        for (let key in query) {
            qs = qs.where(key, '==', query[key]);
        }
        
        // This simulates a full query get, converting Firestore docs to simple JSON arrays matching NeDB
        let promise = qs.get().then(snapshot => snapshot.docs.map(doc => ({ _id: doc.id, ...doc.data() })));
        
        // Add pseudo-sort method which intercepts the returning promise resolution exactly like NeDB cursor mapping
        promise.sort = async function(sortObj) {
            let docs = await this;
            for (let key in sortObj) {
                docs.sort((a, b) => {
                    if (a[key] === b[key]) return 0;
                    return sortObj[key] === 1 ? (a[key] > b[key] ? 1 : -1) : (a[key] < b[key] ? 1 : -1);
                });
            }
            return docs;
        };
        return promise;
    }

    async findOne(query) {
        let docs = await this.find(query);
        return docs.length > 0 ? docs[0] : null;
    }

    async insert(doc) {
        if (!this.col) return doc;
        let ref = await this.col.add(doc);
        return { _id: ref.id, ...doc };
    }

    async update(query, updateDoc, options = {}) {
        if (!this.col) return 0;
        let docs = await this.find(query);
        for (let doc of docs) {
            let updates = updateDoc.$set || updateDoc;
            if (updates._id) delete updates._id; // Never update document ID field
            await this.col.doc(doc._id).update(updates);
        }
        return docs.length;
    }

    async remove(query, options = {}) {
        if (!this.col) return 0;
        let docs = await this.find(query);
        for (let doc of docs) {
            await this.col.doc(doc._id).delete();
        }
        return docs.length;
    }

    async count(query = {}) {
        let docs = await this.find(query);
        return docs.length;
    }
}

// Create datastores mapped matching original schema
const db = {
  users: new FirestoreAdapter('users'),
  pages: new FirestoreAdapter('pages'),
  posts: new FirestoreAdapter('posts'),
  services: new FirestoreAdapter('services'),
  packages: new FirestoreAdapter('packages'),
  testimonials: new FirestoreAdapter('testimonials'),
  media: new FirestoreAdapter('media'),
  forms: new FirestoreAdapter('forms'),
  bookings: new FirestoreAdapter('bookings'),
  settings: new FirestoreAdapter('settings'),
  navigation: new FirestoreAdapter('navigation')
};

async function initDatabase() {
    // Migration logic to firestore happens via standalone script to preserve user changes!
    console.log('✅ Connected Database routing through Firestore Adapter');
}

module.exports = { db, initDatabase, admin };
