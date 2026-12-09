/**
 * taskController.js
 * ----------------------------------------------------------------------------
 * HTTP katmanı: gelen isteği okur, servis katmanını çağırır ve uygun HTTP
 * durum kodu ile yanıtı döndürür.
 *
 * İş mantığı burada DEĞİL, "services/taskService.js" içindedir. Controller
 * sadece "hangi durumda hangi status kodu dönülecek" sorusuna cevap verir.
 *
 * Kullanılan HTTP durum kodları:
 *   200 OK         -> başarılı listeleme / detay / güncelleme / silme
 *   201 Created    -> yeni kayıt oluşturuldu
 *   400 Bad Request-> geçersiz veri (validation middleware tarafından dönülür)
 *   404 Not Found  -> istenen görev bulunamadı
 * ----------------------------------------------------------------------------
 */

const taskService = require('../services/taskService');

/* ===========================================================================
 * GET /tasks            -> ZORUNLU: Görev Listeleme
 * GET /tasks?status=... -> İSTEĞE BAĞLI: filtreleme / sıralama / sayfalama
 * ======================================================================== */
function listTasks(req, res) {
  const { tasks, total, pagination } = taskService.getAll(req.query);

  res.status(200).json({
    success: true,
    message: 'Görevler başarıyla listelendi.',
    count: tasks.length, // bu sayfada dönen kayıt sayısı
    total: total, // filtre sonrası toplam kayıt sayısı
    // pagination yalnızca ?page veya ?limit gönderildiğinde eklenir
    ...(pagination ? { pagination } : {}),
    data: tasks
  });
}

/* ===========================================================================
 * GET /tasks/:id  -> ZORUNLU: Görev Detayı
 * ======================================================================== */
function getTask(req, res) {
  const task = taskService.getById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: `'${req.params.id}' id'li görev bulunamadı.`
    });
  }

  res.status(200).json({
    success: true,
    message: 'Görev detayı getirildi.',
    data: task
  });
}

/* ===========================================================================
 * POST /tasks  -> ZORUNLU: Görev Ekleme
 * (validateTask middleware'i bu fonksiyondan önce çalışır)
 * ======================================================================== */
function createTask(req, res) {
  const newTask = taskService.create(req.body);

  // 201 Created: yeni bir kaynak oluşturuldu
  res.status(201).json({
    success: true,
    message: 'Görev başarıyla oluşturuldu.',
    data: newTask
  });
}

/* ===========================================================================
 * PUT /tasks/:id  -> ZORUNLU: Görev Güncelleme
 * (validateTask middleware'i bu fonksiyondan önce çalışır)
 * ======================================================================== */
function updateTask(req, res) {
  const updatedTask = taskService.update(req.params.id, req.body);

  if (!updatedTask) {
    return res.status(404).json({
      success: false,
      message: `'${req.params.id}' id'li görev bulunamadı.`
    });
  }

  res.status(200).json({
    success: true,
    message: 'Görev başarıyla güncellendi.',
    data: updatedTask
  });
}

/* ===========================================================================
 * DELETE /tasks/:id  -> ZORUNLU: Görev Silme
 * ======================================================================== */
function deleteTask(req, res) {
  const deletedTask = taskService.remove(req.params.id);

  if (!deletedTask) {
    return res.status(404).json({
      success: false,
      message: `'${req.params.id}' id'li görev bulunamadı.`
    });
  }

  res.status(200).json({
    success: true,
    message: 'Görev başarıyla silindi.',
    data: deletedTask
  });
}

/* ===========================================================================
 * GET /tasks/search?keyword=backend  -> İSTEĞE BAĞLI: Görev Arama
 * ======================================================================== */
function searchTasks(req, res) {
  const { keyword } = req.query;

  // Arama yapılabilmesi için keyword parametresi zorunludur
  if (!keyword || !String(keyword).trim()) {
    return res.status(400).json({
      success: false,
      message:
        "Arama yapmak için 'keyword' parametresi gereklidir. Örnek: /tasks/search?keyword=backend"
    });
  }

  const results = taskService.search(keyword);

  res.status(200).json({
    success: true,
    message: `'${keyword}' için arama sonuçları.`,
    keyword: keyword,
    count: results.length,
    data: results
  });
}

/* ===========================================================================
 * GET /tasks/assignee/:assignee -> İSTEĞE BAĞLI: Kullanıcı Bazlı Listeleme
 * ======================================================================== */
function listByAssignee(req, res) {
  const { assignee } = req.params;
  const results = taskService.getByAssignee(assignee);

  res.status(200).json({
    success: true,
    message: `'${assignee}' kullanıcısına atanmış görevler listelendi.`,
    assignee: assignee,
    count: results.length,
    data: results
  });
}

module.exports = {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  searchTasks,
  listByAssignee
};
