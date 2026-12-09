/**
 * validateTask.js  --  İSTEĞE BAĞLI MIDDLEWARE (Yönerge: İsteğe Bağlı 02)
 * ----------------------------------------------------------------------------
 * Proje yönergesi:
 *   "Aşağıdaki alanların doğrulaması yapılmalıdır: title, description,
 *    priority, assignee. Geçersiz veya eksik veri gönderildiğinde API,
 *    açıklayıcı bir hata mesajıyla birlikte uygun HTTP durum kodunu
 *    (400 Bad Request) döndürmelidir."
 *
 * Bu middleware POST /tasks ve PUT /tasks/:id uçlarından ÖNCE çalışır.
 * Doğrulama hatasız geçerse next() ile controller'a devredilir.
 *
 * Not: Harici bir doğrulama kütüphanesi (joi, express-validator vb.)
 * kullanılmamıştır; yönerge "validation middleware yazılması" istemektedir.
 * ----------------------------------------------------------------------------
 */

const { TASK_STATUS, TASK_PRIORITY } = require('../constants/enums');

/**
 * Değerin boş olmayan bir metin olup olmadığını kontrol eder.
 */
function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Görev verisini doğrulayan middleware.
 */
function validateTask(req, res, next) {
  // Toplanan tüm hatalar tek seferde kullanıcıya döndürülür
  const errors = [];

  const body = req.body || {};
  const { title, description, priority, assignee, status } = body;

  /* --- title ----------------------------------------------------------- */
  if (!isNonEmptyString(title)) {
    errors.push("'title' alanı zorunludur ve boş bırakılamaz.");
  } else if (title.trim().length < 3) {
    errors.push("'title' en az 3 karakter olmalıdır.");
  } else if (title.trim().length > 100) {
    errors.push("'title' en fazla 100 karakter olabilir.");
  }

  /* --- description ----------------------------------------------------- */
  if (!isNonEmptyString(description)) {
    errors.push("'description' alanı zorunludur ve boş bırakılamaz.");
  } else if (description.trim().length < 5) {
    errors.push("'description' en az 5 karakter olmalıdır.");
  } else if (description.trim().length > 500) {
    errors.push("'description' en fazla 500 karakter olabilir.");
  }

  /* --- priority -------------------------------------------------------- */
  if (!isNonEmptyString(priority)) {
    errors.push("'priority' alanı zorunludur ve boş bırakılamaz.");
  } else if (!TASK_PRIORITY.includes(priority.toLowerCase())) {
    errors.push(
      `'priority' şu değerlerden biri olmalıdır: ${TASK_PRIORITY.join(', ')}`
    );
  }

  /* --- assignee -------------------------------------------------------- */
  if (!isNonEmptyString(assignee)) {
    errors.push("'assignee' alanı zorunludur ve boş bırakılamaz.");
  } else if (assignee.trim().length < 2) {
    errors.push("'assignee' en az 2 karakter olmalıdır.");
  }

  /* --- status (zorunlu değil, ama gönderilirse geçerli olmalı) --------- */
  if (status !== undefined) {
    if (!isNonEmptyString(status) || !TASK_STATUS.includes(status.toLowerCase())) {
      errors.push(
        `'status' şu değerlerden biri olmalıdır: ${TASK_STATUS.join(', ')}`
      );
    }
  }

  /* --- Sonuç ----------------------------------------------------------- */
  if (errors.length > 0) {
    // 400 Bad Request + açıklayıcı hata listesi
    return res.status(400).json({
      success: false,
      message: 'Gönderilen veri geçersiz. Lütfen hataları düzeltip tekrar deneyin.',
      errors: errors
    });
  }

  // Veri geçerli -> controller'a devam et
  next();
}

module.exports = validateTask;
