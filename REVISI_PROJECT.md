# Catatan Revisi HiFive Inventory

## Arah sistem
Sistem diarahkan menjadi aplikasi manajemen dan transaksi minimarket dengan tiga peran utama: Admin, Kasir, dan Gudang.

## Hak akses menu
- **Admin:** Dashboard, seluruh Master Data, seluruh Operasional, Pengguna, dan Pengaturan.
- **Gudang:** Dashboard, Barang, Kategori, Supplier, Gudang, Barang Masuk, Penyesuaian Stok, Riwayat Stok, dan Pengaturan.
- **Kasir:** Dashboard, Kasir, dan Pengaturan.
- Dashboard dan Pengaturan dapat dibuka oleh seluruh role. Menu yang tidak menjadi hak akses role akan disembunyikan dan akses melalui URL/hash akan diarahkan kembali ke Dashboard.
- Backend juga membatasi akses: Admin mengelola seluruh master data; Gudang mengelola Barang, Kategori, dan Supplier; Kasir tidak dapat mengubah master data; transaksi checkout hanya untuk Admin/Kasir.

## Perubahan antarmuka
- Menu Laporan terpisah dihapus. Ringkasan penjualan dan stok digabung ke Dashboard.
- Dashboard menampilkan data penjualan hari ini, jumlah transaksi, produk aktif, stok menipis, ringkasan bulanan, grafik penjualan tujuh hari, stok menipis, dan transaksi terbaru dari database.
- Halaman Pengaturan memiliki toggle Light/Dark Mode yang dapat diklik dan disimpan per akun.
- Menu yang terlalu spesifik atau tumpang tindih (misalnya grup barang, barang komposit, daftar harga terpisah, pengiriman, dan pembelian lanjutan yang belum digunakan) tidak ditampilkan pada navigasi utama.
- Harga dan satuan dimasukkan langsung pada formulir data produk.
- Identitas visual HiFive, palet pink-tosca, maskot, dan font tetap dipertahankan.

## Integrasi backend
- PHP API memakai PDO dan prepared statements.
- Login/register memakai session PHP dan password hash.
- CRUD MySQL untuk produk, kategori, supplier, pelanggan, dan pengguna dengan pembatasan role.
- Transaksi kasir dan detail transaksi tersimpan di MySQL.
- Stok divalidasi dan dikurangi secara transaksional saat checkout.
- Pergerakan stok akibat penjualan dicatat pada `stock_movements`.
- Endpoint ringkasan Dashboard membaca statistik penjualan, stok, dan transaksi dari database.

## Struktur database
- `users`
- `categories`
- `suppliers`
- `customers`
- `products`
- `sales`
- `sale_items`
- `stock_movements`

## Catatan pengujian
Pemeriksaan sintaks JavaScript dan PHP sudah dilakukan. Koneksi serta query Dashboard perlu diuji pada MySQL/XAMPP pengguna. Modul input barang masuk dan penyesuaian stok pada antarmuka Gudang masih memerlukan penyelesaian backend sebelum seluruh alur Gudang dapat dinyatakan aktif.


## Revisi menu Persediaan
Menu Barang Masuk, Penyesuaian Stok, Gudang, dan Riwayat Stok yang sebelumnya tampil terpisah telah diringkas ke satu menu Persediaan. Di dalamnya tersedia tab Stok Barang, Pergerakan Stok (Barang Masuk/Barang Keluar), dan Riwayat Stok. Pergerakan stok manual diproses melalui transaksi database dan dicatat pada tabel stock_movements. Penjualan Kasir yang sudah berjalan tetap menghasilkan riwayat stok keluar secara otomatis. Tidak diperlukan perubahan skema atau impor database ulang.
