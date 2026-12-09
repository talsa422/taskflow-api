/**
 * notFound.js
 * ----------------------------------------------------------------------------
 * Tanımlı hiçbir route ile eşleşmeyen isteklerde çalışır.
 *
 * Express'te middleware'ler sırayla denenir; bu dosya app.js içinde tüm
 * route'lardan SONRA bağlandığı için buraya düşen istek "yok" demektir.
 * ----------------------------------------------------------------------------
 */

function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `'${req.method} ${req.originalUrl}' adresi bulunamadı.`,
    hint: 'Kullanılabilir uçları görmek için GET / adresini ziyaret edebilirsiniz.'
  });
}

module.exports = notFound;
