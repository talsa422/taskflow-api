/**
 * server.js
 * ----------------------------------------------------------------------------
 * Uygulamanın GİRİŞ NOKTASI.
 *
 * Tek görevi, "src/app.js" içinde yapılandırılmış Express uygulamasını
 * belirlenen port üzerinden dinlemeye almaktır.
 *
 * Çalıştırmak için:
 *   npm start      (normal çalıştırma)
 *   npm run dev    (nodemon ile otomatik yeniden başlatma)
 * ----------------------------------------------------------------------------
 */

const app = require('./src/app');

// Port bir ortam değişkeninden okunur; tanımlı değilse 3000 kullanılır
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('  TASKFLOW API');
  console.log('  Görev ve Proje Yönetim Sistemi');
  console.log('='.repeat(60));
  console.log(`  Sunucu çalışıyor  : http://localhost:${PORT}`);
  console.log(`  Görev uçları      : http://localhost:${PORT}/tasks`);
  console.log(`  Rapor uçları      : http://localhost:${PORT}/reports/summary`);
  console.log('='.repeat(60));
  console.log('  İstek kayıtları aşağıda ve logs/requests.log dosyasındadır.');
  console.log('');
});
