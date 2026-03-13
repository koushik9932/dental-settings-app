const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

const uploadDir = process.env.RENDER_DATA_DIR ? path.join(process.env.RENDER_DATA_DIR, 'uploads') : path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => { cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname)); }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.get('/', authMiddleware, async (req, res) => {
    try { res.json(await db.media.find({}).sort({ created_at: -1 })); } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    try {
        const doc = await db.media.insert({ filename: req.file.filename, original_name: req.file.originalname, mime_type: req.file.mimetype, size: req.file.size, path: '/uploads/' + req.file.filename, created_at: new Date().toISOString() });
        res.json({ id: doc._id, filename: req.file.filename, path: '/uploads/' + req.file.filename, message: 'File uploaded' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const media = await db.media.findOne({ _id: req.params.id });
        if (media) { const fp = path.join(uploadDir, media.filename); if (fs.existsSync(fp)) fs.unlinkSync(fp); await db.media.remove({ _id: req.params.id }); }
        res.json({ message: 'Media deleted' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
