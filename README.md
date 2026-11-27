# SmartMarket — Smart Product Catalog & AI Shopping Assistant

Aplikasi web katalog produk elektronik berbasis **Spring Boot**, **Hibernate ORM (H2 In-Memory)**, dan **Spring AI (Google Gemini)**. Aplikasi ini menyediakan REST API sekaligus antarmuka web *marketplace* statis (**SmartMarket**) untuk menjelajahi katalog, membuat deskripsi produk secara otomatis dengan AI, dan mendapatkan rekomendasi belanja berdasarkan data katalog aktual.

---

## Tech Stack

- **Backend:** Java, Spring Boot 4.2.0, Spring Web MVC, Spring Data JPA (Hibernate)
- **AI Integration:** Spring AI (OpenAI-compatible endpoint ke Google Gemini API)
- **Database:** H2 In-Memory Database (`smartcatalogdb`)
- **Frontend:** Vanilla HTML5, CSS3, ES6 JavaScript (`src/main/resources/static/`)
- **Build Tool:** Maven Wrapper (`mvnw` / `mvnw.cmd`) — tidak perlu install Maven terpisah

---

## Prasyarat

Sebelum menjalankan proyek ini, pastikan perangkatmu sudah memiliki:

1. **JDK** sesuai konfigurasi `<java.version>` pada `pom.xml` (proyek ini telah diuji berjalan pada Java 25).
2. **Git** untuk menyalin repositori.
3. **Google Gemini API Key** yang aktif dari [Google AI Studio](https://aistudio.google.com/apikey).
4. **Koneksi internet** (diperlukan saat pertama kali mengunduh dependensi Maven dan saat memanggil API Gemini).

---

## Cara Menjalankan Aplikasi

### 1. Clone Repositori
```bash
git clone <https://github.com/ADSEGroup10/smartmarket.git>
cd smart-catalog
```

### 2. Set Environment Variable `GEMINI_API_KEY`
Proyek ini **tidak menyimpan API Key di dalam kode** demi keamanan. Kamu wajib mengatur *environment variable* `GEMINI_API_KEY` di terminal yang sama sebelum menyalakan server. Untuk mendapatkan `GEMINI API KEY` dapat mengunjungi [Gemini API Keys](https://aistudio.google.com/api-keys) lalu pilih "Create API key". Nanti langsung saja copy dan paste di prompt dibawah dan input prompt di Terminal VSCode projek.

**Windows (PowerShell):**
```powershell
$env:GEMINI_API_KEY = "TEMPEL_API_KEY_GEMINI_KAMU_DISINI"
```
*(Opsional — cek cepat tanpa menampilkan key, pastikan `ws=False` dan `len` tidak 0):*
```powershell
"len=$($env:GEMINI_API_KEY.Length) ws=$([bool]($env:GEMINI_API_KEY -match '\s'))"
```

**Windows (Command Prompt / CMD):**
```cmd
set GEMINI_API_KEY=TEMPEL_API_KEY_GEMINI_KAMU_DISINI
```

**macOS / Linux (Bash / Zsh):**
```bash
export GEMINI_API_KEY="TEMPEL_API_KEY_GEMINI_KAMU_DISINI"
```

### 3. Jalankan Server Spring Boot
Jalankan perintah berikut **di terminal yang sama** dengan langkah 2:

**Windows (PowerShell / CMD):**
```powershell
.\mvnw.cmd clean spring-boot:run
```

**macOS / Linux:**
```bash
chmod +x mvnw
./mvnw clean spring-boot:run
```

Tunggu hingga muncul log berikut di terminal:
```text
Tomcat started on port 9090 (http) with context path '/'
Started SmartCatalogApplication
```

---

## Cara Mengakses Aplikasi

Setelah server berjalan di port **`9090`**:

| Layanan | URL | Keterangan |
| :--- | :--- | :--- |
| **Web UI Marketplace** | `http://localhost:9090/` | Tampilan katalog, tambah produk auto-AI, AI Shopping Assistant, & riwayat log |
| **H2 Database Console** | `http://localhost:9090/h2-console` | Antarmuka database in-memory |
| **REST API Base URL** | `http://localhost:9090/api` | Endpoint JSON untuk pengujian Postman / Thunder Client |

### Kredensial H2 Console
- **JDBC URL:** `jdbc:h2:mem:smartcatalogdb`
- **User Name:** `sa`
- **Password:** *(kosongkan)*

Tabel yang otomatis dibuat oleh Hibernate: `CATEGORIES`, `PRODUCTS` (berisi 10 data awal dari `data.sql`), dan `SEARCH_LOGS`.

---

## Daftar Endpoint API

Dokumentasi lengkap tersedia di `docs/API_CONTRACT.md`. Ringkasan 4 endpoint utama:

1. **Ambil Semua Produk**
   - `GET http://localhost:9090/api/products`
2. **Tambah Produk Baru (+ Auto Deskripsi AI)**
   - `POST http://localhost:9090/api/products`
   - Header: `Content-Type: application/json`
   - Contoh Body:
```json
{
  "name": "MacBook Air M2",
  "price": 14999000,
  "specs": "Apple M2 8-core, RAM 8GB, SSD 256GB, Layar 13.6 inch Liquid Retina",
  "categoryId": 1
}
```
3. **Rekomendasi Belanja AI**
   - `GET http://localhost:9090/api/ai/recommend?query=Rekomendasi laptop untuk kuliah di bawah 10 juta`
4. **Riwayat Pencarian & Jawaban AI**
   - `GET http://localhost:9090/api/ai/logs`

---

## Troubleshooting

- **`Port 9090 was already in use`**
  Ada aplikasi atau proses Java lama yang masih memakai port `9090`. Matikan proses Java yang masih berjalan, atau ubah `server.port=9090` di `src/main/resources/application.properties` ke port kosong lain (misalnya `9091`).
- **Katalog produk tampil, tetapi fitur AI mengembalikan error `500`**
  - Pastikan `$env:GEMINI_API_KEY` / `export GEMINI_API_KEY` dijalankan **di sesi terminal yang sama** sebelum `mvnw spring-boot:run` (jangan jalankan server lewat tombol Run IDE jika environment variable belum diatur di konfigurasi IDE).
  - Pastikan nilai API Key tidak mengandung spasi, baris baru, atau tanda kutip berlebih, serta masih memiliki kuota aktif di Google AI Studio.
- **Data produk baru / riwayat AI hilang setelah restart**
  Ini perilaku normal karena aplikasi menggunakan H2 *in-memory database*. Setiap kali server dimatikan dan dijalankan ulang, database akan kembali ke 10 data awal dari `data.sql`.