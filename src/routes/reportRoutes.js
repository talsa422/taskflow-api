/**
 * reportRoutes.js  --  İSTEĞE BAĞLI (Yönerge: İsteğe Bağlı 03)
 * ----------------------------------------------------------------------------
 * app.js içinde "app.use('/reports', reportRoutes)" şeklinde bağlanır.
 * Buradaki yollar '/reports' ön ekinin devamıdır.
 * ----------------------------------------------------------------------------
 */

const express = require('express');
const reportController = require('../controllers/reportController');

const router = express.Router();

// GET /reports/completed -> Tamamlanan görev sayısı
router.get('/completed', reportController.completedReport);

// GET /reports/pending -> Bekleyen görev sayısı
router.get('/pending', reportController.pendingReport);

// GET /reports/summary -> Genel sistem özeti
router.get('/summary', reportController.summaryReport);

module.exports = router;
