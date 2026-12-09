/**
 * errorHandler.js
 * ----------------------------------------------------------------------------
 * Merkezi hata yakalama middleware'i.
 *
 * Express, DÖRT parametre alan (err, req, res, next) bir middleware'i otomatik
 * olarak "hata middleware'i" kabul eder. Bu yüzden 'next' kullanılmasa bile
 * imzadan çıkarılmamalıdır.
 *
 * app.js içinde en SON sırada bağlanır; zincirin herhangi bir yerinde oluşan
 * beklenmedik hatalar buraya düşer ve API'nin çökmek yerine düzgün bir JSON
 * yanıt döndürmesi sağlanır.
 * ----------------------------------------------------------------------------
 */

/* eslint-disable no-unused-vars */
function errorHandler(err, req, res, next) {
  // Hatayı sunucu konsoluna yaz (geliştirici için)
  console.error('[errorHandler]', err.message);

  // express.json() bozuk bir JSON gövdesi aldığında SyntaxError fırlatır
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message:
        'Gönderilen JSON formatı geçersiz. Lütfen istek gövdesini kontrol edin.'
    });
  }

  // Diğer tüm hatalar
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Sunucuda beklenmeyen bir hata oluştu.'
  });
}

module.exports = errorHandler;
