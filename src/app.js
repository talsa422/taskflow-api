/**
 * app.js
 * ----------------------------------------------------------------------------
 * Express uygulamasının yapılandırıldığı merkez dosya.
 *
 * Burada sunucu BAŞLATILMAZ; sadece uygulama kurulur ve dışa aktarılır.
 * Sunucuyu ayağa kaldırma işi "server.js" dosyasına aittir. Bu ayrım,
 * uygulamanın farklı ortamlarda yeniden kullanılabilmesini sağlar.
 *
 * MIDDLEWARE ZİNCİRİ (çalışma sırası yukarıdan aşağıdır):
 *   1. express.json()  -> gelen JSON gövdesini req.body'ye çevirir
 *   2. logger          -> ZORUNLU: her isteği kayıt altına alır
 *   3. route'lar       -> /tasks ve /reports
 *   4. notFound        -> eşleşmeyen adresler
 *   5. errorHandler    -> beklenmedik hatalar
 * ----------------------------------------------------------------------------
 */

const express = require('express');

// Middleware'ler
const logger = require('./middlewares/logger');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

// Route'lar
const taskRoutes = require('./routes/taskRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

/* ===========================================================================
 * 1) GENEL MIDDLEWARE'LER
 * ======================================================================== */

// Gelen isteklerin JSON gövdesini otomatik olarak req.body'ye dönüştürür
app.use(express.json());

// ZORUNLU LOGGER: route'lardan ÖNCE bağlanır ki TÜM istekler kaydedilsin
app.use(logger);

/* ===========================================================================
 * 2) KARŞILAMA UCU  --  API'nin çalıştığını doğrulamak için
 * ======================================================================== */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TASKFLOW API çalışıyor.',
    version: '1.0.0',
    endpoints: {
      zorunlu: {
        'POST   /tasks': 'Görev ekleme',
        'GET    /tasks': 'Görev listeleme',
        'GET    /tasks/:id': 'Görev detayı',
        'PUT    /tasks/:id': 'Görev güncelleme',
        'DELETE /tasks/:id': 'Görev silme'
      },
      istegeBagli: {
        'GET /tasks?status=completed': 'Duruma göre filtreleme',
        'GET /tasks?priority=high': 'Önceliğe göre filtreleme',
        'GET /tasks/search?keyword=backend': 'Görev arama',
        'GET /tasks/assignee/musa': 'Kullanıcı bazlı listeleme',
        'GET /tasks?page=1&limit=10': 'Sayfalama',
        'GET /tasks?sort=createdAt': 'Sıralama',
        'GET /reports/completed': 'Tamamlanan görev sayısı',
        'GET /reports/pending': 'Bekleyen görev sayısı',
        'GET /reports/summary': 'Genel sistem özeti'
      }
    }
  });
});

/* ===========================================================================
 * 3) ROUTE'LARIN BAĞLANMASI
 * ======================================================================== */

// Görev yönetim modülü (ZORUNLU)
app.use('/tasks', taskRoutes);

// Raporlama modülü (İSTEĞE BAĞLI)
app.use('/reports', reportRoutes);

/* ===========================================================================
 * 4) HATA MIDDLEWARE'LERİ  --  mutlaka en sonda bağlanır
 * ======================================================================== */

app.use(notFound);
app.use(errorHandler);

module.exports = app;
