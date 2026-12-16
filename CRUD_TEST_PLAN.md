# HiFive Inventory — Rencana Pengujian Revisi

## Persiapan
- Jalankan Apache dan MySQL dari XAMPP.
- Import `database.sql` melalui phpMyAdmin.
- Jalankan `api/setup.php` satu kali untuk membuat akun demo.
- Buka `http://localhost/HiFive-Inventory-main/`.

## Pengujian autentikasi
| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| AUTH-01 | Login admin dengan akun demo | Berhasil masuk sebagai Admin |
| AUTH-02 | Login gudang dengan akun demo | Berhasil masuk sebagai Gudang |
| AUTH-03 | Login kasir dengan akun demo | Berhasil masuk sebagai Kasir |
| AUTH-04 | Login dengan password salah | Login ditolak |
| AUTH-05 | Logout | Sesi berakhir |

## Pengujian master data (Admin)
| ID | Modul | Skenario | Hasil yang diharapkan |
|---|---|---|---|
| MD-01 | Kategori | Tambah kategori | Data tersimpan |
| MD-02 | Kategori | Edit kategori | Perubahan tersimpan |
| MD-03 | Supplier | Tambah supplier | Data tersimpan |
| MD-04 | Supplier | Edit supplier | Perubahan tersimpan |
| MD-05 | Produk | Tambah produk berisi harga, satuan, kategori, stok | Data tersimpan |
| MD-06 | Produk | Edit produk | Perubahan tersimpan |
| MD-07 | Pelanggan | Tambah pelanggan | Data tersimpan |
| MD-08 | Pengguna | Tambah pengguna | Akun tersimpan |
| MD-09 | Produk | Nonaktifkan produk | Produk tidak tersedia untuk transaksi baru |

## Pengujian transaksi kasir
| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| POS-01 | Tambahkan produk ke keranjang | Produk muncul di keranjang |
| POS-02 | Ubah kuantitas | Subtotal dan total dihitung ulang |
| POS-03 | Masukkan pembayaran cukup | Kembalian dihitung |
| POS-04 | Selesaikan transaksi | Transaksi dan detail tersimpan di MySQL |
| POS-05 | Periksa stok setelah transaksi | Stok berkurang sesuai kuantitas |
| POS-06 | Pembayaran kurang | Transaksi ditolak |
| POS-07 | Jumlah melebihi stok | Transaksi ditolak |
| POS-08 | Periksa stock_movements | Catatan penjualan tercatat |

## Pemeriksaan database
Periksa tabel `users`, `categories`, `suppliers`, `customers`, `products`,
`sales`, `sale_items`, dan `stock_movements` melalui phpMyAdmin.

## Status
Sintaks PHP dan JavaScript diperiksa pada tahap pembuatan. Pengujian
end-to-end yang melibatkan Apache, PHP PDO MySQL, dan MySQL harus dilakukan
di laptop yang menjalankan XAMPP. Catat hasil aktual setelah pengujian.


## Uji hak akses, preferensi, dan Dashboard
1. Login sebagai Admin: seluruh menu selain Laporan harus terlihat; menu Pengguna hanya terlihat untuk Admin.
2. Login sebagai Gudang: Dashboard, Barang, Kategori, Supplier, Gudang, Barang Masuk, Penyesuaian Stok, Riwayat Stok, dan Pengaturan terlihat; menu Kasir dan Pengguna tidak terlihat.
3. Login sebagai Kasir: hanya Dashboard, Kasir, dan Pengaturan yang terlihat.
4. Coba membuka hash menu role lain secara manual; aplikasi harus mengarahkan kembali ke Dashboard.
5. Ubah Light/Dark Mode di Pengaturan; tema harus berubah dan tetap tersimpan setelah halaman dimuat ulang.
6. Pastikan menu Laporan tidak ada dan ringkasan penjualan/stok tampil di Dashboard.
7. Pastikan ringkasan Dashboard menggunakan data aktual dari endpoint MySQL, bukan angka contoh.
