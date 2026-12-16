-- HiFive Inventory | MySQL 8.0+
-- Database schema untuk sistem transaksi minimarket dan pengelolaan stok.
-- Jalankan melalui phpMyAdmin / MySQL. Password akun demo harus diisi hash oleh backend,
-- jangan menyimpan password teks biasa di tabel users.

CREATE DATABASE IF NOT EXISTS hifive_inventory
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hifive_inventory;

CREATE TABLE IF NOT EXISTS users (
  user_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(120) NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','kasir','gudang') NOT NULL,
  status ENUM('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  category_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_code VARCHAR(20) NOT NULL UNIQUE,
  category_name VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  status ENUM('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS suppliers (
  supplier_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  supplier_code VARCHAR(20) NOT NULL UNIQUE,
  supplier_name VARCHAR(120) NOT NULL,
  contact_person VARCHAR(100) NULL,
  phone VARCHAR(30) NULL,
  email VARCHAR(120) NULL,
  city VARCHAR(80) NULL,
  address TEXT NULL,
  status ENUM('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
  customer_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_code VARCHAR(20) NULL UNIQUE,
  customer_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NULL,
  email VARCHAR(120) NULL,
  city VARCHAR(80) NULL,
  address TEXT NULL,
  status ENUM('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Harga dan satuan disimpan langsung pada data produk; tidak ada tabel harga/satuan terpisah.
CREATE TABLE IF NOT EXISTS products (
  product_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(30) NOT NULL UNIQUE,
  product_name VARCHAR(150) NOT NULL,
  category_id BIGINT UNSIGNED NOT NULL,
  supplier_id BIGINT UNSIGNED NULL,
  unit_name VARCHAR(40) NOT NULL,
  unit_symbol VARCHAR(12) NOT NULL,
  purchase_price DECIMAL(14,2) NOT NULL DEFAULT 0,
  sale_price DECIMAL(14,2) NOT NULL DEFAULT 0,
  stock_quantity DECIMAL(14,2) NOT NULL DEFAULT 0,
  minimum_stock DECIMAL(14,2) NOT NULL DEFAULT 0,
  status ENUM('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(category_id),
  CONSTRAINT fk_products_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id) ON DELETE SET NULL,
  CONSTRAINT chk_products_price CHECK (purchase_price >= 0 AND sale_price >= 0),
  CONSTRAINT chk_products_stock CHECK (stock_quantity >= 0 AND minimum_stock >= 0),
  INDEX idx_products_name (product_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sales (
  sale_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(32) NOT NULL UNIQUE,
  customer_id BIGINT UNSIGNED NULL,
  cashier_id BIGINT UNSIGNED NOT NULL,
  transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  subtotal DECIMAL(14,2) NOT NULL,
  discount DECIMAL(14,2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(14,2) NOT NULL,
  paid_amount DECIMAL(14,2) NOT NULL,
  change_amount DECIMAL(14,2) NOT NULL,
  payment_method ENUM('tunai','debit','transfer','qris') NOT NULL DEFAULT 'tunai',
  status ENUM('selesai','dibatalkan') NOT NULL DEFAULT 'selesai',
  CONSTRAINT fk_sales_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE SET NULL,
  CONSTRAINT fk_sales_cashier FOREIGN KEY (cashier_id) REFERENCES users(user_id),
  CONSTRAINT chk_sales_amount CHECK (subtotal >= 0 AND discount >= 0 AND total_amount >= 0 AND paid_amount >= total_amount AND change_amount >= 0),
  INDEX idx_sales_date (transaction_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sale_items (
  sale_item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sale_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  sku_snapshot VARCHAR(30) NOT NULL,
  product_name_snapshot VARCHAR(150) NOT NULL,
  unit_snapshot VARCHAR(40) NOT NULL,
  quantity DECIMAL(14,2) NOT NULL,
  unit_price DECIMAL(14,2) NOT NULL,
  discount_amount DECIMAL(14,2) NOT NULL DEFAULT 0,
  line_total DECIMAL(14,2) NOT NULL,
  CONSTRAINT fk_sale_items_sale FOREIGN KEY (sale_id) REFERENCES sales(sale_id) ON DELETE CASCADE,
  CONSTRAINT fk_sale_items_product FOREIGN KEY (product_id) REFERENCES products(product_id),
  CONSTRAINT chk_sale_items_qty CHECK (quantity > 0),
  INDEX idx_sale_items_product (product_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS stock_movements (
  movement_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  movement_type ENUM('masuk','keluar','penyesuaian','penjualan','retur') NOT NULL,
  quantity_change DECIMAL(14,2) NOT NULL,
  stock_before DECIMAL(14,2) NOT NULL,
  stock_after DECIMAL(14,2) NOT NULL,
  reference_type VARCHAR(30) NULL,
  reference_id BIGINT UNSIGNED NULL,
  notes VARCHAR(255) NULL,
  movement_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stock_movements_product FOREIGN KEY (product_id) REFERENCES products(product_id),
  CONSTRAINT fk_stock_movements_user FOREIGN KEY (user_id) REFERENCES users(user_id),
  INDEX idx_stock_movements_date (movement_date),
  INDEX idx_stock_movements_product (product_id)
) ENGINE=InnoDB;

-- Data awal contoh (opsional). Akun pengguna dibuat melalui backend agar password di-hash.
INSERT IGNORE INTO categories (category_code, category_name, description) VALUES
('KTG-01','Makanan','Makanan dan produk kemasan'),
('KTG-02','Minuman','Air mineral dan minuman kemasan'),
('KTG-03','Sembako','Kebutuhan pokok sehari-hari'),
('KTG-04','Bakery','Roti dan produk bakery');

INSERT IGNORE INTO customers (customer_code, customer_name, phone, city, address) VALUES
('PLG-001','Budi Santoso','0812-1111-2222','Palembang','Palembang'),
('PLG-002','Siti Aminah','0813-3333-4444','Palembang','Palembang'),
('PLG-003','Toko Makmur','0821-5555-6666','Prabumulih','Prabumulih'),
('PLG-004','Rina Wijaya','0852-7777-8888','Palembang','Palembang'),
('PLG-005','Warung Bu Ani','0877-9999-0000','Indralaya','Indralaya');

INSERT IGNORE INTO suppliers (supplier_code, supplier_name, contact_person, phone, address) VALUES
('SUP-001','Indofood','Customer Service','0711-100200','Palembang'),
('SUP-002','Danone','Sales Area','0711-300400','Palembang'),
('SUP-003','CV Sejahtera','Budi Santoso','0711-500600','Palembang');

INSERT IGNORE INTO products (sku, product_name, category_id, supplier_id, unit_name, unit_symbol, purchase_price, sale_price, stock_quantity, minimum_stock)
SELECT 'BRG-001','Indomie Goreng',category_id,(SELECT supplier_id FROM suppliers WHERE supplier_code='SUP-001'),'Pieces','pcs',2400,3000,50,10 FROM categories WHERE category_code='KTG-01';
INSERT IGNORE INTO products (sku, product_name, category_id, supplier_id, unit_name, unit_symbol, purchase_price, sale_price, stock_quantity, minimum_stock)
SELECT 'BRG-002','Aqua 600 ml',category_id,(SELECT supplier_id FROM suppliers WHERE supplier_code='SUP-002'),'Botol','btl',2800,3500,120,20 FROM categories WHERE category_code='KTG-02';
INSERT IGNORE INTO products (sku, product_name, category_id, supplier_id, unit_name, unit_symbol, purchase_price, sale_price, stock_quantity, minimum_stock)
SELECT 'BRG-003','Telur Ayam',category_id,(SELECT supplier_id FROM suppliers WHERE supplier_code='SUP-003'),'Kilogram','kg',26000,28000,8,10 FROM categories WHERE category_code='KTG-03';

-- Data tambahan agar katalog kasir sesuai dengan produk demo di aplikasi.
INSERT IGNORE INTO suppliers (supplier_code, supplier_name, contact_person, phone, address) VALUES
('SUP-004','Sari Roti','Mitra Distribusi','0711-700800','Palembang'),
('SUP-005','Ultrajaya','Sales Representative','0711-900100','Palembang');

INSERT IGNORE INTO products (sku, product_name, category_id, supplier_id, unit_name, unit_symbol, purchase_price, sale_price, stock_quantity, minimum_stock)
SELECT 'BRG-004','Roti Tawar',category_id,(SELECT supplier_id FROM suppliers WHERE supplier_code='SUP-004'),'Pieces','pcs',12000,15000,75,15 FROM categories WHERE category_code='KTG-04';
INSERT IGNORE INTO products (sku, product_name, category_id, supplier_id, unit_name, unit_symbol, purchase_price, sale_price, stock_quantity, minimum_stock)
SELECT 'BRG-005','Susu UHT 1 L',category_id,(SELECT supplier_id FROM suppliers WHERE supplier_code='SUP-005'),'Kotak','box',15500,18000,5,12 FROM categories WHERE category_code='KTG-02';
INSERT IGNORE INTO products (sku, product_name, category_id, supplier_id, unit_name, unit_symbol, purchase_price, sale_price, stock_quantity, minimum_stock)
SELECT 'BRG-006','Minyak Goreng 1 L',category_id,(SELECT supplier_id FROM suppliers WHERE supplier_code='SUP-003'),'Botol','btl',16000,18500,36,10 FROM categories WHERE category_code='KTG-03';
