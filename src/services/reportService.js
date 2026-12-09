/**
 * reportService.js  --  İSTEĞE BAĞLI (Yönerge: İsteğe Bağlı 03)
 * ----------------------------------------------------------------------------
 * Görevler üzerinde toplama, sayma ve özetleme mantığını içerir.
 *
 * Yönergede belirtildiği gibi raporlama, CRUD'un üzerine eklenen ek bir
 * katmandır. Veriye yine "store.js" üzerinden erişilir; burada yalnızca
 * istatistiksel hesaplama yapılır.
 * ----------------------------------------------------------------------------
 */

const { readTasks } = require('../data/store');
const { TASK_STATUS, TASK_PRIORITY } = require('../constants/enums');

/**
 * Belirli bir duruma sahip görevleri ve sayısını döndürür.
 *
 * @param   {string} status - 'pending' | 'in-progress' | 'completed'
 * @returns {{count: number, tasks: Array}}
 */
function countByStatus(status) {
  const tasks = readTasks().filter((task) => task.status === status);

  return {
    count: tasks.length,
    tasks: tasks
  };
}

/**
 * Genel sistem özetini hesaplar.
 *
 * Döndürülen bilgiler:
 *   - toplam görev sayısı
 *   - duruma göre dağılım
 *   - önceliğe göre dağılım
 *   - çalışana göre dağılım
 *   - tamamlanma oranı (%)
 *
 * @returns {object} özet raporu
 */
function getSummary() {
  const tasks = readTasks();
  const totalTasks = tasks.length;

  // Tüm durumları 0 ile başlat (hiç kaydı olmayan durum da raporda görünsün)
  const byStatus = {};
  TASK_STATUS.forEach((status) => {
    byStatus[status] = 0;
  });

  // Tüm öncelikleri 0 ile başlat
  const byPriority = {};
  TASK_PRIORITY.forEach((priority) => {
    byPriority[priority] = 0;
  });

  // Çalışan listesi önceden bilinmediği için dinamik olarak doldurulur
  const byAssignee = {};

  // Tek bir döngüde tüm sayımlar yapılır
  tasks.forEach((task) => {
    if (byStatus[task.status] !== undefined) {
      byStatus[task.status] += 1;
    }

    if (byPriority[task.priority] !== undefined) {
      byPriority[task.priority] += 1;
    }

    byAssignee[task.assignee] = (byAssignee[task.assignee] || 0) + 1;
  });

  // Tamamlanma oranı (sıfıra bölme hatasına karşı kontrol)
  const completionRate =
    totalTasks === 0 ? 0 : Math.round((byStatus.completed / totalTasks) * 100);

  return {
    totalTasks: totalTasks,
    byStatus: byStatus,
    byPriority: byPriority,
    byAssignee: byAssignee,
    completionRate: `%${completionRate}`,
    generatedAt: new Date().toISOString()
  };
}

module.exports = {
  countByStatus,
  getSummary
};
