/**
 * reportController.js  --  İSTEĞE BAĞLI (Yönerge: İsteğe Bağlı 03)
 * ----------------------------------------------------------------------------
 * Raporlama uçlarının HTTP katmanı.
 * ----------------------------------------------------------------------------
 */

const reportService = require('../services/reportService');

/* ===========================================================================
 * GET /reports/completed  -> Tamamlanan Görev Sayısı
 * ======================================================================== */
function completedReport(req, res) {
  const { count, tasks } = reportService.countByStatus('completed');

  res.status(200).json({
    success: true,
    message: 'Tamamlanan görev raporu.',
    status: 'completed',
    count: count,
    data: tasks
  });
}

/* ===========================================================================
 * GET /reports/pending  -> Bekleyen Görev Sayısı
 * ======================================================================== */
function pendingReport(req, res) {
  const { count, tasks } = reportService.countByStatus('pending');

  res.status(200).json({
    success: true,
    message: 'Bekleyen görev raporu.',
    status: 'pending',
    count: count,
    data: tasks
  });
}

/* ===========================================================================
 * GET /reports/summary  -> Genel Sistem Özeti
 * ======================================================================== */
function summaryReport(req, res) {
  const summary = reportService.getSummary();

  res.status(200).json({
    success: true,
    message: 'Genel sistem özeti.',
    data: summary
  });
}

module.exports = {
  completedReport,
  pendingReport,
  summaryReport
};
