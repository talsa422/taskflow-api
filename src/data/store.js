/**
 * store.js
 * ----------------------------------------------------------------------------
 * Verilerin kalıcı olarak saklandığı JSON dosyası ile ilgili tüm okuma/yazma
 * işlemleri bu dosyada toplanmıştır.
 *
 * Projede veritabanı kullanılmamaktadır; tüm görevler "src/data/tasks.json"
 * dosyasında bir JSON dizisi olarak tutulur. Sunucu yeniden başlatıldığında
 * veriler kaybolmaz.
 *
 * Node.js'in yerleşik "fs" modülü kullanıldığı için ek bir kütüphane gerekmez.
 * ----------------------------------------------------------------------------
 */

const fs = require('fs');
const path = require('path');

// Veri dosyasının tam yolu
const DATA_FILE = path.join(__dirname, 'tasks.json');

/**
 * JSON dosyasındaki tüm görevleri okur ve dizi olarak döndürür.
 * Dosya yoksa oluşturur, bozuksa boş dizi döndürür (sunucu çökmez).
 *
 * @returns {Array} görev listesi
 */
function readTasks() {
  try {
    // Dosya hiç yoksa boş bir dizi ile oluştur
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
      return [];
    }

    const raw = fs.readFileSync(DATA_FILE, 'utf-8');

    // Dosya boş ise boş dizi döndür
    if (!raw.trim()) {
      return [];
    }

    const parsed = JSON.parse(raw);

    // Beklenen format bir dizidir; değilse boş dizi döndür
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('[store] tasks.json okunamadı:', error.message);
    return [];
  }
}

/**
 * Verilen görev dizisini JSON dosyasına yazar (tüm dosyayı günceller).
 *
 * @param {Array} tasks - diske yazılacak görev listesi
 */
function writeTasks(tasks) {
  // null, 2 -> dosyanın insan tarafından okunabilir (girintili) olmasını sağlar
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
}

module.exports = {
  readTasks,
  writeTasks,
  DATA_FILE
};
