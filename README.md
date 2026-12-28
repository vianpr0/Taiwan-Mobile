# 精品商店 — Shopping Cart Display Page

Aplikasi halaman katalog produk dan keranjang belanja sederhana (*mock checkout*) hasil refactor dari kode monolitik ES5 di [`legacy/index.html`](legacy/index.html) menjadi aplikasi frontend modular berbasis **React**, **TypeScript**, **Vite**, **Zustand**, dan **CSS Modules**.

---

## Fitur Utama (Sesuai Task)

| Task | Fitur | Implementasi |
| --- | --- | --- |
| **Task 1** | Dialog konfirmasi checkout & hapus item | `ConfirmDialog` aksesibel (`role="dialog"`, `aria-modal="true"`, focus trap, `Escape`, anti *double-submit*, error inline & retry) menggantikan `alert()`/`confirm()`. Dipicu saat klik `刪除`, mengurangi kuantitas hingga `<= 0`, dan klik `結帳`. |
| **Task 2** | Notifikasi saat menambah item | `ToastContainer` + `useToastStore` menampilkan antrean notifikasi (maks. 4 toast aktif, varian `success`/`info`/`error`, auto-dismiss ±2.8 detik, tombol tutup manual, `aria-live="polite"`). |
| **Task 3** | Hitung total kuantitas keranjang | Derived selector `selectTotalQuantity` (total seluruh unit), `selectTotalItems` (jenis produk unik), `selectTotalPrice` (total harga), dan `getItemSubtotal` (subtotal baris). Ditampilkan di badge `Header` (anti-terpotong saat `>= 100`), pill judul `CartDrawer`, dan `CartSummary`. |
| **Task 4** | Kotak pencarian produk | `SearchBar` dengan debounce ±280 ms (`useProductSearch` + `useDebounce`), pencarian *case-insensitive* + `.trim()`, tombol Clear (×) & pintasan `Escape`, indikator jumlah hasil, dan `EmptyState` dengan tombol reset. |
| **Task 5** | Perbaikan update kuantitas kelipatan | Pemilih kuantitas `-` / input angka / `+` di `ProductCard` untuk menambah banyak unit sekaligus, pilihan step kelipatan (`±1`, `±2`, `±5`, `±10`) dan input angka langsung di `CartItem`, validasi integer `1–999` (mencegah `NaN`, negatif, desimal, dan *string concatenation*), serta update immutable di `useCartStore`. |

Fitur pendukung lainnya:
- Persistensi keranjang otomatis di `localStorage` (`taiwan-shop-cart-v1`) dengan sanitasi data saat *hydration*.
- State katalog lengkap: `LoadingState` (skeleton responsif), `ErrorState` (pesan error + tombol `重新載入`), dan `EmptyState`.
- Ilustrasi SVG per produk tanpa error 404 serta fallback `onError` untuk URL gambar eksternal.
- Responsif untuk mobile (`<= 480px`, 1 kolom), tablet (`<= 768px`, 2 kolom), tablet lanskap (`<= 1024px`, 3 kolom), dan desktop (`> 1024px`, 4 kolom), dengan `CartDrawer` `min(420px, 100vw)`.
- Aksesibilitas: *skip link*, HTML semantik (`<header>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<button>`), kontras WCAG AA, *focus ring* tidak terpotong, dukungan `prefers-reduced-motion`.

---

## Tech Stack

- **Framework:** React 19 + TypeScript (strict mode)
- **Build Tool:** Vite
- **State Management:** Zustand (dengan middleware `persist`)
- **Styling:** CSS Variables (`tokens.css`) + CSS Modules (selector datar, mobile-first)
- **Icons:** SVG inline ringan tanpa dependensi eksternal (`src/components/Icons.tsx`)
- **Linting:** ESLint 9 + `typescript-eslint` + `eslint-plugin-react-hooks`

---

## Struktur Folder

```text
├── legacy/
│   └── index.html                 # Arsip versi monolitik ES5 (referensi 問題1–問題16)
├── src/
│   ├── components/
│   │   ├── Header.tsx             # Judul toko & tombol keranjang + badge total unit
│   │   ├── SearchBar.tsx          # Input pencarian, debounce indicator, tombol Clear
│   │   ├── ProductGrid.tsx        # Grid katalog produk responsif
│   │   ├── ProductCard.tsx        # Kartu produk, fallback gambar, pemilih kuantitas & tambah
│   │   ├── CatalogStates.tsx      # LoadingState, ErrorState, EmptyState
│   │   ├── CartDrawer.tsx         # Sidebar keranjang, backdrop overlay, pemilih step ±
│   │   ├── CartItem.tsx           # Baris item, subtotal, kontrol kelipatan & tombol 刪除
│   │   ├── CartSummary.tsx        # Ringkasan jenis, total unit, total harga & tombol 結帳
│   │   ├── ConfirmDialog.tsx      # Modal konfirmasi reusable (hapus & checkout)
│   │   ├── ToastContainer.tsx     # Stack notifikasi toast
│   │   ├── Icons.tsx              # Kumpulan ikon SVG inline
│   │   └── index.ts               # Barrel export komponen
│   ├── data/
│   │   └── products.ts            # Data 8 produk katalog
│   ├── hooks/
│   │   ├── useDebounce.ts         # Debounce nilai generik + cleanup timer
│   │   ├── useProductSearch.ts    # Filter produk case-insensitive + trim + debounce
│   │   ├── useToast.ts            # Wrapper reaktif untuk antrean toast global
│   │   ├── useConfirmDialog.ts    # State dialog async, error state & anti double-submit
│   │   └── index.ts
│   ├── services/
│   │   └── productService.ts      # Simulasi API fetchProducts & submitCheckout
│   ├── store/
│   │   ├── useProductStore.ts     # State katalog, anti-duplicate fetch & request guard
│   │   ├── useCartStore.ts        # State keranjang immutable + persist + derived selectors
│   │   ├── useToastStore.ts       # Antrean toast global + manajemen/cleanup timer
│   │   └── index.ts
│   ├── styles/
│   │   ├── tokens.css             # Design tokens (warna, spacing, radius, shadow, z-index)
│   │   └── global.css             # Reset CSS, focus-visible, .app-container, .skip-link
│   ├── types/
│   │   └── shop.ts                # Definisi tipe domain TypeScript
│   ├── utils/
│   │   ├── formatCurrency.ts      # Format mata uang NT$ (Intl.NumberFormat zh-TW)
│   │   ├── quantity.ts            # Validasi & kalkulasi integer kuantitas aman
│   │   └── imagePlaceholder.ts    # Resolver ilustrasi produk & fallback SVG aman XML
│   ├── App.tsx                    # Orkestrasi katalog, pencarian, drawer, dialog & toast
│   └── main.tsx                   # Entry point React
├── AGENTS.MD                      # Spesifikasi, rubric & checklist tahap pengerjaan
└── package.json
```

---

## Fungsi Program per Modul

### 1. Data, Service & Utilitas
- **`src/data/products.ts`**: Menyimpan 8 data produk (`id`, `name`, `price`, `image`) hasil migrasi dari `legacy/index.html`.
- **`src/services/productService.ts`**:
  - `fetchProducts({ signal, delayMs, shouldFail })`: mensimulasikan pengambilan katalog async dengan pembatalan `AbortSignal` dan cleanup `setTimeout`.
  - `submitCheckout(items, { signal, delayMs, shouldFail })`: memvalidasi keranjang tidak kosong dan kuantitas valid sebelum mengembalikan `orderId`, `totalQuantity`, `totalPrice`, dan `submittedAt`.
- **`src/utils/quantity.ts`**:
  - `parseQuantityInput(raw)`: hanya menerima integer aman (`^[+-]?\d+$`), menolak `NaN`, desimal, string kosong, dan teks non-angka.
  - `normalizeQuantity(raw, options)` & `normalizeStep(raw)`: memastikan kuantitas/step selalu berada di rentang valid (`1–999`).
  - `computeNextQuantity(current, delta, max)`: menghitung perubahan integer dan memberi sinyal `shouldConfirmRemove: true` jika hasil `<= 0`.
- **`src/utils/formatCurrency.ts`**: `formatCurrency(value)` memformat harga menjadi `NT$ 2,999`.
- **`src/utils/imagePlaceholder.ts`**: `resolveProductImage(product)` menampilkan ilustrasi SVG sesuai nama file produk (atau URL eksternal bila valid), dan `createProductPlaceholderDataUri(label)` menjadi fallback aman (memperbaiki bug atribut `x="50"` pada SVG legacy serta meng-escape karakter XML).

### 2. Store (Zustand) & Custom Hooks
- **`useProductStore`**: Mengelola `products`, `status` (`idle | loading | success | error`), `error`, dan `loadProducts()`. Mencegah fetch ganda dan aman terhadap double-mount React `StrictMode` lewat pengecekan `activeRequestId` dan `activeSignal?.aborted`.
- **`useCartStore`**: Mengelola `items`, `isOpen`, dan `selectedStep` secara **immutable**, plus aksi `addToCart`, `updateQuantity`, `setQuantity`, `removeFromCart`, `clearCart`, `setSelectedStep`, `openCart`, `closeCart`, `toggleCart`. Saat `updateQuantity` / `setQuantity` menghasilkan `<= 0`, item tidak langsung dihapus melainkan mengembalikan `{ status: 'confirm-remove' }`.
- **`useToastStore` & `useToast`**: Antrean toast global (maksimal 4 aktif) yang membersihkan `setTimeout` saat toast ditutup atau dibuang.
- **`useDebounce`**: Menunda pembaruan nilai pencarian hingga user berhenti mengetik (default 300 ms, dipakai 280 ms di `useProductSearch`).
- **`useProductSearch`**: Menyaring katalog secara *case-insensitive* tanpa spasi tepi dan menyediakan `resultCount`, `totalCount`, `isFiltering`, `isDebouncing`, dan `clearQuery`.
- **`useConfirmDialog`**: Mengelola dialog konfirmasi generik dengan dukungan aksi `async`, `try/catch`, `inFlightRef` (anti *double-submit*), penguncian penutupan saat loading, dan guard `isMountedRef`.

---

## Perbaikan dari Versi Legacy (`legacy/index.html`)

- **CSS & Layout (`問題1`–`問題5`):** mengganti `width: 1200px` ke `max-width`, mengganti `float: right` ke Flexbox, menambahkan breakpoint mobile kecil/tablet/desktop (`1/2/3/4` kolom), memperbaiki lebar `CartDrawer` & animasi `transform: translateX()`, meratakan selector CSS dengan CSS Modules & design tokens, serta memperbaiki badge angka `>= 100`.
- **Logika & Struktur (`問題6`–`問題16`):** menghapus variabel global `var`, menambahkan `try/catch` + `AbortController` + retry state, menghapus `innerHTML` (bebas XSS) & inline `onclick`, menyatukan duplikasi render katalog, menghubungkan pencarian ke `<input>` ber-debounce, menambahkan toast & dialog konfirmasi, menghidupkan tombol hapus (`removeFromCart`), menghapus listener `resize` kosong, dan memperbaiki bug sidebar tertutup sendiri saat mengurangi qty dari `1` ke `0` (via `Backdrop` overlay + cleanup `keydown`).

---

## Cara Menjalankan

```powershell
# Instal dependensi
npm install

# Jalankan server development
npm run dev

# Cek TypeScript, ESLint, dan build produksi
npm run typecheck
npm run lint
npm run build

# Pratinjau hasil build produksi
npm run preview
```

### Simulasi Error & Retry (Pengujian Opsional)
Untuk menguji tampilan gagal dan tombol coba lagi pada katalog maupun checkout, ubah sementara nilai default `shouldFail = false` menjadi `true` pada `fetchProducts` atau `submitCheckout` di [`src/services/productService.ts`](src/services/productService.ts), lalu kembalikan ke `false` setelah selesai diuji.

---

## Skenario Pengujian Singkat

1. **Dialog & pembatalan:** klik `刪除` atau tekan `-` saat qty `1`, lalu pilih `保留商品` → item tetap ada dan `CartDrawer` tetap terbuka.
2. **Checkout aman:** buka dialog `結帳`, tekan tombol konfirmasi/backdrop/`Escape` saat `處理中...` → hanya 1 request berjalan dan dialog terkunci sampai selesai.
3. **Notifikasi & badge:** tambah produk berkali-kali hingga total unit `>= 100` → toast bertumpuk normal dan badge tidak terpotong.
4. **Pencarian & XSS:** cari `"  usb  "` (debounce & case-insensitive), lalu coba `<img src=x onerror=alert(1)>` → tampil sebagai teks biasa tanpa eksekusi skrip.
5. **Kuantitas kelipatan & edge case:** tambah `5` dari `ProductCard`, ubah step ke `±5`/`±10` di `CartDrawer`, ketik `0`/`-2`/`abc`/`2.5`/`1200` → validasi/konfirmasi/clamp (`999`) bekerja aman.
6. **Persistensi:** refresh halaman → isi keranjang tetap tersimpan dari `localStorage`.
7. **Responsivitas:** cek viewport `360px`, `768px`, `1024px`, dan `1440px` tanpa *horizontal scroll*.
