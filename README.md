# HiFive Inventory — Sistem Manajemen & Transaksi Minimarket

Project dijalankan secara lokal melalui XAMPP (Apache + MySQL).

## Teknologi
- Frontend: HTML, CSS, JavaScript
- Backend: PHP (PDO)
- Database: MySQL / MariaDB

## Struktur penting
- `index.html`, `styles.css`, `app.js`, `crud.js`: antarmuka aplikasi
- `api/`: backend PHP
- `database.sql`: skema dan data awal database
- `api/config.php`: konfigurasi koneksi MySQL
- `REVISI_PROJECT.md`: ringkasan revisi dan hak akses
- `CRUD_TEST_PLAN.md`: skenario pengujian

## Hak akses
- Admin: seluruh menu.
- Gudang: Dashboard, data barang/kategori/supplier, dan menu operasional gudang.
- Kasir: Dashboard dan transaksi Kasir.
- Dashboard dan Pengaturan tersedia untuk semua role.

## Fitur yang diintegrasikan
- Light/Dark Mode yang dapat diubah dari Pengaturan.
- Ringkasan laporan digabung ke Dashboard dan membaca data dari MySQL.
- Master data produk, kategori, supplier, pelanggan, dan pengguna.
- Transaksi Kasir, detail penjualan, validasi pembayaran, dan pengurangan stok.
- Pembatasan akses menu dan beberapa endpoint backend berdasarkan role.

## Memperbarui project yang sudah terpasang
1. Cadangkan folder project lama.
2. Ekstrak folder `HiFive-Inventory-main` dari ZIP revisi ini.
3. Ganti folder project lama dengan folder hasil ekstrak.
4. **Tidak perlu import `database.sql` ulang** apabila database `hifive_inventory` sudah dibuat sebelumnya.
5. Buka kembali URL localhost project dan lakukan refresh paksa dengan `Ctrl + F5`.

Paket ini tidak menyertakan `api/setup.php` karena akun demo sudah disiapkan saat instalasi awal. Database tetap berada di MySQL dan tidak ikut terhapus saat folder project diganti.

## Konfigurasi
Default `api/config.php`: host `127.0.0.1`, database `hifive_inventory`, user `root`, password kosong. Sesuaikan bila konfigurasi XAMPP berbeda.

## Batasan yang masih perlu diuji
Pemeriksaan sintaks PHP/JavaScript dilakukan, tetapi koneksi database dan seluruh alur perlu diuji pada XAMPP. Tampilan Barang Masuk dan Penyesuaian Stok masih perlu backend operasional agar seluruh proses Gudang benar-benar tersimpan ke MySQL.
