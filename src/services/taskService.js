/**
 * taskService.js
 * ----------------------------------------------------------------------------
 * Görevler üzerindeki TÜM iş mantığı bu dosyadadır.
 *
 * Bu katman HTTP bilmez: req/res nesneleriyle hiç uğraşmaz, sadece veri alır
 * ve veri döndürür. HTTP durum kodlarına karar vermek controller'ın işidir.
 * Bu ayrım sayesinde kod daha okunabilir ve test edilebilir olur.
 *
 * Kapsadığı gereksinimler:
 *   ZORUNLU      : ekleme, listeleme, detay, güncelleme, silme
 *   İSTEĞE BAĞLI : duruma/önceliğe göre filtreleme, arama, kullanıcı bazlı
 *                  listeleme, sayfalama, sıralama
 * ----------------------------------------------------------------------------
 */

const crypto = require('crypto');
const { readTasks, writeTasks } = require('../data/store');
const { DEFAULT_STATUS, SORTABLE_FIELDS } = require('../constants/enums');

/* ===========================================================================
 * YARDIMCI FONKSİYONLAR
 * ======================================================================== */

/**
 * Görev listesini verilen alana göre A->Z / eskiden yeniye sıralar.
 * İzin verilmeyen bir alan gönderilirse varsayılan olarak createdAt kullanılır.
 */
function sortTasks(list, sortField) {
  const field = SORTABLE_FIELDS.includes(sortField) ? sortField : 'createdAt';

  // Orijinal diziyi bozmamak için kopya üzerinde sıralama yapılır
  return [...list].sort((a, b) => {
    if (a[field] < b[field]) return -1;
    if (a[field] > b[field]) return 1;
    return 0;
  });
}

/* ===========================================================================
 * LİSTELEME (ZORUNLU) + FİLTRELEME / SIRALAMA / SAYFALAMA (İSTEĞE BAĞLI)
 * ======================================================================== */

/**
 * Tüm görevleri döndürür. Query parametreleri verilirse sırasıyla
 * FİLTRELER -> SIRALAR -> SAYFALAR.
 *
 * Desteklenen parametreler:
 *   ?status=completed     duruma göre filtreleme
 *   ?priority=high        önceliğe göre filtreleme
 *   ?assignee=musa        atanan kişiye göre filtreleme
 *   ?sort=createdAt       sıralama
 *   ?page=1&limit=10      sayfalama
 *
 * @param   {object} query - req.query nesnesi
 * @returns {{tasks: Array, total: number, pagination: object|null}}
 */
function getAll(query = {}) {
  let tasks = readTasks();

  const { status, priority, assignee, sort, page, limit } = query;

  /* --- 1) FİLTRELEME --------------------------------------------------- */
  if (status) {
    const value = String(status).toLowerCase();
    tasks = tasks.filter((task) => task.status === value);
  }

  if (priority) {
    const value = String(priority).toLowerCase();
    tasks = tasks.filter((task) => task.priority === value);
  }

  if (assignee) {
    const value = String(assignee).toLowerCase();
    tasks = tasks.filter((task) => task.assignee.toLowerCase() === value);
  }

  /* --- 2) SIRALAMA ----------------------------------------------------- */
  if (sort) {
    tasks = sortTasks(tasks, String(sort));
  }

  // Filtreleme sonrası toplam kayıt sayısı (sayfalamadan ÖNCE hesaplanır)
  const total = tasks.length;

  /* --- 3) SAYFALAMA ---------------------------------------------------- */
  let pagination = null;

  if (page || limit) {
    // Geçersiz/negatif değerlere karşı güvenli dönüşüm
    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const perPage = Math.max(parseInt(limit, 10) || 10, 1);

    const startIndex = (currentPage - 1) * perPage;
    tasks = tasks.slice(startIndex, startIndex + perPage);

    pagination = {
      page: currentPage,
      limit: perPage,
      total: total,
      totalPages: Math.ceil(total / perPage)
    };
  }

  return { tasks, total, pagination };
}

/* ===========================================================================
 * DETAY (ZORUNLU)
 * ======================================================================== */

/**
 * Id'ye göre tek bir görev döndürür.
 * @returns {object|null} bulunamazsa null
 */
function getById(id) {
  const tasks = readTasks();
  return tasks.find((task) => task.id === id) || null;
}

/* ===========================================================================
 * EKLEME (ZORUNLU)
 * ======================================================================== */

/**
 * Yeni bir görev oluşturur ve JSON dosyasına kaydeder.
 * Id üretimi için Node.js'in yerleşik crypto.randomUUID() fonksiyonu kullanılır
 * (ek bir kütüphane gerekmez).
 *
 * @param   {object} payload - istek gövdesinden gelen veriler
 * @returns {object} oluşturulan görev
 */
function create(payload) {
  const tasks = readTasks();
  const now = new Date().toISOString();

  const newTask = {
    id: crypto.randomUUID(),
    title: String(payload.title).trim(),
    description: String(payload.description).trim(),
    // status zorunlu alan değildir; gönderilmezse "pending" atanır
    status: payload.status
      ? String(payload.status).toLowerCase()
      : DEFAULT_STATUS,
    priority: String(payload.priority).toLowerCase(),
    assignee: String(payload.assignee).trim(),
    createdAt: now,
    updatedAt: now
  };

  tasks.push(newTask);
  writeTasks(tasks);

  return newTask;
}

/* ===========================================================================
 * GÜNCELLEME (ZORUNLU)
 * ======================================================================== */

/**
 * Mevcut bir görevi günceller.
 * id ve createdAt değerleri korunur, updatedAt yenilenir.
 *
 * @returns {object|null} görev bulunamazsa null
 */
function update(id, payload) {
  const tasks = readTasks();
  const index = tasks.findIndex((task) => task.id === id);

  // Görev bulunamadı
  if (index === -1) {
    return null;
  }

  const current = tasks[index];

  const updatedTask = {
    ...current,
    title:
      payload.title !== undefined ? String(payload.title).trim() : current.title,
    description:
      payload.description !== undefined
        ? String(payload.description).trim()
        : current.description,
    status:
      payload.status !== undefined
        ? String(payload.status).toLowerCase()
        : current.status,
    priority:
      payload.priority !== undefined
        ? String(payload.priority).toLowerCase()
        : current.priority,
    assignee:
      payload.assignee !== undefined
        ? String(payload.assignee).trim()
        : current.assignee,
    // Bu iki alan dışarıdan değiştirilemez
    id: current.id,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString()
  };

  tasks[index] = updatedTask;
  writeTasks(tasks);

  return updatedTask;
}

/* ===========================================================================
 * SİLME (ZORUNLU)
 * ======================================================================== */

/**
 * Id'ye göre görevi siler.
 * @returns {object|null} silinen görev, bulunamazsa null
 */
function remove(id) {
  const tasks = readTasks();
  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    return null;
  }

  // splice: diziden çıkarır ve çıkarılan elemanı döndürür
  const [deletedTask] = tasks.splice(index, 1);
  writeTasks(tasks);

  return deletedTask;
}

/* ===========================================================================
 * ARAMA (İSTEĞE BAĞLI)
 * ======================================================================== */

/**
 * Anahtar kelimeyi görev başlığı ve açıklaması içinde arar.
 * Büyük/küçük harf duyarsızdır.
 *
 * @param   {string} keyword
 * @returns {Array} eşleşen görevler
 */
function search(keyword) {
  const tasks = readTasks();
  const query = String(keyword).toLowerCase().trim();

  if (!query) {
    return [];
  }

  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query)
  );
}

/* ===========================================================================
 * KULLANICI BAZLI LİSTELEME (İSTEĞE BAĞLI)
 * ======================================================================== */

/**
 * Belirli bir kişiye atanmış görevleri döndürür.
 * @param   {string} assignee
 * @returns {Array}
 */
function getByAssignee(assignee) {
  const tasks = readTasks();
  const value = String(assignee).toLowerCase().trim();

  return tasks.filter((task) => task.assignee.toLowerCase() === value);
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
  search,
  getByAssignee
};
