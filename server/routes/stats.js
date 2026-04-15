// =============================================
// ROUTE: /api/stats — Statistik & Kalkulasi
// =============================================
const express = require('express');
const router = express.Router();
const db = require('../data/db.json');

// Helper: hitung KPI
function getKPI(data) {
    const total      = data.length;
    const kunjungan  = data.reduce((s, d) => s + d.kunjungan, 0);
    const pendapatan = data.reduce((s, d) => s + d.pendapatan, 0);
    const avgRating  = (data.reduce((s, d) => s + d.rating, 0) / total).toFixed(2);
    const avgPotensi = Math.round(
        data.reduce((s, d) => s + d.potensi.reduce((a, b) => a + b, 0) / d.potensi.length, 0) / total
    );
    return { total, kunjungan, pendapatan, avgRating: parseFloat(avgRating), avgPotensi };
}

// GET /api/stats — Ringkasan KPI utama
router.get('/', (req, res) => {
    const data = db.desa;
    const kpi  = getKPI(data);

    // Distribusi kabupaten
    const byKabupaten = {};
    data.forEach(d => {
        byKabupaten[d.kabupaten] = (byKabupaten[d.kabupaten] || 0) + 1;
    });

    // Distribusi status
    const byStatus = { active: 0, develop: 0, new: 0 };
    data.forEach(d => byStatus[d.status]++);

    res.json({
        success: true,
        data: {
            kpi,
            byKabupaten,
            byStatus,
            topDesa: [...data].sort((a, b) => b.kunjungan - a.kunjungan).slice(0, 5)
                .map(d => ({ id: d.id, nama: d.nama, kunjungan: d.kunjungan, rating: d.rating })),
        },
    });
});

// GET /api/stats/kategori — Distribusi kategori wisata
router.get('/kategori', (req, res) => {
    const byKategori = {};
    db.desa.forEach(d => {
        byKategori[d.kategori] = (byKategori[d.kategori] || 0) + 1;
    });

    const labels = Object.keys(byKategori);
    const values = Object.values(byKategori);
    const total  = values.reduce((a, b) => a + b, 0);

    res.json({
        success: true,
        data: {
            labels,
            values,
            total,
            persentase: values.map(v => parseFloat(((v / total) * 100).toFixed(1))),
        }
    });
});

// GET /api/stats/tren — Data tren kunjungan
router.get('/tren', (req, res) => {
    const { view } = req.query; // 'yearly' | 'monthly'
    const data = view === 'monthly' ? db.tren_bulanan_2024 : db.tren_tahunan;

    res.json({ success: true, view: view || 'yearly', data });
});

// GET /api/stats/ranking — Ranking desa berdasarkan skor potensi
router.get('/ranking', (req, res) => {
    const { limit = 6 } = req.query;

    const ranked = db.desa
        .map(d => ({
            id: d.id,
            nama: d.nama,
            thumbnail: d.thumbnail,
            kabupaten: d.kabupaten,
            kategori: d.kategori,
            kunjungan: d.kunjungan,
            rating: d.rating,
            pendapatan: d.pendapatan,
            skor: Math.round(d.potensi.reduce((a, b) => a + b, 0) / d.potensi.length),
        }))
        .sort((a, b) => b.skor - a.skor)
        .slice(0, parseInt(limit));

    res.json({ success: true, data: ranked });
});

// GET /api/stats/bubble — Data untuk bubble chart
router.get('/bubble', (req, res) => {
    const { limit = 12 } = req.query;
    const data = db.desa.slice(0, parseInt(limit)).map(d => ({
        id: d.id,
        nama: d.nama,
        x: parseFloat((d.kunjungan / 1000).toFixed(2)),
        y: d.pendapatan,
        r: parseFloat((d.rating * 3).toFixed(1)),
        rating: d.rating,
        kategori: d.kategori,
    }));

    res.json({ success: true, data });
});

module.exports = router;
