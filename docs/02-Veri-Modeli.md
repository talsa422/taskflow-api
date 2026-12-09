# Veri Modeli Tasarımı

Bu doküman, TASKFLOW API'sinde kullanılan veri yapısını ve alan kurallarını tanımlar.

---

## 1. Varlık: Task (Görev)

Sistemdeki tek varlık **Task**'tır. Tüm görevler `src/data/tasks.json` dosyasında bir JSON dizisi olarak saklanır.

### Örnek Kayıt

```json
{
  "id": "a1f3c9d2-1111-4a7b-9c01-000000000001",
  "title": "Backend altyapısının kurulması",
  "description": "Node.js projesi oluşturulacak, Express.js kurulacak ve temel routing yapısı hazırlanacak.",
  "status": "completed",
  "priority": "high",
  "assignee": "musa",
  "createdAt": "2026-12-01T09:00:00.000Z",
  "updatedAt": "2026-12-03T16:30:00.000Z"
}
```

---

## 2. Alan Tanımları

| Alan | Tip | Zorunlu | Kim Belirler | Açıklama |
|---|---|---|---|---|
| `id` | string (UUID) | — | Sistem | Benzersiz görev kimliği. `crypto.randomUUID()` ile üretilir, değiştirilemez. |
| `title` | string | ✅ Evet | Kullanıcı | Görev başlığı. 3–100 karakter. |
| `description` | string | ✅ Evet | Kullanıcı | Görev açıklaması. 5–500 karakter. |
| `status` | string (enum) | ❌ Hayır | Kullanıcı | Görevin durumu. Gönderilmezse `"pending"` atanır. |
| `priority` | string (enum) | ✅ Evet | Kullanıcı | Görevin öncelik seviyesi. |
| `assignee` | string | ✅ Evet | Kullanıcı | Görevin atandığı çalışan. En az 2 karakter. |
| `createdAt` | string (ISO 8601) | — | Sistem | Oluşturulma zamanı. Değiştirilemez. |
| `updatedAt` | string (ISO 8601) | — | Sistem | Son güncellenme zamanı. Her `PUT` işleminde yenilenir. |

> **Not:** `id`, `createdAt` ve `updatedAt` alanları istek gövdesinde gönderilse bile sistem tarafından yok sayılır. Bu, veri bütünlüğünü korur.

---

## 3. Sabit Değerler (Enum)

Bu değerler `src/constants/enums.js` dosyasında tek bir yerden yönetilir.

### 3.1 `status` — Görev Durumu

| Değer | Anlamı |
|---|---|
| `pending` | Beklemede — henüz başlanmadı (varsayılan) |
| `in-progress` | Devam ediyor — üzerinde çalışılıyor |
| `completed` | Tamamlandı |

### 3.2 `priority` — Öncelik Seviyesi

| Değer | Anlamı |
|---|---|
| `low` | Düşük öncelik |
| `medium` | Orta öncelik |
| `high` | Yüksek öncelik |

> Her iki alan da **küçük harfe çevrilerek** saklanır. `"HIGH"` gönderilse bile `"high"` olarak kaydedilir.

---

## 4. Doğrulama Kuralları

`validateTask` middleware'i `POST /tasks` ve `PUT /tasks/:id` isteklerinde aşağıdaki kuralları uygular. Kurallardan biri bile ihlal edilirse istek **400 Bad Request** ile reddedilir ve hataların tamamı tek seferde döndürülür.

| Alan | Kural | Hata Mesajı |
|---|---|---|
| `title` | Boş olamaz | `'title' alanı zorunludur ve boş bırakılamaz.` |
| `title` | En az 3 karakter | `'title' en az 3 karakter olmalıdır.` |
| `title` | En fazla 100 karakter | `'title' en fazla 100 karakter olabilir.` |
| `description` | Boş olamaz | `'description' alanı zorunludur ve boş bırakılamaz.` |
| `description` | En az 5 karakter | `'description' en az 5 karakter olmalıdır.` |
| `description` | En fazla 500 karakter | `'description' en fazla 500 karakter olabilir.` |
| `priority` | Boş olamaz | `'priority' alanı zorunludur ve boş bırakılamaz.` |
| `priority` | Enum içinde olmalı | `'priority' şu değerlerden biri olmalıdır: low, medium, high` |
| `assignee` | Boş olamaz | `'assignee' alanı zorunludur ve boş bırakılamaz.` |
| `assignee` | En az 2 karakter | `'assignee' en az 2 karakter olmalıdır.` |
| `status` | Gönderilirse enum içinde olmalı | `'status' şu değerlerden biri olmalıdır: pending, in-progress, completed` |

---

## 5. Veri Yaşam Döngüsü

```
POST /tasks
  → id üretilir (crypto.randomUUID)
  → createdAt = updatedAt = şu an
  → status gönderilmediyse "pending"
  → tasks.json dosyasının sonuna eklenir

PUT /tasks/:id
  → id ve createdAt korunur
  → gönderilen alanlar güncellenir
  → updatedAt = şu an
  → tasks.json dosyası yeniden yazılır

DELETE /tasks/:id
  → kayıt diziden çıkarılır
  → tasks.json dosyası yeniden yazılır
  → silinen kayıt yanıtta döndürülür
```

---

## 6. Saklama Formatı

`src/data/tasks.json` dosyası, görev nesnelerinden oluşan düz bir dizidir:

```json
[
  { "id": "...", "title": "...", "...": "..." },
  { "id": "...", "title": "...", "...": "..." }
]
```

Dosya `JSON.stringify(tasks, null, 2)` ile girintili olarak yazılır; böylece bir metin editöründe doğrudan okunabilir.

**Hata toleransı:** Dosya yoksa otomatik oluşturulur, boşsa veya bozuksa boş dizi olarak kabul edilir — sunucu bu durumlarda çökmez.
