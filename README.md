# TASKFLOW API — Kurulum Notu

> Görev ve Proje Yönetim Sistemi REST API
> Node.js ile Backend Programlama — Bitirme Projesi

Bu doküman, projenin nasıl indirileceğini, bağımlılıkların nasıl kurulacağını ve sunucunun nasıl çalıştırılacağını adım adım anlatır.

---

## 1. Gereksinimler

| Yazılım | Minimum Sürüm | Kontrol Komutu |
|---|---|---|
| Node.js | 18.x veya üzeri | `node -v` |
| npm | 9.x veya üzeri | `npm -v` |
| Postman | güncel sürüm | — |

> Projede **veritabanı kurulumu gerekmez**. Tüm veriler `src/data/tasks.json` dosyasında tutulur.

---

## 2. Projeyi İndirme

```bash
git clone <repo-adresi>
cd backendproje
```

Veya ZIP olarak indirdiyseniz arşivi açıp klasörün içine girin.

---

## 3. Bağımlılıkların Kurulması

```bash
npm install
```

Bu komut `package.json` içinde tanımlı paketleri `node_modules` klasörüne indirir:

| Paket | Tür | Görevi |
|---|---|---|
| `express` | dependency | Web sunucusu ve routing |
| `nodemon` | devDependency | Kod değişince sunucuyu otomatik yeniden başlatır |

---

## 4. Sunucuyu Çalıştırma

**Normal çalıştırma:**

```bash
npm start
```

**Geliştirme modu** (dosya değişince otomatik yeniden başlar):

```bash
npm run dev
```

Başarılı çıktı:

```
============================================================
  TASKFLOW API
  Görev ve Proje Yönetim Sistemi
============================================================
  Sunucu çalışıyor  : http://localhost:3000
  Görev uçları      : http://localhost:3000/tasks
  Rapor uçları      : http://localhost:3000/reports/summary
============================================================
```

Tarayıcıdan `http://localhost:3000` adresine giderek API'nin çalıştığını ve uç listesini görebilirsiniz.

### Portu değiştirme

Varsayılan port **3000**'dir. Değiştirmek için:

```bash
# Windows (PowerShell)
$env:PORT=5000; npm start

# macOS / Linux
PORT=5000 npm start
```

---

## 5. Hızlı Doğrulama

Sunucu çalışırken yeni bir terminalde:

```bash
curl http://localhost:3000/tasks
```

Sistemde hazır bulunan 5 örnek görev JSON olarak dönmelidir.

---

## 6. Proje Yapısı

```
backendproje/
├── server.js                  Giriş noktası (sunucuyu dinlemeye alır)
├── package.json               Bağımlılıklar ve komutlar
│
├── src/
│   ├── app.js                 Express uygulaması, middleware zinciri, route bağlama
│   │
│   ├── routes/                Routing katmanı
│   │   ├── taskRoutes.js      /tasks uçları
│   │   └── reportRoutes.js    /reports uçları
│   │
│   ├── controllers/           HTTP katmanı (istek/yanıt, durum kodları)
│   │   ├── taskController.js
│   │   └── reportController.js
│   │
│   ├── services/              İş mantığı (HTTP bilmez)
│   │   ├── taskService.js     CRUD + filtreleme/arama/sayfalama/sıralama
│   │   └── reportService.js   Sayma ve özetleme
│   │
│   ├── middlewares/
│   │   ├── logger.js          ZORUNLU — istek kayıtları
│   │   ├── validateTask.js    Veri doğrulama (400 Bad Request)
│   │   ├── notFound.js        Tanımsız adresler (404)
│   │   └── errorHandler.js    Merkezi hata yakalama
│   │
│   ├── data/
│   │   ├── tasks.json         Veri deposu
│   │   └── store.js           JSON okuma/yazma
│   │
│   └── constants/
│       └── enums.js           Geçerli status ve priority değerleri
│
├── logs/
│   └── requests.log           Logger çıktısı (otomatik oluşur)
│
├── postman/
│   └── TaskFlow.postman_collection.json    21 hazır istek
│
└── docs/
    ├── 01-Proje-Tanitim-Dokumani.md
    ├── 02-Veri-Modeli.md
    ├── 03-API-Tasarim-Dokumani.md
    ├── 04-Test-Dokumantasyonu.md
    ├── 05-Kullanim-Kilavuzu.md
    └── screenshots/           Postman test ekran görüntüleri
```

---

## 7. API Uçları — Özet

### Zorunlu: Görev Yönetim Modülü (CRUD)

| Metod | Endpoint | Açıklama |
|---|---|---|
| `POST` | `/tasks` | Görev ekleme |
| `GET` | `/tasks` | Görev listeleme |
| `GET` | `/tasks/:id` | Görev detayı |
| `PUT` | `/tasks/:id` | Görev güncelleme |
| `DELETE` | `/tasks/:id` | Görev silme |

### İsteğe Bağlı: Gelişmiş API Özellikleri

| Metod | Endpoint | Açıklama |
|---|---|---|
| `GET` | `/tasks?status=completed` | Duruma göre filtreleme |
| `GET` | `/tasks?priority=high` | Önceliğe göre filtreleme |
| `GET` | `/tasks/search?keyword=backend` | Görev arama |
| `GET` | `/tasks/assignee/musa` | Kullanıcı bazlı listeleme |
| `GET` | `/tasks?page=1&limit=10` | Sayfalama |
| `GET` | `/tasks?sort=createdAt` | Sıralama |

### İsteğe Bağlı: Raporlama Servisleri

| Metod | Endpoint | Açıklama |
|---|---|---|
| `GET` | `/reports/completed` | Tamamlanan görev sayısı |
| `GET` | `/reports/pending` | Bekleyen görev sayısı |
| `GET` | `/reports/summary` | Genel sistem özeti |

> Her ucun request/response örnekleri için: [docs/03-API-Tasarim-Dokumani.md](docs/03-API-Tasarim-Dokumani.md)

---

## 8. Postman ile Test

1. Postman'i açın → **Import** → `postman/TaskFlow.postman_collection.json` dosyasını seçin.
2. Koleksiyon içindeki `baseUrl` değişkeni `http://localhost:3000` olarak hazır gelir.
3. **`1 - ZORUNLU: CRUD Islemleri`** klasöründeki istekleri **yukarıdan aşağıya sırayla** çalıştırın.
   - `1.1 Gorev Ekleme` isteği, oluşan görevin id'sini otomatik olarak `{{taskId}}` değişkenine kaydeder.
   - Detay, güncelleme ve silme istekleri bu değişkeni kullanır — id'yi elle kopyalamanıza gerek yoktur.
4. Tüm koleksiyonu tek seferde çalıştırmak için: **Run collection**.

Detaylı test senaryoları ve beklenen sonuçlar: [docs/04-Test-Dokumantasyonu.md](docs/04-Test-Dokumantasyonu.md)

---

## 9. Logger Çıktısı

Her API isteği `method`, `endpoint` ve `zaman damgası` bilgisiyle iki yere birden yazılır:

**Konsol:**
```
[2026-12-08T11:40:25.490Z] POST /tasks
[2026-12-08T11:40:25.606Z] GET /tasks/112e44a4-ec92-437a-909c-95974d0a8eed
```

**Dosya:** `logs/requests.log` (sunucu ilk isteği aldığında otomatik oluşur)

---

## 10. Veriyi Sıfırlama

Testler sırasında veri kirlenirse `src/data/tasks.json` dosyasının içeriğini boş bir dizi ile değiştirmeniz yeterlidir:

```json
[]
```

Sunucuyu yeniden başlatmaya gerek yoktur; dosya her istekte yeniden okunur.

---

## 11. Sık Karşılaşılan Sorunlar

| Sorun | Çözüm |
|---|---|
| `Error: Cannot find module 'express'` | `npm install` komutunu çalıştırmadınız. |
| `EADDRINUSE: address already in use :::3000` | 3000 portu dolu. Farklı port verin (bkz. Bölüm 4) veya portu kullanan uygulamayı kapatın. |
| POST isteği `400` dönüyor | `Content-Type: application/json` başlığını ve gövdedeki zorunlu alanları kontrol edin. |
| `GET /tasks/search` → 404 | Sunucunun çalıştığından ve adresi doğru yazdığınızdan emin olun. |
| Türkçe karakterler bozuk görünüyor | Postman yanıt panelinde **Pretty → JSON** görünümünü seçin. |
