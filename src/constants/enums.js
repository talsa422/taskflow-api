/**
 * enums.js
 * ----------------------------------------------------------------------------
 * Görev (task) nesnesinin "status" ve "priority" alanlarının alabileceği
 * geçerli değerler burada tek bir yerden yönetilir.
 *
 * Böylece hem validation middleware'i hem de raporlama servisi aynı kaynağa
 * bakar; ileride yeni bir durum eklenmesi gerekirse sadece bu dosya değişir.
 * ----------------------------------------------------------------------------
 */

// Görev durumları: beklemede -> devam ediyor -> tamamlandı
const TASK_STATUS = ['pending', 'in-progress', 'completed'];

// Görev öncelik seviyeleri
const TASK_PRIORITY = ['low', 'medium', 'high'];

// Yeni görev oluşturulurken "status" gönderilmezse kullanılacak varsayılan değer
const DEFAULT_STATUS = 'pending';

// Sıralama (sort) için izin verilen alanlar
const SORTABLE_FIELDS = ['createdAt', 'updatedAt', 'title', 'status', 'priority'];

module.exports = {
  TASK_STATUS,
  TASK_PRIORITY,
  DEFAULT_STATUS,
  SORTABLE_FIELDS
};
