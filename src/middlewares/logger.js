/**
 * logger.js  --  ZORUNLU TEMEL MIDDLEWARE
 * ----------------------------------------------------------------------------
 * Proje yönergesi (Aşama 03):
 *   "Tüm API isteklerinin (method, endpoint, zaman damgası) konsola veya bir
 *    log dosyasına kayıt altına alınmasını sağlayan basit bir middleware
 *    yazılmalıdır."
 *
 * Bu middleware her isteği HEM konsola HEM de "logs/requests.log" dosyasına
 * yazar. Konsol çıktısı geliştirme sırasında anında görünür; dosya çıktısı ise
 * kalıcı bir kayıt bırakır.
 *
 * Express'te middleware, istek (req) ile yanıt (res) arasında çalışan bir
 * fonksiyondur. İşini bitirince zinciri devam ettirmek için next() çağrılır.
 * ----------------------------------------------------------------------------
 */

const fs = require('fs');
const path = require('path');

// Log klasörü ve dosyasının yolu (proje kökündeki "logs" klasörü)
const LOG_DIR = path.join(__dirname, '..', '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'requests.log');

/**
 * Her gelen isteği kayıt altına alan middleware fonksiyonu.
 *
 * @param {object}   req  - gelen istek nesnesi
 * @param {object}   res  - gönderilecek yanıt nesnesi
 * @param {function} next - zincirdeki bir sonraki middleware'e geçiş fonksiyonu
 */
function logger(req, res, next) {
  // 1) Zaman damgası (ISO 8601 formatında, örn: 2026-12-08T11:24:05.123Z)
  const timestamp = new Date().toISOString();

  // 2) HTTP metodu (GET, POST, PUT, DELETE...)
  const method = req.method;

  // 3) İstek yapılan endpoint (query string dahil)
  const endpoint = req.originalUrl;

  // Log satırını oluştur
  const logLine = `[${timestamp}] ${method} ${endpoint}`;

  // --- Konsola yaz ---
  console.log(logLine);

  // --- Log dosyasına ekle ---
  try {
    // logs klasörü yoksa oluştur
    if (!fs.existsSync(LOG_DIR)) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
    }
    // appendFileSync: dosyanın sonuna ekler, mevcut kayıtları silmez
    fs.appendFileSync(LOG_FILE, logLine + '\n', 'utf-8');
  } catch (error) {
    // Log yazılamasa bile API çalışmaya devam etmelidir
    console.error('[logger] Log dosyasına yazılamadı:', error.message);
  }

  // Zinciri devam ettir -> istek route'a ulaşır
  next();
}

module.exports = logger;
