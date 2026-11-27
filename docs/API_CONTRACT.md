# API Contract
## Smart Product Catalog & AI Shopping Assistant

Base URL: `http://localhost:9090`

### Format objek produk

```json
{
  "id": 1,
  "name": "Smartphone X",
  "price": 4500000,
  "specs": "RAM 8 GB, penyimpanan 256 GB, kamera 50 MP",
  "aiGeneratedDescription": "Nikmati performa cepat dan ruang penyimpanan luas untuk aktivitas harian Anda.",
  "category": {
    "id": 2,
    "name": "Smartphone"
  }
}
```

## 1. Mengambil seluruh produk

**Method:** `GET`  
**Endpoint:** `/api/products`  
**Request body:** Tidak ada

### Respons sukses — `200 OK`

```json
[
  {
    "id": 1,
    "name": "Smartphone X",
    "price": 4500000,
    "specs": "RAM 8 GB, penyimpanan 256 GB, kamera 50 MP",
    "aiGeneratedDescription": "Nikmati performa cepat dan ruang penyimpanan luas untuk aktivitas harian Anda.",
    "category": {
      "id": 2,
      "name": "Smartphone"
    }
  }
]
```

Jika belum ada produk, respons tetap `200 OK` dengan array kosong:

```json
[]
```

### Respons gagal — `500 Internal Server Error`

```json
{
  "timestamp": "2026-11-24T10:15:30",
  "status": 500,
  "error": "Internal Server Error",
  "message": "Terjadi kesalahan pada server."
}
```

## 2. Membuat produk dengan deskripsi AI

**Method:** `POST`  
**Endpoint:** `/api/products`  
**Content-Type:** `application/json`

### Request body

```json
{
  "name": "Smartphone X",
  "price": 4500000,
  "specs": "RAM 8 GB, penyimpanan 256 GB, kamera 50 MP",
  "categoryId": 2
}
```

`name`, `price`, dan `categoryId` wajib diisi. `specs` dapat berisi maksimal 1000 karakter. `aiGeneratedDescription` dibuat otomatis oleh sistem dan tidak dikirim dalam request.

### Respons sukses — `201 Created`

```json
{
  "id": 1,
  "name": "Smartphone X",
  "price": 4500000,
  "specs": "RAM 8 GB, penyimpanan 256 GB, kamera 50 MP",
  "aiGeneratedDescription": "Nikmati performa cepat dan ruang penyimpanan luas untuk aktivitas harian Anda.",
  "category": {
    "id": 2,
    "name": "Smartphone"
  }
}
```

### Respons gagal — `400 Bad Request`

Dikembalikan jika input tidak valid, misalnya nama produk kosong atau spesifikasi melebihi batas panjang.

```json
{
  "timestamp": "2026-11-24T10:15:30",
  "status": 400,
  "error": "Bad Request",
  "message": "Field name wajib diisi."
}
```

### Respons gagal — `404 Not Found`

Dikembalikan jika kategori dengan `categoryId` yang dikirim tidak ditemukan.

```json
{
  "timestamp": "2026-11-24T10:15:30",
  "status": 404,
  "error": "Not Found",
  "message": "Kategori dengan ID 2 tidak ditemukan."
}
```

### Respons gagal — `500 Internal Server Error`

Dikembalikan jika terjadi kesalahan server atau kegagalan saat menghubungi layanan AI.

```json
{
  "timestamp": "2026-11-24T10:15:30",
  "status": 500,
  "error": "Internal Server Error",
  "message": "Produk gagal dibuat."
}
```

## 3. Meminta rekomendasi produk

**Method:** `GET`  
**Endpoint:** `/api/ai/recommend`  
**Request body:** Tidak ada

### Query parameter

| Parameter | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `query` | String | Ya | Pertanyaan atau kebutuhan pembeli dalam bahasa alami |

### Contoh request

```http
GET /api/ai/recommend?query=Smartphone%20untuk%20fotografi%20di%20bawah%205%20juta
```

### Respons sukses — `200 OK`

```json
{
  "query": "Smartphone untuk fotografi di bawah 5 juta",
  "recommendation": "Smartphone X dapat menjadi pilihan karena memiliki kamera 50 MP dan harganya di bawah Rp5 juta."
}
```

Pertanyaan dan jawaban AI disimpan ke tabel `search_logs`.

### Respons gagal — `400 Bad Request`

Dikembalikan jika parameter `query` kosong atau tidak disertakan.

```json
{
  "timestamp": "2026-11-24T10:15:30",
  "status": 400,
  "error": "Bad Request",
  "message": "Query wajib diisi."
}
```

### Respons gagal — `500 Internal Server Error`

```json
{
  "timestamp": "2026-11-24T10:15:30",
  "status": 500,
  "error": "Internal Server Error",
  "message": "Rekomendasi gagal dibuat."
}
```

## 4. Mengambil riwayat pencarian AI

**Method:** `GET`  
**Endpoint:** `/api/ai/logs`  
**Request body:** Tidak ada

### Respons sukses — `200 OK`

```json
[
  {
    "id": 1,
    "userQuery": "Smartphone untuk fotografi di bawah 5 juta",
    "aiResponse": "Smartphone X dapat menjadi pilihan karena memiliki kamera 50 MP dan harganya di bawah Rp5 juta.",
    "createdAt": "2026-11-24T10:15:30"
  }
]
```

Jika belum ada riwayat pencarian, respons berupa array kosong:

```json
[]
```

### Respons gagal — `500 Internal Server Error`

```json
{
  "timestamp": "2026-11-24T10:15:30",
  "status": 500,
  "error": "Internal Server Error",
  "message": "Riwayat pencarian gagal diambil."
}
```

## Ringkasan endpoint

| Method | Endpoint | Fungsi | Status sukses |
|---|---|---|---|
| `GET` | `/api/products` | Mengambil seluruh produk | `200 OK` |
| `POST` | `/api/products` | Membuat produk dan deskripsi AI | `201 Created` |
| `GET` | `/api/ai/recommend?query={text}` | Meminta rekomendasi produk | `200 OK` |
| `GET` | `/api/ai/logs` | Mengambil riwayat pencarian AI | `200 OK` |