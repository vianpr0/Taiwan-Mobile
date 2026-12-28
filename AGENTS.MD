Task

1. Create dialog window when user want to checkout or remove item from shopping cart
2. Create notifications when user add item to the shopping cart
3. Count total quantity for user's shopping cart
4. Add a search box for user to find products easier
5. Fix quantity couldn’t update by multiples

task content
This is a **simple shopping cart product display page**, including:

- Product list display
- Shopping cart functionality
  - Basic checkout (simulation)

Rule:

#### Code Structure (60%)

- Whether a framework like React or Vue is used
- Proper component separation/design
- Use of modern frontend features (e.g., hooks, composition API)
- Clear and readable code structure
- Use of state management tools (3 points)
- Custom hooks or composables (if any)
- Proper CSS organization and styling approach

#### Problem Solving & Optimization (30%)

Fix or improve the following issues:

**CSS / Layout issues:**

- Incorrect or incomplete styles

**JavaScript / Logic issues:**

- Incomplete implementation or poor optimization
- Incorrect data handling
- Code readability and structure issues

---

## Panduan Task & Goal Langkah demi Langkah (Audit `index.html`)

### Tujuan Utama (Overall Goal)

Merefactor halaman toko sederhana di [index.html](file:///h:/CODE/TAIWAN/index.html) dari kode monolitik ES5 (`var`, manipulasi DOM manual, CSS bermasalah) menjadi aplikasi frontend modern berbasis komponen (React atau Vue 3) yang:

- Memenuhi seluruh **5 Task utama** dengan UX lengkap, aman, dan aksesibel.
- Menyelesaikan semua masalah **`問題1`–`問題16`** serta bug tersembunyi pada CSS, JavaScript, dan data handling.
- Memaksimalkan penilaian rubric: **Code Structure (60%)** termasuk **state management tool (+3 poin)**, serta **Problem Solving & Optimization (30%)**.

---

### Pemetaan Audit Masalah `index.html`

| Sumber | Lokasi | Masalah yang Ditemukan | Diselesaikan di |
| --- | --- | --- | --- |
| `問題1` | L19–L25 | `.container` memakai lebar tetap `width: 1200px` (overflow di layar < 1200px) | Tahap 6 |
| `問題2` | L27–L46, L276 | `.cart-icon` memakai `float: right` tanpa clearfix pada `.header`, dan memakai `<div>` bukan `<button>` | Tahap 4 & 6 |
| `問題3` | L64–L70 | `.products-grid` terkunci `repeat(4, 1fr)` (rusak/sempit di mobile & tablet) | Tahap 6 |
| `問題4` | L251–L262 | Media query hanya `max-width: 768px`; belum ada breakpoint mobile kecil (`<= 480px`) & tablet (`<= 1024px`); `.cart-sidebar` tetap `400px` (L127–L143) | Tahap 6 |
| `問題5` | L264–L269 | Selector CSS terlalu dalam (`.container .products-grid .product-card .product-image`); SVG placeholder kurang atribut `x="50"` (L266) | Tahap 6 |
| `問題6` | L305–L308 | Polusi variabel global (`var products`, `var cart`, `var isLoading`), belum modular, belum pakai framework / state manager | Tahap 1–3 |
| `問題7` | L310–L332 | `loadProducts()` tanpa `try/catch`, tanpa state error & retry, `isLoading` tidak dipakai mencegah double fetch, `setTimeout` tidak dibersihkan | Tahap 2 |
| `問題8` | L334–L351 | `renderProducts()` query DOM berulang, pakai `innerHTML` (risiko XSS & reset DOM penuh), dan duplikat dengan `renderFilteredProducts()` (L365–L381) | Tahap 4 |
| `問題9` | L353–L381 | `searchProducts()` tidak terhubung ke `<input>` mana pun, tanpa debounce, case-sensitive `indexOf`, tanpa `.trim()`, tanpa empty state | Tahap 4 |
| `問題10` | L383–L415 | `addToCart()` tanpa notifikasi feedback, selalu menambah `1` unit, mutasi state langsung (`existingItem.quantity += 1` di L404) | Tahap 3 & 5 |
| `問題11` | L440–L479 | `updateCartDisplay()` query DOM berulang & rebuild `innerHTML` penuh; harga tidak diformat & tidak ada subtotal per item | Tahap 3 & 5 |
| `問題12` | L486–L500 | `checkout()` memakai `alert()` bawaan, tanpa dialog konfirmasi, tanpa status loading/disable (risiko double submit), tanpa error handling | Tahap 5 |
| `問題13` | L276, L293, L300, L502 | Inline `onclick` di HTML/string template alih-alih declarative event handler / event delegation | Tahap 4 & 5 |
| `問題14` | L503–L507 | Event listener `resize` tanpa debounce dan tanpa cleanup | Tahap 6 |
| `問題15` | L509–L512 | `window.addEventListener('load', ...)` memanggil `loadProducts()` tanpa error handling | Tahap 2 |
| `問題16` | L514–L529 | `document` click listener tidak dibersihkan; saat qty turun dari `1` ke `0`, `innerHTML` terganti sebelum event bubbling sehingga `e.target.closest('.cart-sidebar')` menjadi `null` dan sidebar tertutup sendiri | Tahap 5 |
| Bug tambahan | L48–L62 | `.cart-count` lebar tetap `25px × 25px` (angka `>= 100` berisiko terpotong) | Tahap 5 & 6 |
| Bug tambahan | L417–L438 | `removeFromCart()` adalah *dead code* (tidak ada tombol hapus di UI keranjang); mengurangi qty dari `1` langsung `splice` tanpa konfirmasi | Tahap 5 |
| Bug tambahan | L430 | `cart[i].quantity += change` rentan *string concatenation* & tanpa validasi integer positif / batas qty / dukungan pembaruan kelipatan | Tahap 3 & 5 |
| Bug tambahan | L318–L325, L344, L374 | Field `image` produk (`earphones.jpg`, dll.) tidak pernah dipakai; teks `"圖片載入中..."` hardcoded | Tahap 2 & 4 |
| Bug tambahan | L202–L211, L231–L242 | Tombol `.quantity-btn`, `.checkout-btn`, `.close-cart` belum memiliki state `:hover`, `:focus-visible`, `:disabled`, dan `aria-label` | Tahap 6 |

---

### Tahap 1: Setup Project & Arsitektur Framework Modern

> **Fokus Rubric:** Code Structure (60%) — framework, pemisahan komponen, fitur modern, CSS terorganisasi, dan state management (+3 poin).

- [x] **1.1** Inisialisasi project modern menggunakan **Vite** dengan **React** (Hooks + TypeScript/ES6+) atau **Vue 3** (Composition API + `<script setup>`).
- [x] **1.2** Pasang **state management tool** (+3 poin rubric): **Zustand** (atau Redux Toolkit) untuk React, atau **Pinia** untuk Vue 3.
- [x] **1.3** Susun struktur folder modular dan jelas:
  - `src/components/` (komponen UI terpisah & reusable)
  - `src/hooks/` atau `src/composables/` (custom hooks/composables)
  - `src/store/` (state global keranjang, UI/notifikasi, produk)
  - `src/services/` (mock API fetch produk & checkout)
  - `src/data/` (data katalog produk)
  - `src/utils/` (formatter harga, validator kuantitas, konstanta)
  - `src/styles/` (reset, design tokens/CSS variables, layout)
- [x] **1.4** Konfigurasi organisasi CSS (CSS Variables + CSS Modules / Scoped CSS / Tailwind) dengan palet warna, spacing, radius, shadow, dan breakpoint responsif konsisten.
- [ ] **1.5** Pastikan `index.html` lama tetap terdokumentasi/dipindahkan sebagai referensi atau diganti titik masuk aplikasi baru (`npm run dev` & `npm run build` berjalan bersih). *(Catatan: `index.html` lama sudah diarsipkan ke `legacy/index.html` dan entry point Vite baru sudah dibuat; verifikasi `npm run typecheck`, `npm run lint`, dan `npm run build` belum dijalankan.)*

**Goal Tahap 1:** Kerangka project React/Vue + state manager siap dijalankan, struktur folder modular rapi, dan sistem styling sudah terkonfigurasi tanpa error build.

---

### Tahap 2: Refactor Data Layer, Service API & Error Handling

> **Menyelesaikan:** `問題6`, `問題7`, `問題15`, serta pemanfaatan field `image` produk.

- [x] **2.1** Pindahkan array 8 produk dari `index.html` (L317–L326) ke `src/data/products.js` (atau `.ts`) dengan struktur jelas (`id`, `name`, `price`, `image`, opsional `stock`/`category`).
- [x] **2.2** Buat helper/aset fallback gambar produk (SVG placeholder valid yang sudah memperbaiki bug `x="50"` pada L266) serta penanganan `onError` pada `<img>` agar tidak pernah menampilkan teks hardcoded `"圖片載入中..."`.
- [x] **2.3** Buat service async di `src/services/productService.js`:
  - `fetchProducts({ signal })`: simulasi API dengan `Promise`, `setTimeout` yang bisa dibatalkan saat unmount (`AbortController`/cleanup), serta dukungan simulasi error.
  - `submitCheckout(items, { signal })`: simulasi API checkout dengan `try/catch`, validasi keranjang tidak kosong, serta error handling agar bisa diuji gagal & retry.
- [x] **2.4** Buat utilitas murni di `src/utils/`:
  - `formatCurrency(value)`: format `NT$ 2,999` menggunakan `Intl.NumberFormat('zh-TW')` atau `toLocaleString()`.
  - `normalizeQuantity(rawValue, { min, max })`: parse integer aman (`Number`/`parseInt` base 10), tolak `NaN`/negatif/desimal/string non-angka agar tidak terjadi *string concatenation*.
- [x] **2.5** Hilangkan seluruh variabel global `var` dan panggilan `window.addEventListener('load', ...)` tanpa error handling.

**Goal Tahap 2:** Pengambilan data & checkout terisolasi di service layer dengan `async/await`, `try/catch`, cleanup timer, serta utilitas format/validasi yang reusable.

---

### Tahap 3: State Management & Custom Hooks / Composables

> **Menyelesaikan:** `問題6`, `問題10`, `問題11`, **Task 3**, dan **Task 5** (logika data).

- [x] **3.1** Buat store produk (`useProductStore`) untuk menyimpan `products`, `status` (`idle` | `loading` | `success` | `error`), `error`, dan aksi `loadProducts()` yang mencegah duplicate fetch saat `status === 'loading'`.
- [x] **3.2** Buat store keranjang (`useCartStore`) dengan **immutable state updates** (tanpa `.push()`/`.splice()`/`+=` langsung pada objek state) dan opsional persistensi `localStorage`:
  - `items`: array `{ product, quantity }`
  - `addToCart(product, quantity = 1)`: menambah unit sesuai `quantity` (mendukung penambahan **lebih dari 1 / kelipatan** sekaligus).
  - `updateQuantity(productId, delta)`: mengubah kuantitas secara *functional/immutable* agar klik cepat/beruntun tidak kehilangan pembaruan; pastikan angka tervalidasi sebagai `number`.
  - `setQuantity(productId, nextQuantity)`: menetapkan kuantitas secara langsung (mis. ketik `5`, `10`, atau kelipatan tertentu) tanpa bug *string concatenation*.
  - `removeFromCart(productId)`: menghapus item berdasarkan `id`.
  - `clearCart()`: mengosongkan keranjang setelah checkout sukses.
- [x] **3.3** Implementasi **Task 3** lewat derived state / selector / getter:
  - `totalQuantity`: jumlah **seluruh unit** di keranjang (`sum(item.quantity)`).
  - `totalItems`: jumlah jenis produk unik (`items.length`).
  - `totalPrice`: total harga seluruh keranjang (`sum(item.price * item.quantity)`).
  - `getItemSubtotal(item)`: subtotal per baris item (`item.price * item.quantity`).
- [x] **3.4** Implementasi **Task 5** (aturan update kuantitas kelipatan):
  - Dukung perubahan dengan step custom (mis. `1`, `2`, `5`, `10`) maupun input angka langsung.
  - Jika user mengubah kuantitas menjadi `<= 0` lewat tombol `-` di qty `1` atau input `0`, picu **dialog konfirmasi hapus** (jangan langsung hapus diam-diam). *(Logika store mengembalikan `{ status: 'confirm-remove' }` tanpa menghapus item; integrasi UI dialog di Tahap 5.)*
- [x] **3.5** Buat custom hooks / composables modular:
  - `useDebounce(value, delay = 300)`
  - `useProductSearch(products)` (trim, case-insensitive, hasil tersaring + jumlah hasil)
  - `useToast()` (antrean notifikasi, auto-dismiss, cleanup timer)
  - `useConfirmDialog()` (state dialog generik untuk konfirmasi checkout & hapus item)

**Goal Tahap 3:** Seluruh state & logika bisnis (termasuk hitung total kuantitas dan update kuantitas kelipatan yang aman) berada di store + hooks/composables dengan update immutable dan tanpa mutasi langsung.

---

### Tahap 4: Komponen Katalog Produk & Fitur Pencarian (Task 4)

> **Menyelesaikan:** `問題8`, `問題9`, `問題13`, dan **Task 4**.

- [x] **4.1** Buat komponen `Header`:
  - Judul toko (`精品商店`)
  - Tombol keranjang semantik `<button>` (menggantikan `<div class="cart-icon">`) dengan `aria-label` dan badge `totalQuantity` (**Task 3**).
- [x] **4.2** Implementasi **Task 4** — komponen `SearchBar`:
  - `<input type="search">` dengan placeholder jelas, ikon cari, dan tombol **Clear (×)** saat kata kunci terisi.
  - Terapkan `useDebounce` (~250–300 ms) agar tidak memfilter/render ulang berlebihan di setiap ketikan.
  - Pencarian *case-insensitive* dan mengabaikan spasi awal/akhir (`.trim().toLowerCase()`).
  - Tampilkan jumlah hasil yang cocok dan tombol reset jika hasil kosong (`EmptyState`).
- [x] **4.3** Buat komponen `ProductGrid` & `ProductCard` (menyatukan `renderProducts()` dan `renderFilteredProducts()` yang sebelumnya duplikat, tanpa `innerHTML` maupun inline `onclick`):
  - Tampilkan gambar produk (dengan fallback SVG valid), nama produk, dan harga terformat (`NT$ 2,999`).
  - Tambahkan kontrol **pilih kuantitas** (opsional `-` / input angka / `+` atau step kelipatan) di kartu produk sebelum klik tombol tambah (**Task 5**).
  - Tombol `加入購物車` memanggil `addToCart(product, qty)` lalu memicu **toast notifikasi** (**Task 2**). *(Pemanggilan `showToast()` sudah terpasang; UI `ToastContainer` akan dirender di Tahap 5.)*
- [x] **4.4** Buat komponen state katalog: `LoadingState` (skeleton/spinner) dan `ErrorState` (pesan error + tombol **Coba Lagi**).

**Goal Tahap 4:** Katalog produk tampil rapi & aman dari XSS, pencarian produk berjalan mulus dengan debounce & empty state, serta pengguna dapat menambah 1 maupun banyak unit produk sekaligus.

---

### Tahap 5: Keranjang Belanja, Dialog Konfirmasi & Notifikasi

> **Menyelesaikan:** `問題10`, `問題11`, `問題12`, `問題16`, **Task 1**, **Task 2**, **Task 3**, dan **Task 5**.

- [x] **5.1** Buat komponen `ToastContainer` / `ToastNotification` (**Task 2**):
  - Muncul otomatis setiap kali item berhasil ditambahkan ke keranjang (menampilkan nama produk & jumlah unit yang ditambahkan).
  - Dukung juga varian `success`, `info`, dan `error` (mis. setelah item dihapus, kuantitas diperbarui, checkout sukses/gagal).
  - Dilengkapi auto-dismiss (mis. 2.5–3 detik), tombol tutup manual, dukungan multiple toast beruntun (stack/queue), serta `role="status"` / `aria-live="polite"`.
- [x] **5.2** Buat komponen `ConfirmDialog` reusable (**Task 1** — ganti semua `alert()` / `confirm()` bawaan):
  - Mendukung mode **Hapus Item**: menampilkan nama & kuantitas produk yang akan dihapus, tombol Batal & Konfirmasi Hapus.
  - Mendukung mode **Checkout**: menampilkan ringkasan pesanan (daftar/jumlah jenis produk, **total unit**, dan **total harga** terformat), tombol Batal & Konfirmasi Checkout.
  - Selama API checkout berjalan: tampilkan spinner/status loading di tombol konfirmasi dan **disable** tombol tutup/konfirmasi agar tidak terjadi *double submit*.
  - Aksesibilitas: `role="dialog"`, `aria-modal="true"`, tutup dengan tombol `Escape` (kecuali saat loading), klik backdrop, dan manajemen fokus.
- [x] **5.3** Buat komponen `CartDrawer` (sidebar keranjang) + `Backdrop` overlay:
  - Perbaiki bug **`問題16`**: jangan deteksi klik luar via `document` listener tanpa cleanup yang rentan `e.target` lepas; gunakan overlay `Backdrop` dengan `onClick` + `useEffect`/`onUnmounted` cleanup untuk listener tombol `Escape`.
  - Gunakan layout **flex column**: header (judul + total kuantitas unit + tombol tutup `<button aria-label>`) tetap di atas, daftar item scrollable di tengah, dan footer (`CartSummary` + tombol `結帳`) tetap di bawah.
  - Disable tombol `結帳` jika keranjang kosong atau sedang proses checkout.
- [x] **5.4** Buat komponen `CartItem`:
  - Thumbnail gambar produk, nama produk, harga satuan terformat, dan **subtotal baris** (`price × qty`).
  - Kontrol kuantitas (**Task 5**): tombol `-`, `<input type="number" min="1">` untuk ketik kuantitas bebas/kelipatan langsung, tombol `+`, dan opsional pilihan step (`+1` / `+5` / `+10`) dengan pembaruan akurat & tervalidasi.
  - Tombol **Hapus (`刪除`)** yang sebelumnya *dead code* di `removeFromCart()`, kini memicu `ConfirmDialog` (**Task 1**).
  - Menekan `-` saat kuantitas bernilai `1` juga memicu `ConfirmDialog` hapus (tidak langsung hilang dan tidak menutup sidebar!).
- [x] **5.5** Buat komponen `CartSummary` (**Task 3**):
  - Tampilkan **total kuantitas unit** (`共 X 件商品`), jumlah jenis produk (opsional), dan **total harga** (`NT$ X,XXX`) terformat rapi.

**Goal Tahap 5:** Seluruh alur interaksi keranjang lengkap — tambah item memunculkan toast, hapus item & checkout melewati dialog konfirmasi aksesibel dengan loading/error handling, total kuantitas tampil akurat di header & drawer, update kuantitas kelipatan berjalan mulus, dan sidebar tidak pernah tertutup sendiri secara tidak sengaja.

---

### Tahap 6: Perbaikan CSS, Responsivitas & Aksesibilitas

> **Menyelesaikan:** `問題1`, `問題2`, `問題3`, `問題4`, `問題5`, `問題14`, dan seluruh kekurangan style.

- [x] **6.1** Perbaiki **`問題1`**: ganti `width: 1200px` pada `.container` menjadi `max-width: 1200px; width: 100%; margin: 0 auto; padding: clamp(12px, 2.5vw, 24px);`.
- [x] **6.2** Perbaiki **`問題2`**: ganti `float: right` pada `.cart-icon` dengan Flexbox di `.header` (`display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;`).
- [x] **6.3** Perbaiki **`問題3` & `問題4`** (mobile-first responsive):
  - Grid produk: `1` kolom (`<= 480px`), `2` kolom (`481px–768px`), `3` kolom (`769px–1024px`), `4` kolom (`> 1024px`) — atau `repeat(auto-fill, minmax(220px, 1fr))`.
  - Sidebar keranjang: `width: min(400px, 100vw)` dengan animasi GPU `transform: translateX(100%)` → `translateX(0)` (menggantikan `right: -400px`).
  - `SearchBar` dan kontrol kartu menyesuaikan layar kecil tanpa horizontal overflow.
- [x] **6.4** Perbaiki **`問題5`**: ratakan selector CSS (tidak ada rantai 4 level `.container .products-grid .product-card .product-image`); gunakan CSS Variables (`--color-primary`, `--color-danger`, `--radius-*`, `--shadow-*`) dan perbaiki SVG placeholder (`x="50"`).
- [x] **6.5** Rapikan badge `.cart-count` agar tidak terpotong saat angka `>= 100` (`min-width: 24px; height: 24px; padding: 0 6px; border-radius: 999px;`).
- [x] **6.6** Tambahkan state interaktif lengkap (`:hover`, `:focus-visible`, `:disabled`) pada semua tombol, kartu, dan input; gunakan HTML semantik (`<header>`, `<main>`, `<section>`, `<aside>`, `<button>`).
- [x] **6.7** Selesaikan **`問題14`**: hapus listener `resize` kosong; jika benar-benar diperlukan untuk kebutuhan UI tertentu, pasang debounce dan cleanup saat unmount.

**Goal Tahap 6:** Layout responsif tanpa horizontal scroll di viewport `360px`–`1440px+`, CSS bersih & datar berbasis design tokens, kontras/state interaktif lengkap, dan navigasi keyboard berjalan baik.

---

### Tahap 7: Verifikasi, Pengujian Edge Case & Review Rubric

- [ ] **7.1** Uji **5 Task utama**:
  - Task 1: Dialog muncul & berfungsi untuk **hapus item** (tombol hapus & `-` dari qty 1) serta **checkout** (termasuk batal, konfirmasi, loading, dan gagal/retry).
  - Task 2: Notifikasi toast muncul setiap tambah item (termasuk saat klik cepat beruntun).
  - Task 3: Badge header & ringkasan keranjang selalu akurat menunjukkan total unit (termasuk nilai `>= 100`).
  - Task 4: Search box bekerja dengan debounce, case-insensitive, trim spasi, clear button, dan empty state.
  - Task 5: Kuantitas dapat ditambah/diubah dengan kelipatan/nilai bebas (mis. tambah `3`, ubah jadi `10`, step `+5`, klik `+` cepat berkali-kali) tanpa string concat, `NaN`, atau nilai negatif.
- [ ] **7.2** Uji **edge cases & keamanan**:
  - Klik `-` saat qty `1` lalu batalkan dialog → item tetap ada & **sidebar tidak tertutup**.
  - Klik `結帳` dua kali cepat saat loading → hanya 1 request yang terkirim.
  - Input qty `0`, `-2`, `abc`, atau `2.5` → tertangani aman/tervalidasi.
  - String HTML/script di nama produk (mis. `<img onerror=...>`) → dirender sebagai teks biasa (bebas XSS).
  - Refresh halaman (jika `localStorage` aktif) → isi keranjang tetap bertahan.
- [ ] **7.3** Uji responsivitas pada lebar layar **360px**, **768px**, **1024px**, dan **1440px** (cek tidak ada horizontal overflow, badge terpotong, atau sidebar keluar layar).
- [ ] **7.4** Jalankan lint & production build (`npm run build` / `npm run lint`), pastikan **0 error** dan **0 warning** di konsol browser.
- [ ] **7.5** Audit akhir terhadap rubric:
  - Code Structure (60%): framework modern, pemisahan komponen rapi, hooks/composables, kode terbaca, state manager (+3 poin), CSS terorganisasi.
  - Problem Solving & Optimization (30%): semua `問題1`–`問題16` dan bug tersembunyi telah terselesaikan.

**Goal Tahap 7:** Build produksi sukses tanpa error, seluruh 5 Task + 16 isu terverifikasi lolos uji manual/edge case, dan kode siap dipresentasikan atau dikumpulkan.

---

### Definition of Done (Ringkasan Kriteria Selesai)

- Aplikasi berjalan di React atau Vue 3 dengan state management tool (Zustand/Redux Toolkit/Pinia) dan custom hooks/composables.
- Seluruh 5 Task pada spesifikasi terpenuhi penuh tanpa memakai `alert()`/`confirm()` bawaan browser.
- Tidak ada lagi `問題1`–`問題16`, inline `onclick`, `innerHTML`, `var` global, dead code `removeFromCart()`, maupun bug penutupan sidebar saat mengurangi kuantitas.
- Tampilan responsif, rapi, dan aksesibel di mobile, tablet, serta desktop.
