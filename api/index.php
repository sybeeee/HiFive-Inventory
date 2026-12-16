<?php
declare(strict_types=1);
// API harus selalu mengembalikan JSON; detail warning/error tetap masuk PHP error log.
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
ini_set('log_errors', '1');
require __DIR__ . '/config.php';
date_default_timezone_set('Asia/Jakarta');
if (session_status() !== PHP_SESSION_ACTIVE) session_start();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? 'health';

try {
    $pdo = db();

    if ($action === 'health' && $method === 'GET') {
        json_response(['success' => true, 'message' => 'HiFive API aktif', 'database' => DB_NAME]);
    }

    if ($action === 'dashboard-summary' && $method === 'GET') {
        $user = $_SESSION['hifive_user'] ?? null;
        if (!$user) json_response(['success'=>false,'message'=>'Silakan login terlebih dahulu.'],401);

        $stats = $pdo->query("SELECT
          (SELECT COALESCE(SUM(total_amount),0) FROM sales WHERE status='selesai' AND DATE(transaction_date)=CURDATE()) AS sales_today,
          (SELECT COUNT(*) FROM sales WHERE status='selesai' AND DATE(transaction_date)=CURDATE()) AS transactions_today,
          (SELECT COUNT(*) FROM products WHERE status='aktif') AS products_active,
          (SELECT COUNT(*) FROM products WHERE status='aktif' AND stock_quantity<=minimum_stock) AS low_stock_count,
          (SELECT COALESCE(SUM(total_amount),0) FROM sales WHERE status='selesai' AND transaction_date>=DATE_FORMAT(CURDATE(),'%Y-%m-01')) AS sales_month,
          (SELECT COUNT(*) FROM sales WHERE status='selesai' AND transaction_date>=DATE_FORMAT(CURDATE(),'%Y-%m-01')) AS transactions_month,
          (SELECT COALESCE(SUM(ABS(quantity_change)),0) FROM stock_movements WHERE movement_type='masuk' AND movement_date>=DATE_FORMAT(CURDATE(),'%Y-%m-01')) AS stock_in_month,
          (SELECT COALESCE(SUM(ABS(quantity_change)),0) FROM stock_movements WHERE movement_type IN ('keluar','penjualan') AND movement_date>=DATE_FORMAT(CURDATE(),'%Y-%m-01')) AS stock_out_month
        ")->fetch();

        $dailyRows = $pdo->query("SELECT DATE(transaction_date) AS sales_date, COALESCE(SUM(total_amount),0) AS total FROM sales WHERE status='selesai' AND transaction_date>=DATE_SUB(CURDATE(),INTERVAL 6 DAY) GROUP BY DATE(transaction_date) ORDER BY sales_date")->fetchAll();
        $dailyByDate = [];
        foreach ($dailyRows as $row) $dailyByDate[$row['sales_date']] = (float)$row['total'];
        $dailySales = [];
        for ($i=6; $i>=0; $i--) {
            $date = date('Y-m-d', strtotime('-'.$i.' days'));
            $dailySales[] = ['date'=>$date,'total'=>$dailyByDate[$date] ?? 0];
        }

        $lowStock = $pdo->query("SELECT sku, product_name, stock_quantity, minimum_stock, unit_symbol FROM products WHERE status='aktif' AND stock_quantity<=minimum_stock ORDER BY stock_quantity ASC, product_name ASC LIMIT 8")->fetchAll();
        $recentSales = $pdo->query("SELECT s.invoice_number, s.total_amount, COALESCE(c.customer_name,'Pelanggan Umum') AS customer_name, u.username AS cashier FROM sales s JOIN users u ON u.user_id=s.cashier_id LEFT JOIN customers c ON c.customer_id=s.customer_id WHERE s.status='selesai' ORDER BY s.transaction_date DESC LIMIT 5")->fetchAll();
        json_response(['success'=>true,'data'=>[
          'stats'=>$stats,
          'daily_sales'=>$dailySales,
          'low_stock'=>$lowStock,
          'recent_sales'=>$recentSales
        ]]);
    }


    if ($action === 'login' && $method === 'POST') {
        $input = request_json();
        $username = trim((string)($input['username'] ?? ''));
        $password = (string)($input['password'] ?? '');
        $stmt = $pdo->prepare("SELECT user_id, full_name, username, password_hash, role, status FROM users WHERE username=? LIMIT 1");
        $stmt->execute([$username]);
        $user = $stmt->fetch();
        if (!$user || $user['status'] !== 'aktif' || !password_verify($password, $user['password_hash'])) {
            json_response(['success' => false, 'message' => 'Username atau password tidak sesuai.'], 401);
        }
        session_regenerate_id(true);
        $_SESSION['hifive_user'] = ['user_id' => (int)$user['user_id'], 'username' => $user['username'], 'role' => $user['role'], 'full_name' => $user['full_name']];
        json_response(['success' => true, 'user' => ['username' => $user['username'], 'role' => $user['role'], 'full_name' => $user['full_name']]]);
    }

    if ($action === 'register' && $method === 'POST') {
        $input = request_json();
        $username = trim((string)($input['username'] ?? ''));
        $password = (string)($input['password'] ?? '');
        $role = (string)($input['role'] ?? '');
        if (!preg_match('/^[a-zA-Z0-9._-]{3,50}$/', $username) || strlen($password) < 6 || !in_array($role, ['kasir', 'gudang'], true)) {
            json_response(['success' => false, 'message' => 'Data akun tidak valid.'], 422);
        }
        try {
            $stmt = $pdo->prepare("INSERT INTO users (full_name, username, password_hash, role, status) VALUES (?, ?, ?, ?, 'aktif')");
            $stmt->execute([$username, $username, password_hash($password, PASSWORD_DEFAULT), $role]);
            $_SESSION['hifive_user'] = ['user_id' => (int)$pdo->lastInsertId(), 'username' => $username, 'role' => $role, 'full_name' => $username];
            session_regenerate_id(true);
            json_response(['success' => true, 'user' => ['username' => $username, 'role' => $role, 'full_name' => $username]]);
        } catch (PDOException $e) {
            json_response(['success' => false, 'message' => 'Username sudah digunakan atau akun gagal dibuat.'], 409);
        }
    }

    if ($action === 'logout' && $method === 'POST') {
        $_SESSION = [];
        session_destroy();
        json_response(['success' => true]);
    }

    if ($action === 'master-data' && $method === 'GET') {
        $user = $_SESSION['hifive_user'] ?? null;
        if (!$user) json_response(['success'=>false,'message'=>'Silakan login terlebih dahulu.'],401);
        $categories = $pdo->query("SELECT category_id, category_code, category_name, description, status, created_at FROM categories ORDER BY category_name")->fetchAll();
        $suppliers = $pdo->query("SELECT supplier_id, supplier_code, supplier_name, contact_person, phone, email, city, address, status FROM suppliers ORDER BY supplier_name")->fetchAll();
        $products = $pdo->query("SELECT p.product_id, p.sku, p.product_name, p.category_id, p.supplier_id, p.unit_name, p.unit_symbol, p.purchase_price, p.sale_price, p.stock_quantity, p.minimum_stock, p.status, c.category_name FROM products p JOIN categories c ON c.category_id=p.category_id ORDER BY p.product_name")->fetchAll();
        $users = $pdo->query("SELECT user_id, full_name, username, email, role, status, created_at FROM users ORDER BY full_name")->fetchAll();
        $customers = $pdo->query("SELECT customer_id, customer_code, customer_name, phone, email, city, address, status, created_at FROM customers ORDER BY customer_name")->fetchAll();
        $mapStatus = static fn($value) => $value === 'aktif' ? 'Aktif' : 'Nonaktif';
        $categoryData = array_map(static fn($r) => ['id'=>'ktg-'.$r['category_id'],'dbId'=>(int)$r['category_id'],'code'=>$r['category_code'],'name'=>$r['category_name'],'description'=>$r['description'],'status'=>$mapStatus($r['status']),'createdAt'=>$r['created_at']], $categories);
        $supplierData = array_map(static fn($r) => ['id'=>'sup-'.$r['supplier_id'],'dbId'=>(int)$r['supplier_id'],'code'=>$r['supplier_code'],'name'=>$r['supplier_name'],'contact'=>$r['contact_person'],'phone'=>$r['phone'],'email'=>$r['email'],'city'=>$r['city'],'address'=>$r['address'],'status'=>$mapStatus($r['status'])], $suppliers);
        $productData = array_map(static fn($r) => ['id'=>'brg-'.$r['product_id'],'dbId'=>(int)$r['product_id'],'code'=>$r['sku'],'name'=>$r['product_name'],'categoryId'=>'ktg-'.$r['category_id'],'unitName'=>$r['unit_name'],'unitSymbol'=>$r['unit_symbol'],'supplierId'=>$r['supplier_id'] ? 'sup-'.$r['supplier_id'] : '', 'purchasePrice'=>(float)$r['purchase_price'],'salePrice'=>(float)$r['sale_price'],'stock'=>(float)$r['stock_quantity'],'minStock'=>(float)$r['minimum_stock'],'status'=>$mapStatus($r['status'])], $products);
        $userData = $user['role'] === 'admin' ? array_map(static fn($r) => ['id'=>'USR-'.$r['user_id'],'dbId'=>(int)$r['user_id'],'fullName'=>$r['full_name'],'username'=>$r['username'],'email'=>$r['email'],'role'=>$r['role'],'status'=>$mapStatus($r['status']),'createdAt'=>$r['created_at']], $users) : [];
        $customerData = $user['role'] === 'admin' ? array_map(static fn($r) => ['id'=>'plg-'.$r['customer_id'],'dbId'=>(int)$r['customer_id'],'code'=>$r['customer_code'],'name'=>$r['customer_name'],'phone'=>$r['phone'],'email'=>$r['email'],'city'=>$r['city'],'address'=>$r['address'],'status'=>$mapStatus($r['status']),'createdAt'=>$r['created_at']], $customers) : [];
        if ($user['role'] === 'kasir') { $categoryData=[]; $supplierData=[]; $productData=[]; $units=[]; }
        $units = [];
        foreach ($products as $product) {
            $key = $product['unitName'].'|'.$product['unitSymbol'];
            if (!isset($units[$key])) $units[$key] = ['id'=>'unit-'.count($units),'code'=>'UNIT-'.(count($units)+1),'name'=>$product['unitName'],'symbol'=>$product['unitSymbol'],'description'=>'Satuan produk','status'=>'Aktif'];
        }
        json_response(['success'=>true,'data'=>['categories'=>$categoryData,'suppliers'=>$supplierData,'customers'=>$customerData,'items'=>$productData,'units'=>array_values($units),'users'=>$userData]]);
    }

    if ($action === 'master-save' && $method === 'POST') {
        $user = $_SESSION['hifive_user'] ?? null;
        if (!$user) json_response(['success'=>false,'message'=>'Silakan login terlebih dahulu.'],401);
        $input = request_json();
        $key = (string)($input['key'] ?? '');
        $adminKeys = ['kategori','supplier','barang','pelanggan','pengguna'];
        $warehouseKeys = ['kategori','supplier','barang'];
        $allowed = $user['role'] === 'admin' ? $adminKeys : ($user['role'] === 'gudang' ? $warehouseKeys : []);
        if (!in_array($key,$allowed,true)) json_response(['success'=>false,'message'=>'Role akun ini tidak memiliki izin mengubah data tersebut.'],403);
        $mode = (string)($input['mode'] ?? 'create');
        $r = is_array($input['record'] ?? null) ? $input['record'] : [];
        $status = strtolower((string)($r['status'] ?? 'Aktif')) === 'nonaktif' ? 'nonaktif' : 'aktif';
        if ($mode !== 'create' && $mode !== 'edit') json_response(['success'=>false,'message'=>'Mode penyimpanan tidak valid.'],422);
        if ($key === 'kategori') {
            $id = (int)($r['dbId'] ?? 0);
            $data = [(string)($r['code'] ?? ''),(string)($r['name'] ?? ''),(string)($r['description'] ?? ''),$status];
            if ($mode === 'create') $stmt=$pdo->prepare('INSERT INTO categories (category_code,category_name,description,status) VALUES (?,?,?,?)');
            else { if (!$id) $id=(int)str_replace('ktg-','',(string)($r['id']??'')); $stmt=$pdo->prepare('UPDATE categories SET category_code=?,category_name=?,description=?,status=? WHERE category_id=?'); $data[]=$id; }
            $stmt->execute($data);
        } elseif ($key === 'supplier') {
            $id=(int)($r['dbId']??0); $data=[(string)($r['code']??''),(string)($r['name']??''),(string)($r['contact']??''),(string)($r['phone']??''),(string)($r['email']??''),(string)($r['city']??''),(string)($r['address']??''),$status];
            if ($mode==='create') $stmt=$pdo->prepare('INSERT INTO suppliers (supplier_code,supplier_name,contact_person,phone,email,city,address,status) VALUES (?,?,?,?,?,?,?,?)');
            else { if(!$id)$id=(int)str_replace('sup-','',(string)($r['id']??'')); $stmt=$pdo->prepare('UPDATE suppliers SET supplier_code=?,supplier_name=?,contact_person=?,phone=?,email=?,city=?,address=?,status=? WHERE supplier_id=?'); $data[]=$id; }
            $stmt->execute($data);
        } elseif ($key === 'barang') {
            $id=(int)($r['dbId']??0); $categoryId=(int)str_replace('ktg-','',(string)($r['categoryId']??'')); $supplierId=(int)str_replace('sup-','',(string)($r['supplierId']??''));
            $unitName=(string)($r['unitName']??'Pieces'); $unitSymbol=(string)($r['unitSymbol']??'pcs');
            $data=[(string)($r['code']??''),(string)($r['name']??''),$categoryId,$supplierId?:null,$unitName,$unitSymbol,(float)($r['purchasePrice']??0),(float)($r['salePrice']??0),(float)($r['stock']??0),(float)($r['minStock']??0),$status];
            if ($mode==='create') $stmt=$pdo->prepare('INSERT INTO products (sku,product_name,category_id,supplier_id,unit_name,unit_symbol,purchase_price,sale_price,stock_quantity,minimum_stock,status) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
            else { if(!$id)$id=(int)str_replace('brg-','',(string)($r['id']??'')); $stmt=$pdo->prepare('UPDATE products SET sku=?,product_name=?,category_id=?,supplier_id=?,unit_name=?,unit_symbol=?,purchase_price=?,sale_price=?,stock_quantity=?,minimum_stock=?,status=? WHERE product_id=?'); $data[]=$id; }
            $stmt->execute($data);
        } elseif ($key === 'pelanggan') {
            $id=(int)($r['dbId']??0); $data=[(string)($r['code']??''),(string)($r['name']??''),(string)($r['phone']??''),(string)($r['email']??''),(string)($r['city']??''),(string)($r['address']??''),$status];
            if($mode==='create') $stmt=$pdo->prepare('INSERT INTO customers (customer_code,customer_name,phone,email,city,address,status) VALUES (?,?,?,?,?,?,?)');
            else { if(!$id)$id=(int)str_replace('plg-','',(string)($r['id']??'')); $stmt=$pdo->prepare('UPDATE customers SET customer_code=?,customer_name=?,phone=?,email=?,city=?,address=?,status=? WHERE customer_id=?'); $data[]=$id; }
            $stmt->execute($data);
        } elseif ($key === 'pengguna') {
            $id=(int)($r['dbId']??0); $role=(string)($r['role']??'kasir');
            if (!in_array($role,['admin','kasir','gudang'],true)) json_response(['success'=>false,'message'=>'Role tidak valid.'],422);
            if ($mode==='create') {
                $password=(string)($r['password']??''); if(strlen($password)<6) json_response(['success'=>false,'message'=>'Password minimal 6 karakter.'],422);
                $stmt=$pdo->prepare('INSERT INTO users (full_name,username,email,password_hash,role,status) VALUES (?,?,?,?,?,?)');
                $stmt->execute([(string)($r['fullName']??''),(string)($r['username']??''),(string)($r['email']??''),password_hash($password,PASSWORD_DEFAULT),$role,$status]);
            } else {
                if(!$id)$id=(int)str_replace('USR-','',(string)($r['id']??''));
                $stmt=$pdo->prepare('UPDATE users SET full_name=?,username=?,email=?,role=?,status=? WHERE user_id=?');
                $stmt->execute([(string)($r['fullName']??''),(string)($r['username']??''),(string)($r['email']??''),$role,$status,$id]);
                if (!empty($r['password'])) { if(strlen((string)$r['password'])<6) json_response(['success'=>false,'message'=>'Password minimal 6 karakter.'],422); $pass=$pdo->prepare('UPDATE users SET password_hash=? WHERE user_id=?'); $pass->execute([password_hash((string)$r['password'],PASSWORD_DEFAULT),$id]); }
            }
        } else json_response(['success'=>false,'message'=>'Jenis master data tidak didukung.'],422);
        json_response(['success'=>true,'message'=>'Data berhasil disimpan ke MySQL.']);
    }

    if ($action === 'password-reset' && $method === 'POST') {
        $user=$_SESSION['hifive_user']??null;
        if(!$user || $user['role']!=='admin') json_response(['success'=>false,'message'=>'Hanya Admin yang dapat mereset password.'],403);
        $input=request_json(); $id=(int)($input['dbId']??0); $password=(string)($input['password']??'');
        if($id<=0 || strlen($password)<6) json_response(['success'=>false,'message'=>'ID pengguna atau password tidak valid.'],422);
        $stmt=$pdo->prepare('UPDATE users SET password_hash=? WHERE user_id=?');
        $stmt->execute([password_hash($password,PASSWORD_DEFAULT),$id]);
        json_response(['success'=>true,'message'=>'Password berhasil diperbarui.']);
    }

    if ($action === 'master-delete' && $method === 'POST') {
        $user=$_SESSION['hifive_user']??null;
        if(!$user) json_response(['success'=>false,'message'=>'Silakan login terlebih dahulu.'],401);
        $input=request_json(); $key=(string)($input['key']??''); $id=(int)($input['dbId']??0);
        $adminKeys=['kategori','supplier','pelanggan','barang','pengguna'];
        $warehouseKeys=['kategori','supplier','barang'];
        $allowed=$user['role']==='admin'?$adminKeys:($user['role']==='gudang'?$warehouseKeys:[]);
        if(!in_array($key,$allowed,true)) json_response(['success'=>false,'message'=>'Role akun ini tidak memiliki izin menghapus data tersebut.'],403);
        $map=['kategori'=>['categories','category_id'],'supplier'=>['suppliers','supplier_id'],'pelanggan'=>['customers','customer_id'],'barang'=>['products','product_id'],'pengguna'=>['users','user_id']];
        if(!isset($map[$key]) || $id<=0) json_response(['success'=>false,'message'=>'Data penghapusan tidak valid.'],422);
        [$table,$column]=$map[$key];
        if($key==='pengguna') { $check=$pdo->prepare('SELECT username FROM users WHERE user_id=?'); $check->execute([$id]); if($check->fetchColumn()===$user['username']) json_response(['success'=>false,'message'=>'Akun yang sedang digunakan tidak dapat dihapus.'],422); }
        $stmt=$pdo->prepare("UPDATE {$table} SET status='nonaktif' WHERE {$column}=?"); $stmt->execute([$id]);
        json_response(['success'=>true,'message'=>'Data berhasil dihapus dari MySQL.']);
    }

    if ($action === 'inventory-data' && $method === 'GET') {
        $user = $_SESSION['hifive_user'] ?? null;
        if (!$user) json_response(['success'=>false,'message'=>'Silakan login terlebih dahulu.'],401);
        if (!in_array($user['role'], ['admin','gudang'], true)) json_response(['success'=>false,'message'=>'Role akun ini tidak memiliki akses ke Persediaan.'],403);

        $products = $pdo->query("SELECT p.product_id,p.sku,p.product_name,p.stock_quantity,p.minimum_stock,p.unit_name,p.unit_symbol,p.status,c.category_name FROM products p LEFT JOIN categories c ON c.category_id=p.category_id WHERE p.status='aktif' ORDER BY p.product_name ASC")->fetchAll();
        $movements = $pdo->query("SELECT sm.movement_id,sm.movement_type,sm.quantity_change,sm.stock_before,sm.stock_after,sm.notes,sm.movement_date,p.sku,p.product_name,p.unit_symbol,u.username FROM stock_movements sm JOIN products p ON p.product_id=sm.product_id JOIN users u ON u.user_id=sm.user_id ORDER BY sm.movement_date DESC,sm.movement_id DESC LIMIT 300")->fetchAll();
        json_response(['success'=>true,'data'=>['products'=>$products,'movements'=>$movements]]);
    }

    if ($action === 'stock-movement' && $method === 'POST') {
        $user = $_SESSION['hifive_user'] ?? null;
        if (!$user) json_response(['success'=>false,'message'=>'Silakan login terlebih dahulu.'],401);
        if (!in_array($user['role'], ['admin','gudang'], true)) json_response(['success'=>false,'message'=>'Hanya Admin dan Gudang yang dapat mengubah stok.'],403);

        $input = request_json();
        $productId = (int)($input['product_id'] ?? 0);
        $movementType = (string)($input['movement_type'] ?? '');
        $quantity = (float)($input['quantity'] ?? 0);
        $notes = trim((string)($input['notes'] ?? ''));
        if ($productId <= 0 || !in_array($movementType, ['masuk','keluar'], true) || !is_finite($quantity) || $quantity <= 0 || $quantity > 100000000) {
            json_response(['success'=>false,'message'=>'Barang, jenis pergerakan, atau jumlah belum valid.'],422);
        }
        if (strlen($notes) > 240) json_response(['success'=>false,'message'=>'Keterangan maksimal 240 karakter.'],422);
        if ($movementType === 'keluar' && $notes === '') json_response(['success'=>false,'message'=>'Keterangan barang keluar wajib diisi, misalnya rusak, kedaluwarsa, atau hilang.'],422);

        $pdo->beginTransaction();
        try {
            $productStmt = $pdo->prepare("SELECT product_id,sku,product_name,stock_quantity,unit_symbol FROM products WHERE product_id=? AND status='aktif' FOR UPDATE");
            $productStmt->execute([$productId]);
            $product = $productStmt->fetch();
            if (!$product) throw new RuntimeException('Barang tidak ditemukan atau sudah nonaktif.');

            $before = (float)$product['stock_quantity'];
            $delta = $movementType === 'masuk' ? $quantity : -$quantity;
            $after = $before + $delta;
            if ($after < 0) throw new RuntimeException('Stok tidak mencukupi. Stok tersedia: ' . $before . ' ' . $product['unit_symbol'] . '.');

            $update = $pdo->prepare('UPDATE products SET stock_quantity=? WHERE product_id=?');
            $update->execute([$after,$productId]);
            $movement = $pdo->prepare('INSERT INTO stock_movements (product_id,user_id,movement_type,quantity_change,stock_before,stock_after,reference_type,reference_id,notes) VALUES (?,?,?,?,?,?,\'manual\',NULL,?)');
            $movement->execute([$productId,(int)$user['user_id'],$movementType,$delta,$before,$after,$notes !== '' ? $notes : ($movementType === 'masuk' ? 'Pencatatan barang masuk' : 'Pencatatan barang keluar')]);
            $pdo->commit();
            json_response(['success'=>true,'message'=>($movementType === 'masuk' ? 'Barang masuk' : 'Barang keluar') . ' berhasil disimpan. Stok terbaru: ' . $after . ' ' . $product['unit_symbol'] . '.','data'=>['sku'=>$product['sku'],'product_name'=>$product['product_name'],'stock_before'=>$before,'quantity_change'=>$delta,'stock_after'=>$after]]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            json_response(['success'=>false,'message'=>$e->getMessage()],422);
        }
    }

    if ($action === 'products' && $method === 'GET') {
        $user = $_SESSION['hifive_user'] ?? null;
        if (!$user) json_response(['success'=>false,'message'=>'Silakan login terlebih dahulu.'],401);
        $stmt = $pdo->query("SELECT p.sku AS code, p.product_name AS name, c.category_name AS category, p.sale_price AS price, p.stock_quantity AS stock_quantity, p.unit_name, p.unit_symbol AS unit, p.status FROM products p JOIN categories c ON c.category_id=p.category_id WHERE p.status='aktif' ORDER BY p.product_name");
        $rows = array_map(static fn($r) => ['code'=>$r['code'],'name'=>$r['name'],'category'=>$r['category'],'price'=>(float)$r['price'],'stock'=>(float)$r['stock_quantity'],'unit'=>$r['unit'],'unitName'=>$r['unit_name'],'symbol'=>(function_exists('mb_substr') ? mb_substr((string)$r['name'],0,1,'UTF-8') : substr((string)$r['name'],0,1)),'color'=>'#FBE8EF'], $stmt->fetchAll());
        json_response(['success' => true, 'data' => $rows]);
    }

    if ($action === 'sales' && $method === 'GET') {
        $user = $_SESSION['hifive_user'] ?? null;
        if (!$user) json_response(['success'=>false,'message'=>'Silakan login terlebih dahulu.'],401);
        if ($user['role'] !== 'admin') json_response(['success'=>false,'message'=>'Hanya Admin yang dapat melihat seluruh data penjualan.'],403);
        $stmt = $pdo->query("SELECT s.invoice_number, s.transaction_date, COALESCE(c.customer_name, 'Pelanggan Umum') AS customer, u.username AS cashier, s.total_amount, s.paid_amount, s.change_amount FROM sales s JOIN users u ON u.user_id=s.cashier_id LEFT JOIN customers c ON c.customer_id=s.customer_id ORDER BY s.transaction_date DESC LIMIT 100");
        json_response(['success' => true, 'data' => $stmt->fetchAll()]);
    }

    if ($action === 'checkout' && $method === 'POST') {
        $input = request_json();
        $customerName = trim((string)($input['customer'] ?? ''));
        $paid = (float)($input['paid'] ?? 0);
        $items = $input['items'] ?? [];
        $sessionUser = $_SESSION['hifive_user'] ?? null;
        if (!$sessionUser || !is_array($items) || count($items) === 0 || count($items) > 100) {
            json_response(['success' => false, 'message' => 'Sesi login tidak ditemukan atau data transaksi belum lengkap. Silakan login ulang.'], 401);
        }
        $username = (string)$sessionUser['username'];
        $cashier = ['user_id' => (int)$sessionUser['user_id'], 'role' => (string)$sessionUser['role']];
        if (!in_array($cashier['role'], ['admin', 'kasir'], true)) {
            json_response(['success' => false, 'message' => 'Akun ini tidak memiliki akses transaksi kasir.'], 403);
        }

        $pdo->beginTransaction();
        try {
            $cleanItems = [];
            $subtotal = 0.0;
            $productStmt = $pdo->prepare("SELECT product_id, sku, product_name, unit_name, sale_price, stock_quantity FROM products WHERE sku=? AND status='aktif' FOR UPDATE");
            foreach ($items as $item) {
                $sku = trim((string)($item['code'] ?? ''));
                $qty = (float)($item['qty'] ?? 0);
                if ($sku === '' || $qty <= 0) throw new RuntimeException('Produk atau jumlah barang tidak valid.');
                $productStmt->execute([$sku]);
                $product = $productStmt->fetch();
                if (!$product) throw new RuntimeException("Produk {$sku} tidak ditemukan di database.");
                if ($qty > (float)$product['stock_quantity']) throw new RuntimeException("Stok {$product['product_name']} tidak mencukupi. Sisa stok: {$product['stock_quantity']}.");
                $lineTotal = (float)$product['sale_price'] * $qty;
                $subtotal += $lineTotal;
                $cleanItems[] = ['product' => $product, 'qty' => $qty, 'line_total' => $lineTotal];
            }
            $total = $subtotal;
            if ($paid < $total) throw new RuntimeException('Uang pembayaran kurang dari total belanja.');

            $customerId = null;
            $normalizedCustomerName = function_exists('mb_strtolower') ? mb_strtolower($customerName, 'UTF-8') : strtolower($customerName);
            if ($customerName !== '' && $normalizedCustomerName !== 'pelanggan umum') {
                $findCustomer = $pdo->prepare('SELECT customer_id FROM customers WHERE customer_name=? LIMIT 1');
                $findCustomer->execute([$customerName]);
                $customerId = $findCustomer->fetchColumn() ?: null;
                if (!$customerId) {
                    $insertCustomer = $pdo->prepare('INSERT INTO customers (customer_code, customer_name) VALUES (?, ?)');
                    $insertCustomer->execute(['CUS-' . date('ymdHis') . random_int(10, 99), $customerName]);
                    $customerId = (int)$pdo->lastInsertId();
                }
            }

            $invoice = 'POS-' . date('YmdHis') . random_int(100, 999);
            $saleStmt = $pdo->prepare("INSERT INTO sales (invoice_number, customer_id, cashier_id, subtotal, discount, total_amount, paid_amount, change_amount, payment_method, status) VALUES (?, ?, ?, ?, 0, ?, ?, ?, 'tunai', 'selesai')");
            $saleStmt->execute([$invoice, $customerId, $cashier['user_id'], $subtotal, $total, $paid, $paid - $total]);
            $saleId = (int)$pdo->lastInsertId();
            $itemStmt = $pdo->prepare('INSERT INTO sale_items (sale_id, product_id, sku_snapshot, product_name_snapshot, unit_snapshot, quantity, unit_price, discount_amount, line_total) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)');
            $stockStmt = $pdo->prepare('UPDATE products SET stock_quantity=stock_quantity-? WHERE product_id=?');
            $movementStmt = $pdo->prepare("INSERT INTO stock_movements (product_id, user_id, movement_type, quantity_change, stock_before, stock_after, reference_type, reference_id, notes) VALUES (?, ?, 'penjualan', ?, ?, ?, 'sale', ?, ?)");
            $responseItems = [];
            foreach ($cleanItems as $line) {
                $p = $line['product'];
                $before = (float)$p['stock_quantity'];
                $after = $before - $line['qty'];
                $itemStmt->execute([$saleId, $p['product_id'], $p['sku'], $p['product_name'], $p['unit_name'], $line['qty'], $p['sale_price'], $line['line_total']]);
                $stockStmt->execute([$line['qty'], $p['product_id']]);
                $movementStmt->execute([$p['product_id'], $cashier['user_id'], -$line['qty'], $before, $after, $saleId, 'Penjualan ' . $invoice]);
                $responseItems[] = ['code' => $p['sku'], 'name' => $p['product_name'], 'qty' => $line['qty'], 'price' => (float)$p['sale_price'], 'subtotal' => $line['line_total'], 'stock_after' => $after];
            }
            $pdo->commit();
            json_response(['success' => true, 'message' => 'Transaksi berhasil disimpan ke database.', 'data' => [
                'transactionNo' => $invoice,
                'date' => date(DATE_ATOM),
                'customer' => $customerName !== '' ? $customerName : 'Pelanggan Umum',
                'cashier' => $username,
                'subtotal' => $subtotal,
                'paid' => $paid,
                'change' => $paid - $total,
                'items' => $responseItems
            ]]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            json_response(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    json_response(['success' => false, 'message' => 'Endpoint tidak ditemukan.'], 404);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Kesalahan server/database: ' . $e->getMessage()], 500);
}
