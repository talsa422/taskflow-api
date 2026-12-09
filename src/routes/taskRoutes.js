/**
 * taskRoutes.js
 * ----------------------------------------------------------------------------
 * Görev (task) uçlarının tanımlandığı router dosyası.
 *
 * app.js içinde "app.use('/tasks', taskRoutes)" şeklinde bağlandığı için
 * buradaki yollar '/tasks' ön ekinin DEVAMIDIR.
 *   router.get('/')      ->  GET /tasks
 *   router.get('/:id')   ->  GET /tasks/:id
 *
 * !!! ÖNEMLİ — ROUTE SIRALAMASI !!!
 * Express, route'ları yukarıdan aşağıya sırayla dener ve İLK eşleşeni çalıştırır.
 * Bu yüzden sabit yollar ('/search', '/assignee/:assignee') mutlaka parametreli
 * '/:id' yolundan ÖNCE tanımlanmalıdır. Aksi halde Express "/tasks/search"
 * isteğinde "search" kelimesini bir id sanar ve 404 döner.
 * ----------------------------------------------------------------------------
 */

const express = require('express');
const taskController = require('../controllers/taskController');
const validateTask = require('../middlewares/validateTask');

const router = express.Router();

/* ===========================================================================
 * 1) SABİT YOLLAR  --  '/:id' ten ÖNCE tanımlanmak ZORUNDADIR
 * ======================================================================== */

// İSTEĞE BAĞLI: Görev arama   -> GET /tasks/search?keyword=backend
router.get('/search', taskController.searchTasks);

// İSTEĞE BAĞLI: Kullanıcı bazlı listeleme -> GET /tasks/assignee/musa
router.get('/assignee/:assignee', taskController.listByAssignee);

/* ===========================================================================
 * 2) KOLEKSİYON YOLLARI
 * ======================================================================== */

// ZORUNLU: Görev listeleme -> GET /tasks
// (İSTEĞE BAĞLI filtreleme/sıralama/sayfalama parametreleri de burada işlenir)
router.get('/', taskController.listTasks);

// ZORUNLU: Görev ekleme -> POST /tasks
// validateTask middleware'i controller'dan önce çalışır
router.post('/', validateTask, taskController.createTask);

/* ===========================================================================
 * 3) PARAMETRELİ YOLLAR  --  en sonda tanımlanır
 * ======================================================================== */

// ZORUNLU: Görev detayı -> GET /tasks/:id
router.get('/:id', taskController.getTask);

// ZORUNLU: Görev güncelleme -> PUT /tasks/:id
router.put('/:id', validateTask, taskController.updateTask);

// ZORUNLU: Görev silme -> DELETE /tasks/:id
router.delete('/:id', taskController.deleteTask);

module.exports = router;
