# Kullanım Kılavuzu

TASKFLOW API'nin bir istemci uygulamaya nasıl entegre edileceğine dair adım adım rehber.

---

## 1. Başlangıç

### 1.1 API'yi Çalıştırma

```bash
npm install
npm start
```

API varsayılan olarak `http://localhost:3000` adresinde yayına başlar.

### 1.2 Bağlantıyı Doğrulama

```bash
curl http://localhost:3000/
```

`success: true` içeren bir yanıt alıyorsanız API hazırdır.

### 1.3 Temel Kurallar

| Kural | Açıklama |
|---|---|
| **Protokol** | HTTP |
| **Veri formatı** | JSON (istek ve yanıt) |
| **Başlık** | Gövde gönderen isteklerde `Content-Type: application/json` zorunludur |
| **Kimlik doğrulama** | Yoktur — API açıktır |
| **Karakter seti** | UTF-8 (Türkçe karakterler desteklenir) |

---

## 2. Yanıtları Okuma

Her yanıt aynı iskeleti kullanır. İstemci tarafında önce `success` alanını kontrol edin:

```js
const response = await fetch('http://localhost:3000/tasks');
const result = await response.json();

if (result.success) {
  console.log(result.data);      // görev dizisi
} else {
  console.error(result.message); // hata açıklaması
}
```

| Alan | Ne zaman var | Açıklama |
|---|---|---|
| `success` | Her zaman | İşlem başarılı mı |
| `message` | Her zaman | Açıklama metni |
| `data` | Başarılı isteklerde | Asıl veri |
| `count` | Liste uçlarında | Bu yanıtta dönen kayıt sayısı |
| `total` | Liste uçlarında | Filtre sonrası toplam kayıt sayısı |
| `pagination` | `page`/`limit` kullanıldığında | Sayfa bilgisi |
| `errors` | Doğrulama hatalarında | Hata mesajı listesi |

---

## 3. Adım Adım Entegrasyon

### Adım 1 — Görevleri Listeleme

En temel işlem. Uygulama açıldığında görev listesini çekin.

**fetch ile:**
```js
async function getTasks() {
  const res = await fetch('http://localhost:3000/tasks');
  const result = await res.json();
  return result.data;
}
```

**curl ile:**
```bash
curl http://localhost:3000/tasks
```

---

### Adım 2 — Yeni Görev Oluşturma

Zorunlu alanlar: `title`, `description`, `priority`, `assignee`.

```js
async function createTask(task) {
  const res = await fetch('http://localhost:3000/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task)
  });

  const result = await res.json();

  // Doğrulama hatası kontrolü
  if (res.status === 400) {
    // result.errors -> hata mesajı dizisi, formda gösterilebilir
    throw new Error(result.errors.join('\n'));
  }

  return result.data; // oluşturulan görev
}

// Kullanım
const yeniGorev = await createTask({
  title: 'Yeni özellik geliştirilecek',
  description: 'Kullanıcı profil sayfası eklenecek.',
  priority: 'high',
  assignee: 'musa'
});

console.log(yeniGorev.id); // sonraki işlemler için saklayın
```

**curl ile:**
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Yeni özellik","description":"Profil sayfası eklenecek.","priority":"high","assignee":"musa"}'
```

> **İpucu:** `status` alanını göndermezseniz görev otomatik olarak `"pending"` durumunda oluşturulur.

---

### Adım 3 — Tek Bir Görevi Getirme

```js
async function getTask(id) {
  const res = await fetch(`http://localhost:3000/tasks/${id}`);

  if (res.status === 404) {
    return null; // görev bulunamadı
  }

  const result = await res.json();
  return result.data;
}
```

---

### Adım 4 — Görev Güncelleme

`PUT` isteği gönderirken **tüm zorunlu alanları** birlikte gönderin; validation middleware hepsini kontrol eder.

```js
async function updateTask(id, task) {
  const res = await fetch(`http://localhost:3000/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task)
  });

  if (res.status === 404) return null;

  const result = await res.json();
  return result.data;
}

// Örnek: bir görevi "tamamlandı" yapma
await updateTask(gorevId, {
  title: mevcutGorev.title,
  description: mevcutGorev.description,
  priority: mevcutGorev.priority,
  assignee: mevcutGorev.assignee,
  status: 'completed'      // değişen alan
});
```

> `id` ve `createdAt` alanlarını göndermenize gerek yoktur; gönderseniz bile sistem bunları korur.

---

### Adım 5 — Görev Silme

```js
async function deleteTask(id) {
  const res = await fetch(`http://localhost:3000/tasks/${id}`, {
    method: 'DELETE'
  });

  return res.status === 200;
}
```

---

## 4. Liste Uçlarını Verimli Kullanma

### 4.1 Filtreleme

```js
// Sadece tamamlanmış görevler
fetch('http://localhost:3000/tasks?status=completed');

// Sadece yüksek öncelikli görevler
fetch('http://localhost:3000/tasks?priority=high');
```

### 4.2 Sayfalama

Görev sayısı arttığında tüm listeyi çekmek yerine sayfalayın:

```js
async function getTasksPaged(page = 1, limit = 10) {
  const res = await fetch(
    `http://localhost:3000/tasks?page=${page}&limit=${limit}`
  );
  const result = await res.json();

  return {
    tasks: result.data,
    currentPage: result.pagination.page,
    totalPages: result.pagination.totalPages,
    totalCount: result.pagination.total
  };
}
```

### 4.3 Parametreleri Birleştirme

Filtreleme, sıralama ve sayfalama aynı istekte kullanılabilir:

```js
const params = new URLSearchParams({
  status: 'pending',
  priority: 'high',
  sort: 'createdAt',
  page: '1',
  limit: '20'
});

fetch(`http://localhost:3000/tasks?${params}`);
```

**İşlem sırası:** `FİLTRELE → SIRALA → SAYFALA`
`total` alanı sayfalamadan önceki (filtre sonrası) sayıyı verir — sayfa sayısını hesaplarken bunu kullanın.

### 4.4 Arama

```js
async function searchTasks(keyword) {
  const res = await fetch(
    `http://localhost:3000/tasks/search?keyword=${encodeURIComponent(keyword)}`
  );
  const result = await res.json();
  return result.data;
}
```

> `keyword` boş gönderilirse API `400` döner. İstemci tarafında boş aramayı engelleyin.

### 4.5 Kullanıcının Görevleri

```js
async function getUserTasks(assignee) {
  const res = await fetch(
    `http://localhost:3000/tasks/assignee/${encodeURIComponent(assignee)}`
  );
  const result = await res.json();
  return result.data; // kayıt yoksa boş dizi döner
}
```

---

## 5. Raporları Kullanma

Bir yönetici paneli (dashboard) için özet uç tek istekte tüm istatistikleri verir:

```js
async function getDashboardData() {
  const res = await fetch('http://localhost:3000/reports/summary');
  const result = await res.json();
  return result.data;
}

const ozet = await getDashboardData();

console.log('Toplam görev     :', ozet.totalTasks);
console.log('Bekleyen         :', ozet.byStatus.pending);
console.log('Devam eden       :', ozet.byStatus['in-progress']);
console.log('Tamamlanan       :', ozet.byStatus.completed);
console.log('Tamamlanma oranı :', ozet.completionRate);
```

Yalnızca bir duruma ait listeye ihtiyaç varsa:

```js
fetch('http://localhost:3000/reports/completed');  // tamamlananlar
fetch('http://localhost:3000/reports/pending');    // bekleyenler
```

---

## 6. Hata Yönetimi

### 6.1 Önerilen Yaklaşım

```js
async function apiRequest(url, options = {}) {
  const res = await fetch(url, options);
  const result = await res.json();

  switch (res.status) {
    case 200:
    case 201:
      return result.data;

    case 400:
      // Doğrulama hatası — kullanıcıya hangi alanın hatalı olduğunu göster
      throw new ValidationError(result.errors || [result.message]);

    case 404:
      // Kayıt veya adres bulunamadı
      return null;

    default:
      throw new Error(result.message || 'Bilinmeyen hata');
  }
}
```

### 6.2 Doğrulama Hatalarını Formda Gösterme

`400` yanıtındaki `errors` dizisi, kullanıcıya doğrudan gösterilebilecek Türkçe mesajlar içerir:

```json
{
  "success": false,
  "message": "Gönderilen veri geçersiz. Lütfen hataları düzeltip tekrar deneyin.",
  "errors": [
    "'title' alanı zorunludur ve boş bırakılamaz.",
    "'priority' şu değerlerden biri olmalıdır: low, medium, high"
  ]
}
```

```js
catch (err) {
  if (err instanceof ValidationError) {
    err.messages.forEach(msg => showFormError(msg));
  }
}
```

### 6.3 Durum Kodu Özeti

| Kod | İstemci ne yapmalı |
|---|---|
| `200` | Veriyi işle |
| `201` | Yeni kaydı listeye ekle |
| `400` | `errors` dizisini kullanıcıya göster, isteği tekrar gönderme |
| `404` | "Kayıt bulunamadı" mesajı göster |
| `500` | Daha sonra tekrar denemesini iste |

---

## 7. Geçerli Değerler

İstemci tarafındaki açılır listeleri (dropdown) bu değerlerle doldurun:

```js
const DURUMLAR = [
  { value: 'pending',     label: 'Beklemede' },
  { value: 'in-progress', label: 'Devam Ediyor' },
  { value: 'completed',   label: 'Tamamlandı' }
];

const ONCELIKLER = [
  { value: 'low',    label: 'Düşük' },
  { value: 'medium', label: 'Orta' },
  { value: 'high',   label: 'Yüksek' }
];
```

Bu değerler API tarafında `src/constants/enums.js` dosyasında tanımlıdır. Listeye uymayan bir değer gönderilirse `400 Bad Request` alırsınız.

### Alan Kısıtları

| Alan | Kısıt |
|---|---|
| `title` | 3–100 karakter |
| `description` | 5–500 karakter |
| `assignee` | En az 2 karakter |

Form doğrulamasını istemci tarafında da uygularsanız kullanıcı gereksiz istek göndermez.

---

## 8. Tam Örnek: Basit Görev Listesi

```js
const API = 'http://localhost:3000';

// 1) Görevleri çek ve ekrana bas
async function listele() {
  const res = await fetch(`${API}/tasks?sort=createdAt`);
  const { data } = await res.json();

  data.forEach(task => {
    console.log(`[${task.status}] ${task.title} — ${task.assignee}`);
  });
}

// 2) Yeni görev ekle
async function ekle() {
  const res = await fetch(`${API}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Rapor hazırlanacak',
      description: 'Aylık ilerleme raporu yazılacak.',
      priority: 'medium',
      assignee: 'elif'
    })
  });

  const result = await res.json();

  if (!result.success) {
    console.error('Hata:', result.errors);
    return;
  }

  console.log('Eklendi:', result.data.id);
  return result.data.id;
}

// 3) Görevi tamamlandı olarak işaretle
async function tamamla(id) {
  const mevcut = await (await fetch(`${API}/tasks/${id}`)).json();

  await fetch(`${API}/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...mevcut.data, status: 'completed' })
  });
}

// 4) Özet raporu göster
async function ozet() {
  const res = await fetch(`${API}/reports/summary`);
  const { data } = await res.json();
  console.log(`${data.totalTasks} görevin ${data.completionRate}'ı tamamlandı.`);
}

// Akış
await listele();
const id = await ekle();
await tamamla(id);
await ozet();
```

---

## 9. Sık Sorulanlar

**Portu nasıl değiştiririm?**
`PORT` ortam değişkenini tanımlayın: `PORT=5000 npm start` (Windows PowerShell: `$env:PORT=5000; npm start`)

**Verileri nerede saklıyor?**
`src/data/tasks.json` dosyasında. Veritabanı kurulumu gerekmez.

**Verileri sıfırlayabilir miyim?**
Evet. `src/data/tasks.json` içeriğini `[]` yapın. Sunucuyu yeniden başlatmanıza gerek yoktur.

**Kimlik doğrulama var mı?**
Hayır. API açıktır ve yalnızca yerel geliştirme için tasarlanmıştır.

**Aynı anda birden fazla istek gönderebilir miyim?**
Veri dosyası her istekte baştan okunup yazıldığı için, aynı anda gönderilen yazma isteklerinde (POST/PUT/DELETE) son yazan kazanır. Bu, eğitim projesi kapsamında bilinçli bir sadeleştirmedir.

**İstek kayıtlarını nerede görürüm?**
Sunucu konsolunda ve `logs/requests.log` dosyasında.
