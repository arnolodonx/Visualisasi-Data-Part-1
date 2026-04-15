// =============================================
// SERVER UTAMA — Dashboard Desa Wisata API
// =============================================
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const desaRoutes  = require('./routes/desa');
const statsRoutes = require('./routes/stats');

const app  = express();
const PORT = process.env.PORT || 3000;

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (HTML, CSS, JS frontend)
app.use(express.static(path.join(__dirname, '..')));

// Request logger (development)
if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
        const now = new Date().toLocaleTimeString('id-ID');
        console.log(`[${now}] ${req.method} ${req.url}`);
        next();
    });
}

// ===== API ROUTES =====
app.use('/api/desa',  desaRoutes);
app.use('/api/stats', statsRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: '🌿 Dashboard Desa Wisata API berjalan dengan baik!',
        timestamp: new Date().toISOString(),
        endpoints: [
            'GET /api/desa',
            'GET /api/desa/:id',
            'GET /api/desa/:id/potensi',
            'GET /api/stats',
            'GET /api/stats/kategori',
            'GET /api/stats/tren?view=yearly|monthly',
            'GET /api/stats/ranking?limit=N',
            'GET /api/stats/bubble?limit=N',
        ]
    });
});

// Fallback: kirim index.html untuk semua route non-API
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// 404 handler API
app.use('/api/*', (req, res) => {
    res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan.' });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err.message);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: err.message });
});

// ===== START SERVER =====
app.listen(PORT, () => {
    console.log('\n' + '='.repeat(55));
    console.log('  🌿  Dashboard Desa Wisata — Backend API');
    console.log('='.repeat(55));
    console.log(`  ✅  Server berjalan di: http://localhost:${PORT}`);
    console.log(`  📊  Dashboard  : http://localhost:${PORT}`);
    console.log(`  🔌  API Health : http://localhost:${PORT}/api/health`);
    console.log(`  📁  Data Desa  : http://localhost:${PORT}/api/desa`);
    console.log(`  📈  Statistik  : http://localhost:${PORT}/api/stats`);
    console.log('='.repeat(55) + '\n');
});

module.exports = app;
