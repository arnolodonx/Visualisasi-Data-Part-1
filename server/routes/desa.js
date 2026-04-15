// =============================================
// ROUTE: /api/desa — Data Desa Wisata
// =============================================
const express = require('express');
const router = express.Router();
const db = require('../data/db.json');

// GET /api/desa - Semua desa (dengan filter & sort)
router.get('/', (req, res) => {
    let { kabupaten, kategori, status, sort, order, limit } = req.query;
    let result = [...db.desa];

    // Filter
    if (kabupaten) result = result.filter(d => d.kabupaten.toLowerCase() === kabupaten.toLowerCase());
    if (kategori)  result = result.filter(d => d.kategori.toLowerCase().includes(kategori.toLowerCase()));
    if (status)    result = result.filter(d => d.status === status);

    // Sort
    if (sort) {
        const dir = order === 'asc' ? 1 : -1;
        result.sort((a, b) => {
            if (typeof a[sort] === 'string') return a[sort].localeCompare(b[sort]) * dir;
            return (a[sort] - b[sort]) * dir;
        });
    }

    // Limit
    if (limit) result = result.slice(0, parseInt(limit));

    res.json({
        success: true,
        total: result.length,
        data: result,
    });
});

// GET /api/desa/:id - Detail satu desa
router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const desa = db.desa.find(d => d.id === id);

    if (!desa) {
        return res.status(404).json({ success: false, message: `Desa dengan ID ${id} tidak ditemukan.` });
    }

    res.json({ success: true, data: desa });
});

// GET /api/desa/:id/potensi - Hanya data radar potensi
router.get('/:id/potensi', (req, res) => {
    const id = parseInt(req.params.id);
    const desa = db.desa.find(d => d.id === id);

    if (!desa) {
        return res.status(404).json({ success: false, message: 'Desa tidak ditemukan.' });
    }

    res.json({
        success: true,
        data: {
            id: desa.id,
            nama: desa.nama,
            dimensi: ['Alam', 'Budaya', 'Kuliner', 'Akomodasi', 'Aksesibilitas'],
            skor: desa.potensi,
            rata_rata: Math.round(desa.potensi.reduce((a, b) => a + b, 0) / desa.potensi.length),
        }
    });
});

module.exports = router;
