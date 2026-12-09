# Test Dokümantasyonu

Yazılı test senaryoları. Her senaryo Postman üzerinde adım adım uygulanabilir ve ekran görüntüsüyle belgelenebilir.

---

## Test Ortamı

| | |
|---|---|
| **Base URL** | `http://localhost:3000` |
| **Araç** | Postman |
| **Koleksiyon** | `postman/TaskFlow.postman_collection.json` |
| **Ön koşul** | `npm install` yapılmış, `npm start` ile sunucu çalışıyor olmalı |
| **Başlangıç verisi** | `src/data/tasks.json` içinde 5 örnek görev |

### Hazırlık

1. Postman → **Import** → `postman/TaskFlow.postman_collection.json`
2. Koleksiyon değişkeni `baseUrl` = `http://localhost:3000` (hazır gelir)
3. CRUD testlerini **sırayla** çalıştırın — `1.1` isteği `{{taskId}}` değişkenini otomatik doldurur.

---

## 1. ZORUNLU — CRUD Test Senaryoları

### TC-01 · Görev Ekleme

| | |
|---|---|
| **Amaç** | Yeni görev oluşturulabildiğini doğrulamak |
| **Metod / Endpoint** | `POST /tasks` |
| **Ön koşul** | Sunucu çalışıyor |

**Adımlar**
1. `Content-Type: application/json` başlığını ekle.
2. Gövdeye geçerli bir görev nesnesi yaz:
```json
{
  "title": "Veritabanı şemasının tasarlanması",
  "description": "Görev tablosu için alanlar ve veri tipleri belirlenecek.",
  "priority": "high",
  "assignee": "musa"
}
```
3. İsteği gönder.

**Beklenen Sonuç**
- Durum kodu: `201 Created`
- `success: true`
- `data.id` dolu bir UUID
- `data.status` → `"pending"` (gönderilmediği için varsayılan atanmalı)
- `data.createdAt` ve `data.updatedAt` eşit olmalı

**Sonuç:** ☐ Başarılı  ☐ Başarısız
**Ekran görüntüsü:** `docs/screenshots/01-gorev-ekleme.png`

---

### TC-02 · Görev Listeleme

| | |
|---|---|
| **Amaç** | Tüm görevlerin listelendiğini doğrulamak |
| **Metod / Endpoint** | `GET /tasks` |
| **Ön koşul** | TC-01 çalıştırılmış |

**Adımlar**
1. İsteği gönder.

**Beklenen Sonuç**
- Durum kodu: `200 OK`
- `data` bir dizi
- `count` = dizinin uzunluğu
- TC-01'de eklenen görev listede yer almalı

**Sonuç:** ☐ Başarılı  ☐ Başarısız
**Ekran görüntüsü:** `docs/screenshots/02-gorev-listeleme.png`

---

### TC-03 · Görev Detayı

| | |
|---|---|
| **Amaç** | Tek bir görevin id ile getirilebildiğini doğrulamak |
| **Metod / Endpoint** | `GET /tasks/{{taskId}}` |
| **Ön koşul** | TC-01 çalıştırılmış |

**Adımlar**
1. İsteği gönder.

**Beklenen Sonuç**
- Durum kodu: `200 OK`
- `data.id` = `{{taskId}}`
- Tüm alanlar TC-01'de gönderilen değerlerle aynı

**Sonuç:** ☐ Başarılı  ☐ Başarısız
**Ekran görüntüsü:** `docs/screenshots/03-gorev-detayi.png`

---

### TC-04 · Görev Güncelleme

| | |
|---|---|
| **Amaç** | Görev bilgilerinin güncellenebildiğini doğrulamak |
| **Metod / Endpoint** | `PUT /tasks/{{taskId}}` |
| **Ön koşul** | TC-01 çalıştırılmış |

**Adımlar**
1. Gövdeye güncel değerleri yaz:
```json
{
  "title": "Veritabanı şeması tamamlandı",
  "description": "Tüm alanlar ve veri tipleri belirlendi, dokümante edildi.",
  "priority": "medium",
  "assignee": "musa",
  "status": "completed"
}
```
2. İsteği gönder.

**Beklenen Sonuç**
- Durum kodu: `200 OK`
- `data.status` → `"completed"`
- `data.priority` → `"medium"`
- `data.id` **değişmemiş** olmalı
- `data.createdAt` **değişmemiş** olmalı
- `data.updatedAt` **yenilenmiş** olmalı (createdAt'ten büyük)

**Sonuç:** ☐ Başarılı  ☐ Başarısız
**Ekran görüntüsü:** `docs/screenshots/04-gorev-guncelleme.png`

---

### TC-05 · Görev Silme

| | |
|---|---|
| **Amaç** | Görevin sistemden kaldırıldığını doğrulamak |
| **Metod / Endpoint** | `DELETE /tasks/{{taskId}}` |
| **Ön koşul** | TC-01 çalıştırılmış |

**Adımlar**
1. İsteği gönder.
2. Ardından aynı id ile `GET /tasks/{{taskId}}` isteğini tekrar gönder.

**Beklenen Sonuç**
- DELETE → `200 OK`, silinen kayıt `data` içinde dönmeli
- Sonraki GET → `404 Not Found`

**Sonuç:** ☐ Başarılı  ☐ Başarısız
**Ekran görüntüsü:** `docs/screenshots/05-gorev-silme.png`

---

### TC-06 · Olmayan Görev (404)

| | |
|---|---|
| **Amaç** | Var olmayan kayıt istendiğinde doğru hata döndüğünü doğrulamak |
| **Metod / Endpoint** | `GET /tasks/boyle-bir-id-yok` |

**Beklenen Sonuç**
- Durum kodu: `404 Not Found`
- `success: false`
- `message` içinde istenen id geçmeli

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

## 2. ZORUNLU — Logger Middleware Testi

### TC-07 · İstek Kayıtlarının Tutulması

| | |
|---|---|
| **Amaç** | Her isteğin method, endpoint ve zaman damgası ile kaydedildiğini doğrulamak |

**Adımlar**
1. Sunucu konsolunu açık tut.
2. TC-01 … TC-06 arasındaki testleri çalıştır.
3. Sunucu konsolunu incele.
4. `logs/requests.log` dosyasını bir metin editöründe aç.

**Beklenen Sonuç**
- Konsolda her istek için bir satır görünmeli:
```
[2026-12-08T11:40:25.490Z] POST /tasks
[2026-12-08T11:40:25.606Z] GET /tasks/112e44a4-ec92-437a-909c-95974d0a8eed
[2026-12-08T11:40:25.642Z] PUT /tasks/112e44a4-ec92-437a-909c-95974d0a8eed
[2026-12-08T11:40:25.678Z] DELETE /tasks/112e44a4-ec92-437a-909c-95974d0a8eed
```
- `logs/requests.log` dosyasında aynı satırlar bulunmalı
- Her satır üç bilgiyi de içermeli: **zaman damgası**, **HTTP metodu**, **endpoint**
- Query string'ler de kaydedilmeli (örn. `GET /tasks?status=completed`)

**Sonuç:** ☐ Başarılı  ☐ Başarısız
**Ekran görüntüsü:** `docs/screenshots/06-logger-ciktisi.png`

---

## 3. İSTEĞE BAĞLI — Gelişmiş API Özellikleri

### TC-08 · Duruma Göre Filtreleme

| | |
|---|---|
| **Endpoint** | `GET /tasks?status=completed` |

**Beklenen Sonuç**
- `200 OK`
- Dönen **tüm** kayıtların `status` değeri `"completed"` olmalı
- `count` değeri dizi uzunluğuna eşit olmalı

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-09 · Önceliğe Göre Filtreleme

| | |
|---|---|
| **Endpoint** | `GET /tasks?priority=high` |

**Beklenen Sonuç**
- `200 OK`
- Dönen tüm kayıtların `priority` değeri `"high"` olmalı

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-10 · Görev Arama

| | |
|---|---|
| **Endpoint** | `GET /tasks/search?keyword=backend` |

**Beklenen Sonuç**
- `200 OK`
- Dönen her kaydın `title` veya `description` alanı "backend" kelimesini içermeli
- Büyük/küçük harf farkı sonucu etkilememeli (`Backend` de eşleşmeli)

**Ek adım:** `keyword` parametresi olmadan `GET /tasks/search` gönder → `400 Bad Request` dönmeli.

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-11 · Kullanıcı Bazlı Listeleme

| | |
|---|---|
| **Endpoint** | `GET /tasks/assignee/musa` |

**Beklenen Sonuç**
- `200 OK`
- Dönen tüm kayıtların `assignee` değeri `"musa"` olmalı

**Ek adım:** `GET /tasks/assignee/olmayan-kisi` → `200 OK` ve `count: 0` dönmeli (404 değil).

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-12 · Sayfalama

| | |
|---|---|
| **Endpoint** | `GET /tasks?page=1&limit=2` |

**Beklenen Sonuç**
- `200 OK`
- `data` dizisinde en fazla 2 kayıt
- `pagination` nesnesi yanıtta bulunmalı:
```json
{ "page": 1, "limit": 2, "total": 5, "totalPages": 3 }
```

**Ek adım:** `?page=2&limit=2` gönder → farklı kayıtlar dönmeli.

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-13 · Sıralama

| | |
|---|---|
| **Endpoint** | `GET /tasks?sort=createdAt` |

**Beklenen Sonuç**
- `200 OK`
- `createdAt` değerleri eskiden yeniye sıralı olmalı

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-14 · Kombine Kullanım

| | |
|---|---|
| **Endpoint** | `GET /tasks?status=pending&sort=title&page=1&limit=2` |

**Beklenen Sonuç**
- `200 OK`
- Dönen tüm kayıtların `status` değeri `"pending"`
- Kayıtlar başlığa göre alfabetik sıralı
- En fazla 2 kayıt dönmeli
- `total` değeri, sayfalamadan önceki (filtre sonrası) sayıyı göstermeli

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

## 4. İSTEĞE BAĞLI — Validation Middleware

### TC-15 · Tüm Alanlar Eksik

| | |
|---|---|
| **Endpoint** | `POST /tasks` |
| **Gövde** | `{}` |

**Beklenen Sonuç**
- Durum kodu: `400 Bad Request`
- `success: false`
- `errors` dizisinde **4 adet** hata mesajı (title, description, priority, assignee)

**Sonuç:** ☐ Başarılı  ☐ Başarısız
**Ekran görüntüsü:** `docs/screenshots/07-validation-hatasi.png`

---

### TC-16 · Geçersiz priority

| | |
|---|---|
| **Endpoint** | `POST /tasks` |

**Gövde:**
```json
{
  "title": "Geçerli bir başlık",
  "description": "Geçerli bir açıklama metni.",
  "priority": "çok-acil",
  "assignee": "musa"
}
```

**Beklenen Sonuç**
- `400 Bad Request`
- Hata mesajı: `'priority' şu değerlerden biri olmalıdır: low, medium, high`

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-17 · Çok Kısa title

| | |
|---|---|
| **Endpoint** | `POST /tasks` |
| **Gövde** | `title` alanı `"AB"` (2 karakter) |

**Beklenen Sonuç**
- `400 Bad Request`
- Hata mesajı: `'title' en az 3 karakter olmalıdır.`

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-18 · Geçersiz status

| | |
|---|---|
| **Endpoint** | `POST /tasks` |
| **Gövde** | `status` alanı `"bitti"` |

**Beklenen Sonuç**
- `400 Bad Request`
- Hata mesajı: `'status' şu değerlerden biri olmalıdır: pending, in-progress, completed`

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-19 · Bozuk JSON

| | |
|---|---|
| **Endpoint** | `POST /tasks` |
| **Gövde** | `{"title": bozuk}` (geçersiz JSON) |

**Beklenen Sonuç**
- `400 Bad Request`
- `message`: `Gönderilen JSON formatı geçersiz. Lütfen istek gövdesini kontrol edin.`
- Sunucu **çökmemeli**, sonraki istekler normal çalışmalı

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

## 5. İSTEĞE BAĞLI — Raporlama Servisleri

### TC-20 · Tamamlanan Görev Raporu

| | |
|---|---|
| **Endpoint** | `GET /reports/completed` |

**Beklenen Sonuç**
- `200 OK`
- `status: "completed"`
- `count`, `data` dizisinin uzunluğuna eşit
- `data` içindeki tüm kayıtların durumu `completed`

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-21 · Bekleyen Görev Raporu

| | |
|---|---|
| **Endpoint** | `GET /reports/pending` |

**Beklenen Sonuç**
- `200 OK`
- `status: "pending"`
- `data` içindeki tüm kayıtların durumu `pending`

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

### TC-22 · Genel Sistem Özeti

| | |
|---|---|
| **Endpoint** | `GET /reports/summary` |

**Beklenen Sonuç**
- `200 OK`
- `totalTasks` = sistemdeki toplam görev sayısı
- `byStatus` içindeki değerlerin toplamı = `totalTasks`
- `byPriority` içindeki değerlerin toplamı = `totalTasks`
- `byAssignee` içindeki değerlerin toplamı = `totalTasks`
- `completionRate` yüzde formatında (örn. `"%40"`)

**Sonuç:** ☐ Başarılı  ☐ Başarısız
**Ekran görüntüsü:** `docs/screenshots/08-rapor-ozeti.png`

---

## 6. Tanımsız Adres

### TC-23 · Olmayan Endpoint

| | |
|---|---|
| **Endpoint** | `GET /gorevler` |

**Beklenen Sonuç**
- `404 Not Found`
- `message` içinde metod ve adres geçmeli
- JSON formatında yanıt dönmeli (HTML hata sayfası değil)

**Sonuç:** ☐ Başarılı  ☐ Başarısız

---

## Test Sonuç Özeti

| Kategori | Test Sayısı | Başarılı | Başarısız |
|---|---|---|---|
| Zorunlu — CRUD | 6 | | |
| Zorunlu — Logger | 1 | | |
| İsteğe bağlı — Gelişmiş API | 7 | | |
| İsteğe bağlı — Validation | 5 | | |
| İsteğe bağlı — Raporlama | 3 | | |
| Diğer | 1 | | |
| **TOPLAM** | **23** | | |

---

## Postman Runner ile Toplu Çalıştırma

Testleri tek tek göndermek yerine koleksiyonun tamamını çalıştırabilirsiniz:

1. Postman'de koleksiyonun üzerine gelin → **⋯** → **Run collection**
2. **Run TASKFLOW API** butonuna basın
3. Koleksiyondaki otomatik testler (durum kodu kontrolleri) sonuç panelinde yeşil/kırmızı olarak görünür
4. Bu panelin ekran görüntüsü, tüm testlerin geçtiğine dair toplu kanıt olarak kullanılabilir

**Ekran görüntüsü:** `docs/screenshots/09-postman-runner.png`
