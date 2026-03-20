const express = require('express');
const path = require('path');
const cors = require('cors');
const { initDatabase } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Initialize database
initDatabase();

// Serve uploaded media
const uploadDir = process.env.RENDER_DATA_DIR ? path.join(process.env.RENDER_DATA_DIR, 'uploads') : path.join(__dirname, 'uploads');
const fs = require('fs');
if (!fs.existsSync(uploadDir)) { fs.mkdirSync(uploadDir, { recursive: true }); }

// Primary: Serve from persistent disk (if configured)
app.use('/uploads', express.static(uploadDir));
// Secondary: Fallback to local repository uploads (for default images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/pages', require('./routes/pages'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/services', require('./routes/services'));
app.use('/api/packages', require('./routes/packages'));
app.use('/api/testimonials', require('./routes/testimonials'));
app.use('/api/media', require('./routes/media'));
app.use('/api/forms', require('./routes/forms'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/settings', require('./routes/settings'));

// Serve admin dashboard
app.use('/admin', express.static(path.join(__dirname, 'admin')));

// Serve public site (from the same root directory where HTML files live)
app.use(express.static(__dirname, {
    extensions: ['html'],
    index: 'index.html'
}));

if (process.env.NETLIFY) {
    // Netlify requires the app to be exported, not listened to
    module.exports = app;
} else {
    app.listen(PORT, () => {
        console.log(`\n🦷 Emergency Dental Care USA - CMS Server`);
        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log(`🌐 Public Site:  http://localhost:${PORT}`);
        console.log(`🔧 Admin Panel:  http://localhost:${PORT}/admin/login.html`);
        console.log(`📡 API Base:     http://localhost:${PORT}/api`);
        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
    });
}
module.exports = app;
