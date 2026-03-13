const express = require('express');
const { db } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
    try { res.json(await db.posts.find({}).sort({ created_at: -1 })); } catch (e) { res.status(500).json({ error: e.message }); }
});
router.get('/:id', async (req, res) => {
    try { const p = await db.posts.findOne({ _id: req.params.id }); if (!p) return res.status(404).json({ error: 'Not found' }); res.json(p); } catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { title, slug, content, excerpt, category, tags, meta_title, meta_description, featured_image, status } = req.body;
        const doc = await db.posts.insert({ title, slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), content: content || '', excerpt: excerpt || '', category: category || '', tags: tags || '', meta_title: meta_title || title, meta_description: meta_description || '', featured_image: featured_image || '', status: status || 'draft', created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
        res.json({ id: doc._id, message: 'Post created' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { title, slug, content, excerpt, category, tags, meta_title, meta_description, featured_image, status } = req.body;
        await db.posts.update({ _id: req.params.id }, { $set: { title, slug, content, excerpt, category, tags, meta_title, meta_description, featured_image, status, updated_at: new Date().toISOString() } });
        res.json({ message: 'Post updated' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/:id', authMiddleware, async (req, res) => {
    try { await db.posts.remove({ _id: req.params.id }); res.json({ message: 'Post deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
