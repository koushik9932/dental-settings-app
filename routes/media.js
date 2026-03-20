const express = require('express');
const multer = require('multer');
const { db, admin } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.get('/', authMiddleware, async (req, res) => {
    try { res.json(await db.media.find({}).sort({ created_at: -1 })); } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    try {
        const bucket = admin.storage().bucket();
        const filename = Date.now() + '-' + Math.round(Math.random() * 1E9) + '-' + req.file.originalname.replace(/[^a-zA-Z0-9.]/g, '_');
        const file = bucket.file('uploads/' + filename);
        
        await file.save(req.file.buffer, {
            metadata: { contentType: req.file.mimetype }
        });
        
        const publicUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/uploads%2F${encodeURIComponent(filename)}?alt=media`;

        const doc = await db.media.insert({ 
            filename: filename, 
            original_name: req.file.originalname, 
            mime_type: req.file.mimetype, 
            size: req.file.size, 
            path: publicUrl, 
            created_at: new Date().toISOString() 
        });
        
        res.json({ id: doc._id, filename: filename, path: publicUrl, message: 'File uploaded' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const media = await db.media.findOne({ _id: req.params.id });
        if (media) { 
            const bucket = admin.storage().bucket();
            const file = bucket.file('uploads/' + media.filename);
            try { await file.delete(); } catch(err) { console.error('Failed to delete file from bucket', err); }
            await db.media.remove({ _id: req.params.id }); 
        }
        res.json({ message: 'Media deleted' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
