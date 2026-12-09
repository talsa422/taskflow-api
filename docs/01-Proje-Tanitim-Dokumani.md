# TASKFLOW — Proje Tanıtım Dokümanı

**Proje Adı:** TASKFLOW — Görev ve Proje Yönetim Sistemi API
**Ders:** Node.js ile Backend Programlama — Bitirme Projesi
**Teknolojiler:** Node.js, Express.js, REST API, Middleware, CRUD

---

## 1. Projenin Amacı

Bu proje, eğitim süresince edinilen Node.js ve Express.js bilgilerinin gerçek hayatta kullanılabilecek bir ürün üzerinde uygulanması amacıyla geliştirilmiştir.

Bir yazılım şirketinin ekip içerisindeki görevleri, projeleri ve çalışanların sorumluluklarını takip edebilmesi için **tamamen REST API mantığında** çalışan bir backend servisi tasarlanmış ve geliştirilmiştir.

Sistem bir arayüz (frontend) içermez; tüm işlemler HTTP istekleri üzerinden JSON formatında gerçekleştirilir. Bu sayede ileride web, mobil veya masaüstü herhangi bir istemci tarafından tüketilebilir.

---

## 2. Senaryo

Bir yazılım şirketi, ekip içerisindeki iş yükünü tek bir merkezden takip etmek istemektedir. Şu anda görevler dağınık şekilde (sözlü, e-posta, not defteri) takip edildiği için:

- Hangi görevin kimde olduğu net değildir,
- Görevlerin hangi aşamada olduğu bilinmemektedir,
- Acil işler ile bekleyebilecek işler birbirine karışmaktadır,
- Yönetici, ekibin genel durumu hakkında hızlıca bilgi alamamaktadır.

**TASKFLOW** bu ihtiyaca cevap verir. Geliştirilen API;

- Yeni görev **oluşturulmasını** destekler,
- Görevlerin çalışanlara **atanmasını** sağlar,
- Görev **durumlarının takibine** izin verir,
- **Öncelik yönetimi** sunar,
- Görevlerin **filtrelenmesini ve aranmasını** sağlar,
- **Temel raporlama** süreçlerini destekler.

---

## 3. Temel Sistem Özellikleri

### 3.1 Görev Yönetim Modülü (Zorunlu Kapsam)

Sistemin çekirdeğini oluşturan CRUD operasyonlarıdır:

| İşlem | HTTP Metodu | Endpoint | Açıklama |
|---|---|---|---|
| Görev Ekleme | `POST` | `/tasks` | Yeni görev oluşturulur, benzersiz bir `id` atanır. |
| Görev Listeleme | `GET` | `/tasks` | Sistemdeki tüm görevler döndürülür. |
| Görev Detayı | `GET` | `/tasks/:id` | Belirli bir görevin bilgileri getirilir. |
| Görev Güncelleme | `PUT` | `/tasks/:id` | Görev bilgileri güncellenir, `updatedAt` yenilenir. |
| Görev Silme | `DELETE` | `/tasks/:id` | Görev sistemden kaldırılır. |

### 3.2 Logger Middleware (Zorunlu Kapsam)

Sisteme gelen **her** API isteği; HTTP metodu, istek yapılan endpoint ve zaman damgası bilgisiyle birlikte kayıt altına alınır. Kayıtlar hem sunucu konsoluna yazılır hem de `logs/requests.log` dosyasına kalıcı olarak eklenir.

Örnek kayıt:
```
[2026-12-08T11:40:25.490Z] POST /tasks
[2026-12-08T11:40:41.102Z] GET /tasks?status=completed
```

Bu middleware, route'lardan önce bağlandığı için hiçbir istek kayıt dışı kalmaz.

### 3.3 Gelişmiş API Özellikleri (İsteğe Bağlı Kapsam)

Görev listesi üzerinde çalışan filtreleme, arama, sayfalama ve sıralama yetenekleridir:

- `GET /tasks?status=completed` — duruma göre filtreleme
- `GET /tasks?priority=high` — önceliğe göre filtreleme
- `GET /tasks/search?keyword=backend` — başlık ve açıklama içinde arama
- `GET /tasks/assignee/musa` — belirli bir çalışanın görevleri
- `GET /tasks?page=1&limit=10` — sayfalama
- `GET /tasks?sort=createdAt` — sıralama

Bu parametreler birlikte de kullanılabilir. İşlem sırası: **filtrele → sırala → sayfala**.

### 3.4 Validation Middleware (İsteğe Bağlı Kapsam)

Görev oluşturma ve güncelleme işlemlerinde `title`, `description`, `priority` ve `assignee` alanları doğrulanır. Eksik veya geçersiz veri gönderildiğinde API, açıklayıcı hata mesajlarıyla birlikte **400 Bad Request** döndürür.

### 3.5 Raporlama Servisleri (İsteğe Bağlı Kapsam)

Görevler üzerinde sayma ve özetleme işlemleri yapan uçlardır:

- `GET /reports/completed` — tamamlanan görev sayısı ve listesi
- `GET /reports/pending` — bekleyen görev sayısı ve listesi
- `GET /reports/summary` — toplam görev sayısı, duruma/önceliğe/çalışana göre dağılım ve tamamlanma oranı

---

## 4. Sistem Mimarisi

Proje **katmanlı mimari** yaklaşımıyla organize edilmiştir. Her katmanın tek bir sorumluluğu vardır:

```
İstek
  ↓
[ server.js ]        Sunucuyu dinlemeye alır
  ↓
[ app.js ]           Middleware zinciri ve route bağlama
  ↓
[ logger ]           ZORUNLU — isteği kayıt altına alır
  ↓
[ routes/ ]          Hangi adrese hangi fonksiyonun bakacağını belirler
  ↓
[ validateTask ]     Sadece POST ve PUT için veri doğrulaması
  ↓
[ controllers/ ]     HTTP durum kodlarına karar verir
  ↓
[ services/ ]        İş mantığı (HTTP bilmez)
  ↓
[ data/store.js ]    JSON dosyasına okuma / yazma
  ↓
Yanıt (JSON)
```

Bu ayrımın faydası: iş mantığı HTTP katmanından bağımsız olduğu için kod hem daha okunabilir hem de daha kolay test edilebilir hale gelir.

---

## 5. Veri Yönetimi

Projede veritabanı kullanılmamıştır. Tüm görevler `src/data/tasks.json` dosyasında bir JSON dizisi olarak saklanır ve Node.js'in yerleşik `fs` modülü ile okunup yazılır.

Bu tercihin nedenleri:

- Proje kapsamı REST API tasarımı, routing, middleware ve CRUD üzerine odaklanmıştır,
- Veriler sunucu yeniden başlatıldığında kaybolmaz,
- Değerlendirme yapan kişinin ek bir veritabanı kurulumu yapmasına gerek kalmaz — `npm install` ve `npm start` yeterlidir.

Görev nesnesinin yapısı için: [02-Veri-Modeli.md](02-Veri-Modeli.md)

---

## 6. Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
|---|---|
| **Node.js** | JavaScript çalışma ortamı |
| **Express.js** | HTTP sunucusu, routing ve middleware altyapısı |
| **fs** (yerleşik) | JSON veri dosyasının okunup yazılması |
| **crypto** (yerleşik) | Benzersiz görev id'si üretimi (`randomUUID`) |
| **Postman** | API uçlarının test edilmesi |

Projede harici bir doğrulama veya yardımcı kütüphane kullanılmamıştır; validation ve logger middleware'leri sıfırdan yazılmıştır.

---

## 7. Sonuç

TASKFLOW, proje yönergesinde tanımlanan tüm zorunlu gereksinimleri (CRUD operasyonları, routing yapısı, logger middleware, Postman testleri ve dokümantasyon) karşılamakta; ayrıca isteğe bağlı olarak belirtilen gelişmiş API özellikleri, validation middleware, raporlama servisleri ve kapsamlı dokümantasyon setini de içermektedir.

Sistem `npm install` ve `npm start` komutlarıyla doğrudan çalıştırılabilir durumdadır.
