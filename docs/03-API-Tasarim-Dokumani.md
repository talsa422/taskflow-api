# API Tasarım Dokümanı

Her endpoint için açıklama, request ve response örnekleri.

**Temel adres (Base URL):** `http://localhost:3000`
**İçerik tipi:** Gövde gönderen tüm isteklerde `Content-Type: application/json`

---

## İçindekiler

- [Genel Yanıt Formatı](#genel-yanıt-formatı)
- [HTTP Durum Kodları](#http-durum-kodları)
- [0. API Durumu](#0-api-durumu)
- [1. Görev Ekleme (ZORUNLU)](#1-görev-ekleme-zorunlu)
- [2. Görev Listeleme (ZORUNLU)](#2-görev-listeleme-zorunlu)
- [3. Görev Detayı (ZORUNLU)](#3-görev-detayı-zorunlu)
- [4. Görev Güncelleme (ZORUNLU)](#4-görev-güncelleme-zorunlu)
- [5. Görev Silme (ZORUNLU)](#5-görev-silme-zorunlu)
- [6. Filtreleme, Sayfalama, Sıralama](#6-filtreleme-sayfalama-sıralama)
- [7. Görev Arama](#7-görev-arama)
- [8. Kullanıcı Bazlı Listeleme](#8-kullanıcı-bazlı-listeleme)
- [9. Raporlama Servisleri](#9-raporlama-servisleri)
- [10. Hata Yanıtları](#10-hata-yanıtları)

---

## Genel Yanıt Formatı

Tüm yanıtlar aynı iskeleti kullanır:

```json
{
  "success": true,
  "message": "İşlemin sonucunu açıklayan metin",
  "data": { }
}
```

| Alan | Açıklama |
|---|---|
| `success` | İşlem başarılıysa `true`, hata varsa `false` |
| `message` | İnsan tarafından okunabilir açıklama |
| `data` | Asıl veri (tek nesne veya dizi) |
| `count` | *(liste uçlarında)* Bu yanıtta dönen kayıt sayısı |
| `total` | *(liste uçlarında)* Filtre sonrası toplam kayıt sayısı |
| `pagination` | *(yalnızca `page`/`limit` kullanıldığında)* Sayfa bilgisi |
| `errors` | *(yalnızca doğrulama hatalarında)* Hata mesajı listesi |

---

## HTTP Durum Kodları

| Kod | Anlamı | Ne zaman döner |
|---|---|---|
| `200 OK` | Başarılı | Listeleme, detay, güncelleme, silme, raporlar |
| `201 Created` | Oluşturuldu | Yeni görev eklendiğinde |
| `400 Bad Request` | Geçersiz istek | Doğrulama hatası veya bozuk JSON |
| `404 Not Found` | Bulunamadı | Görev yok veya adres tanımsız |
| `500 Internal Server Error` | Sunucu hatası | Beklenmeyen hata |

---

## 0. API Durumu

API'nin çalıştığını doğrular ve kullanılabilir uçların listesini döndürür.

### Request
```http
GET / HTTP/1.1
Host: localhost:3000
```

### Response — `200 OK`
```json
{
  "success": true,
  "message": "TASKFLOW API çalışıyor.",
  "version": "1.0.0",
  "endpoints": {
    "zorunlu": {
      "POST   /tasks": "Görev ekleme",
      "GET    /tasks": "Görev listeleme",
      "GET    /tasks/:id": "Görev detayı",
      "PUT    /tasks/:id": "Görev güncelleme",
      "DELETE /tasks/:id": "Görev silme"
    },
    "istegeBagli": { }
  }
}
```

---

## 1. Görev Ekleme (ZORUNLU)

Yeni bir görev oluşturur.

| | |
|---|---|
| **Metod** | `POST` |
| **Endpoint** | `/tasks` |
| **Middleware** | `logger` → `validateTask` |

### Gövde Alanları

| Alan | Tip | Zorunlu | Açıklama |
|---|---|---|---|
| `title` | string | ✅ | 3–100 karakter |
| `description` | string | ✅ | 5–500 karakter |
| `priority` | string | ✅ | `low` \| `medium` \| `high` |
| `assignee` | string | ✅ | En az 2 karakter |
| `status` | string | ❌ | `pending` \| `in-progress` \| `completed` (varsayılan: `pending`) |

### Request
```http
POST /tasks HTTP/1.1
Content-Type: application/json
```
```json
{
  "title": "Veritabanı şemasının tasarlanması",
  "description": "Görev tablosu için alanlar ve veri tipleri belirlenecek.",
  "priority": "high",
  "assignee": "musa"
}
```

### Response — `201 Created`
```json
{
  "success": true,
  "message": "Görev başarıyla oluşturuldu.",
  "data": {
    "id": "112e44a4-ec92-437a-909c-95974d0a8eed",
    "title": "Veritabanı şemasının tasarlanması",
    "description": "Görev tablosu için alanlar ve veri tipleri belirlenecek.",
    "status": "pending",
    "priority": "high",
    "assignee": "musa",
    "createdAt": "2026-12-08T11:40:25.492Z",
    "updatedAt": "2026-12-08T11:40:25.492Z"
  }
}
```

### Hata — `400 Bad Request`
Zorunlu alanlar eksikse: bkz. [10. Hata Yanıtları](#10-hata-yanıtları)

---

## 2. Görev Listeleme (ZORUNLU)

Sistemdeki tüm görevleri döndürür.

| | |
|---|---|
| **Metod** | `GET` |
| **Endpoint** | `/tasks` |

### Request
```http
GET /tasks HTTP/1.1
```

### Response — `200 OK`
```json
{
  "success": true,
  "message": "Görevler başarıyla listelendi.",
  "count": 5,
  "total": 5,
  "data": [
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
  ]
}
```

> Query parametreleri ile filtreleme/sayfalama/sıralama için: [Bölüm 6](#6-filtreleme-sayfalama-sıralama)

---

## 3. Görev Detayı (ZORUNLU)

Belirli bir görevi id'si ile getirir.

| | |
|---|---|
| **Metod** | `GET` |
| **Endpoint** | `/tasks/:id` |

### URL Parametresi

| Parametre | Tip | Açıklama |
|---|---|---|
| `id` | string | Görevin benzersiz kimliği |

### Request
```http
GET /tasks/a1f3c9d2-1111-4a7b-9c01-000000000001 HTTP/1.1
```

### Response — `200 OK`
```json
{
  "success": true,
  "message": "Görev detayı getirildi.",
  "data": {
    "id": "a1f3c9d2-1111-4a7b-9c01-000000000001",
    "title": "Backend altyapısının kurulması",
    "description": "Node.js projesi oluşturulacak, Express.js kurulacak ve temel routing yapısı hazırlanacak.",
    "status": "completed",
    "priority": "high",
    "assignee": "musa",
    "createdAt": "2026-12-01T09:00:00.000Z",
    "updatedAt": "2026-12-03T16:30:00.000Z"
  }
}
```

### Hata — `404 Not Found`
```json
{
  "success": false,
  "message": "'boyle-bir-id-yok' id'li görev bulunamadı."
}
```

---

## 4. Görev Güncelleme (ZORUNLU)

Mevcut bir görevin bilgilerini günceller.

| | |
|---|---|
| **Metod** | `PUT` |
| **Endpoint** | `/tasks/:id` |
| **Middleware** | `logger` → `validateTask` |

> `id` ve `createdAt` değiştirilemez. `updatedAt` otomatik olarak yenilenir.

### Request
```http
PUT /tasks/112e44a4-ec92-437a-909c-95974d0a8eed HTTP/1.1
Content-Type: application/json
```
```json
{
  "title": "Veritabanı şeması tamamlandı",
  "description": "Tüm alanlar ve veri tipleri belirlendi, dokümante edildi.",
  "priority": "medium",
  "assignee": "musa",
  "status": "completed"
}
```

### Response — `200 OK`
```json
{
  "success": true,
  "message": "Görev başarıyla güncellendi.",
  "data": {
    "id": "112e44a4-ec92-437a-909c-95974d0a8eed",
    "title": "Veritabanı şeması tamamlandı",
    "description": "Tüm alanlar ve veri tipleri belirlendi, dokümante edildi.",
    "status": "completed",
    "priority": "medium",
    "assignee": "musa",
    "createdAt": "2026-12-08T11:40:25.492Z",
    "updatedAt": "2026-12-08T11:40:25.644Z"
  }
}
```

### Hatalar
- `400 Bad Request` — doğrulama hatası
- `404 Not Found` — görev bulunamadı

---

## 5. Görev Silme (ZORUNLU)

Görevi sistemden kaldırır ve silinen kaydı döndürür.

| | |
|---|---|
| **Metod** | `DELETE` |
| **Endpoint** | `/tasks/:id` |

### Request
```http
DELETE /tasks/112e44a4-ec92-437a-909c-95974d0a8eed HTTP/1.1
```

### Response — `200 OK`
```json
{
  "success": true,
  "message": "Görev başarıyla silindi.",
  "data": {
    "id": "112e44a4-ec92-437a-909c-95974d0a8eed",
    "title": "Veritabanı şeması tamamlandı",
    "description": "Tüm alanlar ve veri tipleri belirlendi, dokümante edildi.",
    "status": "completed",
    "priority": "medium",
    "assignee": "musa",
    "createdAt": "2026-12-08T11:40:25.492Z",
    "updatedAt": "2026-12-08T11:40:25.644Z"
  }
}
```

### Hata — `404 Not Found`
```json
{
  "success": false,
  "message": "'112e44a4-ec92-437a-909c-95974d0a8eed' id'li görev bulunamadı."
}
```

---

## 6. Filtreleme, Sayfalama, Sıralama

*(İsteğe bağlı kapsam)*

Hepsi `GET /tasks` ucunda query parametresi olarak çalışır ve **birlikte kullanılabilir**.

### Parametreler

| Parametre | Örnek Değer | Açıklama |
|---|---|---|
| `status` | `completed` | Duruma göre filtreler |
| `priority` | `high` | Önceliğe göre filtreler |
| `assignee` | `musa` | Atanan kişiye göre filtreler |
| `sort` | `createdAt` | Sıralar. İzinli alanlar: `createdAt`, `updatedAt`, `title`, `status`, `priority` |
| `page` | `1` | Sayfa numarası (varsayılan 1) |
| `limit` | `10` | Sayfa başı kayıt (varsayılan 10) |

> **İşlem sırası:** `FİLTRELE → SIRALA → SAYFALA`
> `total` alanı sayfalamadan **önceki** (filtre sonrası) kayıt sayısını gösterir.

### 6.1 Duruma Göre Filtreleme

```http
GET /tasks?status=completed HTTP/1.1
```
```json
{
  "success": true,
  "message": "Görevler başarıyla listelendi.",
  "count": 2,
  "total": 2,
  "data": [ ]
}
```

### 6.2 Önceliğe Göre Filtreleme

```http
GET /tasks?priority=high HTTP/1.1
```

### 6.3 Sayfalama

```http
GET /tasks?page=1&limit=2 HTTP/1.1
```
```json
{
  "success": true,
  "message": "Görevler başarıyla listelendi.",
  "count": 2,
  "total": 5,
  "pagination": {
    "page": 1,
    "limit": 2,
    "total": 5,
    "totalPages": 3
  },
  "data": [ ]
}
```

> `pagination` nesnesi yalnızca `page` veya `limit` gönderildiğinde yanıta eklenir.

### 6.4 Sıralama

```http
GET /tasks?sort=createdAt HTTP/1.1
```

Görevler `createdAt` alanına göre eskiden yeniye sıralanır. Tanımsız bir alan gönderilirse varsayılan olarak `createdAt` kullanılır.

### 6.5 Kombine Kullanım

```http
GET /tasks?status=pending&sort=title&page=1&limit=2 HTTP/1.1
```

Önce `pending` görevler süzülür, sonra başlığa göre sıralanır, en son ilk 2 kayıt döndürülür.

---

## 7. Görev Arama

*(İsteğe bağlı kapsam)*

Anahtar kelimeyi `title` ve `description` alanları içinde arar. Büyük/küçük harf duyarsızdır.

| | |
|---|---|
| **Metod** | `GET` |
| **Endpoint** | `/tasks/search` |

### Query Parametresi

| Parametre | Zorunlu | Açıklama |
|---|---|---|
| `keyword` | ✅ | Aranacak kelime |

### Request
```http
GET /tasks/search?keyword=backend HTTP/1.1
```

### Response — `200 OK`
```json
{
  "success": true,
  "message": "'backend' için arama sonuçları.",
  "keyword": "backend",
  "count": 1,
  "data": [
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
  ]
}
```

### Hata — `400 Bad Request`
```json
{
  "success": false,
  "message": "Arama yapmak için 'keyword' parametresi gereklidir. Örnek: /tasks/search?keyword=backend"
}
```

---

## 8. Kullanıcı Bazlı Listeleme

*(İsteğe bağlı kapsam)*

Belirli bir çalışana atanmış görevleri döndürür.

| | |
|---|---|
| **Metod** | `GET` |
| **Endpoint** | `/tasks/assignee/:assignee` |

### Request
```http
GET /tasks/assignee/musa HTTP/1.1
```

### Response — `200 OK`
```json
{
  "success": true,
  "message": "'musa' kullanıcısına atanmış görevler listelendi.",
  "assignee": "musa",
  "count": 2,
  "data": [ ]
}
```

> Eşleşme bulunamazsa `404` değil, `count: 0` ve boş `data` dizisi ile `200 OK` döner. Bu, REST tasarımında koleksiyon uçları için doğru davranıştır.

---

## 9. Raporlama Servisleri

*(İsteğe bağlı kapsam)*

### 9.1 Tamamlanan Görev Sayısı

```http
GET /reports/completed HTTP/1.1
```
```json
{
  "success": true,
  "message": "Tamamlanan görev raporu.",
  "status": "completed",
  "count": 2,
  "data": [ ]
}
```

### 9.2 Bekleyen Görev Sayısı

```http
GET /reports/pending HTTP/1.1
```
```json
{
  "success": true,
  "message": "Bekleyen görev raporu.",
  "status": "pending",
  "count": 2,
  "data": [ ]
}
```

### 9.3 Genel Sistem Özeti

```http
GET /reports/summary HTTP/1.1
```
```json
{
  "success": true,
  "message": "Genel sistem özeti.",
  "data": {
    "totalTasks": 5,
    "byStatus": {
      "pending": 2,
      "in-progress": 1,
      "completed": 2
    },
    "byPriority": {
      "low": 1,
      "medium": 2,
      "high": 2
    },
    "byAssignee": {
      "musa": 2,
      "elif": 1,
      "ahmet": 1,
      "zeynep": 1
    },
    "completionRate": "%40",
    "generatedAt": "2026-12-08T11:40:54.557Z"
  }
}
```

| Alan | Açıklama |
|---|---|
| `totalTasks` | Sistemdeki toplam görev sayısı |
| `byStatus` | Duruma göre dağılım (kaydı olmayan durumlar da `0` olarak görünür) |
| `byPriority` | Önceliğe göre dağılım |
| `byAssignee` | Çalışana göre dağılım |
| `completionRate` | Tamamlanan görevlerin yüzdesi |
| `generatedAt` | Raporun üretildiği an |

---

## 10. Hata Yanıtları

### 10.1 Doğrulama Hatası — `400 Bad Request`

Tüm hatalar tek seferde döndürülür; kullanıcı her hatayı ayrı istekte keşfetmek zorunda kalmaz.

**İstek:**
```json
{}
```

**Yanıt:**
```json
{
  "success": false,
  "message": "Gönderilen veri geçersiz. Lütfen hataları düzeltip tekrar deneyin.",
  "errors": [
    "'title' alanı zorunludur ve boş bırakılamaz.",
    "'description' alanı zorunludur ve boş bırakılamaz.",
    "'priority' alanı zorunludur ve boş bırakılamaz.",
    "'assignee' alanı zorunludur ve boş bırakılamaz."
  ]
}
```

### 10.2 Geçersiz Enum Değeri — `400 Bad Request`

**İstek:**
```json
{
  "title": "Geçerli bir başlık",
  "description": "Geçerli bir açıklama metni.",
  "priority": "çok-acil",
  "assignee": "musa"
}
```

**Yanıt:**
```json
{
  "success": false,
  "message": "Gönderilen veri geçersiz. Lütfen hataları düzeltip tekrar deneyin.",
  "errors": [
    "'priority' şu değerlerden biri olmalıdır: low, medium, high"
  ]
}
```

### 10.3 Bozuk JSON — `400 Bad Request`

```json
{
  "success": false,
  "message": "Gönderilen JSON formatı geçersiz. Lütfen istek gövdesini kontrol edin."
}
```

### 10.4 Kayıt Bulunamadı — `404 Not Found`

```json
{
  "success": false,
  "message": "'boyle-bir-id-yok' id'li görev bulunamadı."
}
```

### 10.5 Tanımsız Adres — `404 Not Found`

```json
{
  "success": false,
  "message": "'GET /gorevler' adresi bulunamadı.",
  "hint": "Kullanılabilir uçları görmek için GET / adresini ziyaret edebilirsiniz."
}
```

### 10.6 Sunucu Hatası — `500 Internal Server Error`

```json
{
  "success": false,
  "message": "Sunucuda beklenmeyen bir hata oluştu."
}
```
