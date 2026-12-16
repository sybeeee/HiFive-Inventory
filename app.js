/* HiFive Inventory — frontend untuk sistem manajemen dan transaksi minimarket.
   Autentikasi, master data, dan transaksi menggunakan PHP/MySQL saat dijalankan melalui XAMPP. */

const $ = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const slug = (label) => label.toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const ICON_PATHS = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .6 3.5 2.4 3.5 5.5"/>',
  truck:'<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8z"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  box:'<path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9zM3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  ruler:'<rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>',
  wh:'<path d="M3 10 12 4l9 6v10H3z"/><path d="M8 20v-6h8v6M8 17h8"/>',
  inbox:'<path d="M4 14 6.5 5h11L20 14v5H4z"/><path d="M4 14h5l1 2h4l1-2h5"/>',
  sl:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>',
  cash:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  clip:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h6"/>',
  file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  logout:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  chev:'<path d="m6 9 6 6 6-6"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  dots:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  package:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
function icon(name, style = '') {
  return `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" ${style ? `style="${style}"` : ''}>${ICON_PATHS[name] || ICON_PATHS.box}</svg>`;
}
function fillIcons(root = document) {
  root.querySelectorAll('[data-i]').forEach((node) => { node.innerHTML = icon(node.dataset.i); });
}

const MENU = [
  {group:'OVERVIEW',items:[['Dashboard','Dashboard',['admin','gudang','kasir']]]},
  {group:'MASTER DATA',items:[
    ['Barang','Barang',['admin','gudang']],
    ['Kategori','Kategori',['admin','gudang']],
    ['Supplier','Supplier',['admin','gudang']],
    ['Pelanggan','Pelanggan',['admin']]
  ]},
  {group:'OPERASIONAL',items:[
    ['Kasir','Kasir',['admin','kasir']],
    ['Persediaan','Gudang',['admin','gudang']]
  ]},
  {group:'PREFERENSI',items:[
    ['Pengguna','Pengguna',['admin']],
    ['Pengaturan','Pengaturan',['admin','gudang','kasir']]
  ]}
];
const MENU_TITLES = new Map();
const NAV_ASSET = Object.fromEntries(MENU.flatMap(group => group.items.map(([label,iconName]) => [label,iconName])));
const ASSET_PATH = (filename) => `assets/nav-icons/${encodeURIComponent(filename)}.svg`;
const ROLE_LABEL = {admin:'Admin',gudang:'Gudang',kasir:'Kasir'};
const ROLE_DESCRIPTION = {admin:'Administrator',gudang:'Petugas Gudang',kasir:'Kasir'};
const MASCOTS = {
  dashboard:'assets/mascots/06_peeking_menyapa.png',
  gudang:'assets/mascots/07_ceklist_gudang.png',
  kasir:'assets/mascots/08_yeay_paket.png',
  default:'assets/mascots/01_hai_wave.png'
};

const nav = $('nav');
function renderNavigationForRole(role = currentUser?.role) {
  if (nav.dataset.role === String(role) && nav.childElementCount) return;
  nav.dataset.role = String(role || '');
  MENU_TITLES.clear();
  const visibleGroups = MENU.map(group => ({
    group: group.group,
    items: group.items.filter(([, , roles]) => roles.includes(role))
  })).filter(group => group.items.length);
  visibleGroups.forEach(group => group.items.forEach(([label]) => MENU_TITLES.set(slug(label), label)));
  nav.innerHTML = visibleGroups.map((group, index) => `
    <section class="g" data-group="${index}" data-group-name="${escapeHTML(group.group)}">
      <button class="gh" type="button" aria-expanded="false"><span>${escapeHTML(group.group)}</span>${icon('chev')}</button>
      <div class="gb"><div>
        ${group.items.map(([label, iconName]) => `
          <a class="nv" href="#${slug(label)}" data-label="${escapeHTML(label)}" title="${escapeHTML(label)}">
            <span class="nav-icon"><img src="${ASSET_PATH(iconName)}" alt="" width="14" height="14"></span>
            <span class="nav-label">${escapeHTML(label)}</span>
          </a>`).join('')}
      </div></div>
    </section>`).join('');
}

nav.addEventListener('click', (event) => {
  const groupButton = event.target.closest('.gh');
  if (groupButton) {
    const section = groupButton.closest('.g');
    const open = section.classList.toggle('open');
    groupButton.setAttribute('aria-expanded', String(open));
  }
  const link = event.target.closest('.nv');
  if (link && window.matchMedia('(max-width: 1000px)').matches) $('side').classList.remove('show');
});

const ROLE_EXPANDED_GROUPS = {
  admin: ['OVERVIEW', 'MASTER DATA', 'OPERASIONAL', 'PREFERENSI'],
  gudang: ['OVERVIEW', 'MASTER DATA', 'OPERASIONAL', 'PREFERENSI'],
  kasir: ['OVERVIEW', 'OPERASIONAL', 'PREFERENSI']
};
function applyRoleMenuDefaults() {
  const expanded = new Set(ROLE_EXPANDED_GROUPS[currentUser?.role] || ['OVERVIEW']);
  document.querySelectorAll('#nav .g').forEach(section => {
    const isOpen = expanded.has(section.dataset.groupName);
    section.classList.toggle('open', isOpen);
    section.querySelector('.gh')?.setAttribute('aria-expanded', String(isOpen));
  });
}

let currentUser = null;
let currentPageKey = 'dashboard';
let pageRecords = {};
let cart = [];
let toastTimer = null;

function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function setAuthError(id, message = '') {
  const element = $(id);
  element.textContent = message;
  element.classList.toggle('show', Boolean(message));
}
function initials(username) {
  return (String(username || 'U').trim().charAt(0) || 'U').toUpperCase();
}
function roleName(role) {
  return ROLE_DESCRIPTION[role] || 'Pengguna';
}

/* Passwords are hashed locally for this UI prototype. Production authentication belongs on the server. */
function fallbackDigest(value) {
  let h1 = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h1 ^= value.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return `local-${(h1 >>> 0).toString(16).padStart(8,'0')}`;
}
async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (window.crypto && window.crypto.subtle) {
    const bytes = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2,'0')).join('');
  }
  return fallbackDigest(input);
}
function makeSalt() {
  if (window.crypto && window.crypto.getRandomValues) {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return [...bytes].map(byte => byte.toString(16).padStart(2,'0')).join('');
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
function readUsers() {
  try { return JSON.parse(localStorage.getItem('hifive_users') || '[]'); }
  catch { return []; }
}
function writeUsers(users) { localStorage.setItem('hifive_users', JSON.stringify(users)); }
async function ensureDemoUsers() {
  const users = readUsers();
  const demos = [
    {username:'admin', role:'admin', password:'admin123'},
    {username:'gudang', role:'gudang', password:'gudang123'},
    {username:'kasir', role:'kasir', password:'kasir123'}
  ];
  let changed = false;
  for (const demo of demos) {
    if (!users.some(user => user.username.toLowerCase() === demo.username)) {
      const salt = makeSalt();
      users.push({username:demo.username, role:demo.role, salt, passwordHash:await hashPassword(demo.password,salt), createdAt:new Date().toISOString()});
      changed = true;
    }
  }
  if (changed) writeUsers(users);
}
function readSession() {
  const raw = sessionStorage.getItem('hifive_session') || localStorage.getItem('hifive_session');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
function saveSession(user, remember) {
  const session = JSON.stringify({username:user.username,role:user.role});
  sessionStorage.removeItem('hifive_session');
  localStorage.removeItem('hifive_session');
  (remember ? localStorage : sessionStorage).setItem('hifive_session', session);
}
function clearSession() {
  sessionStorage.removeItem('hifive_session');
  localStorage.removeItem('hifive_session');
}
function restoreUser() {
  const session = readSession();
  if (!session) return null;
  const user = readUsers().find(item => item.username.toLowerCase() === String(session.username).toLowerCase());
  if (!user || (user.status && user.status !== 'Aktif')) {
    clearSession();
    return null;
  }
  return {username:user.username,role:user.role};
}
function updateProfileUI() {
  if (!currentUser) return;
  const username = currentUser.username;
  const role = ROLE_LABEL[currentUser.role] || 'Pengguna';
  const letter = initials(username);
  ['sideAvatar','topAvatar'].forEach(id => { $(id).textContent = letter; });
  ['sideUsername','topUsername','menuUsername'].forEach(id => { $(id).textContent = username; });
  $('sideRole').textContent = role;
  $('menuRole').textContent = roleName(currentUser.role);
}
function showLoginPanel(which) {
  $('loginPanel').classList.toggle('hide', which !== 'login');
  $('registerPanel').classList.toggle('hide', which !== 'register');
  setAuthError('loginError');
  setAuthError('registerError');
}
function loginIntoApp(user, remember = false) {
  currentUser = {username:user.username,role:user.role};
  saveSession(user, remember);
  renderNavigationForRole(currentUser.role);
  applyTheme(readSavedTheme());
  updateProfileUI();
  applyRoleMenuDefaults();
  loadNotificationReadState();
  $('side').classList.remove('collapsed', 'show');
  $('sideProfileDock').classList.remove('open');
  $('profileTop').classList.remove('open');
  $('login').classList.add('hide');
  $('app').classList.remove('hide');
  location.hash = 'dashboard';
  renderRoute();
  showToast(`Selamat datang, ${user.username}!`);
}

$('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  setAuthError('loginError');
  const username = $('loginUsername').value.trim();
  const password = $('loginPassword').value;
  if (!username || !password) return setAuthError('loginError','Username dan password wajib diisi.');
  let user = readUsers().find(item => item.username.toLowerCase() === username.toLowerCase());
  if (window.HIFIVE_API?.enabled) {
    try {
      const response = await fetch(`${window.HIFIVE_API.baseUrl}?action=login`, {method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({username,password})});
      const result = await response.json();
      if (!response.ok || !result.success) return setAuthError('loginError',result.message || 'Login server gagal.');
      user = result.user;
      try { await window.HiFiveCRUD?.syncFromApi(); await refreshInventoryFromApi(); } catch (syncError) { console.warn('Sinkronisasi data belum selesai:', syncError); }
    } catch (_) { return setAuthError('loginError','Server HiFive belum aktif. Jalankan Apache dan MySQL melalui XAMPP.'); }
  } else {
    if (!user) return setAuthError('loginError','Akun tidak ditemukan. Periksa username atau buat akun baru.');
    if (user.status && user.status !== 'Aktif') return setAuthError('loginError','Akun ini sedang Nonaktif. Hubungi Administrator.');
    const passwordHash = await hashPassword(password,user.salt);
    if (passwordHash !== user.passwordHash) return setAuthError('loginError','Password belum sesuai. Silakan coba lagi.');
  }
  loginIntoApp(user, $('rememberMe').checked);
});
$('registerForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  setAuthError('registerError');
  const username = $('registerUsername').value.trim();
  const role = $('registerRole').value;
  const password = $('registerPassword').value;
  const confirm = $('registerConfirm').value;
  if (username.length < 3) return setAuthError('registerError','Username minimal terdiri dari 3 karakter.');
  if (!['gudang','kasir'].includes(role)) return setAuthError('registerError','Akun publik hanya dapat dibuat untuk role Gudang atau Kasir. Hubungi Admin untuk pengelolaan akses lainnya.');
  if (!/^[a-zA-Z0-9._-]+$/.test(username)) return setAuthError('registerError','Gunakan huruf, angka, titik, garis bawah, atau tanda hubung pada username.');
  if (password.length < 6) return setAuthError('registerError','Password minimal terdiri dari 6 karakter.');
  if (password !== confirm) return setAuthError('registerError','Konfirmasi password belum sama.');
  const users = readUsers();
  if (users.some(user => user.username.toLowerCase() === username.toLowerCase())) return setAuthError('registerError','Username sudah digunakan. Coba username lain.');
  if (window.HIFIVE_API?.enabled) {
    try {
      const response = await fetch(`${window.HIFIVE_API.baseUrl}?action=register`, {method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({username,password,role})});
      const result = await response.json();
      if (!response.ok || !result.success) return setAuthError('registerError',result.message || 'Pendaftaran akun gagal.');
      await window.HiFiveCRUD?.syncFromApi();
    } catch (_) { return setAuthError('registerError','Server HiFive belum aktif. Jalankan Apache dan MySQL melalui XAMPP.'); }
  }
  const salt = makeSalt();
  const user = {username,role,salt,passwordHash:await hashPassword(password,salt),createdAt:new Date().toISOString()};
  users.push(user);
  writeUsers(users);
  $('registerForm').reset();
  loginIntoApp(user,true);
});
$('showRegister').addEventListener('click', () => showLoginPanel('register'));
$('showLogin').addEventListener('click', () => showLoginPanel('login'));
$('loginEye').addEventListener('click', () => {
  const input = $('loginPassword');
  input.type = input.type === 'password' ? 'text' : 'password';
});

function navIcon(label) {
  const filename = NAV_ASSET[label] || label;
  return `<span class="nav-icon"><img src="${ASSET_PATH(filename)}" alt="" width="14" height="14"></span>`;
}
function pageMascot(key) {
  if (key === 'gudang' || key === 'persediaan' || key === 'barang-masuk' || key === 'penerimaan-barang') return MASCOTS.gudang;
  if (key === 'kasir' || key.includes('penjualan')) return MASCOTS.kasir;
  if (key === 'dashboard') return MASCOTS.dashboard;
  return MASCOTS.default;
}
function badge(status) {
  const lower = String(status).toLowerCase();
  const cls = lower.includes('menipis') || lower.includes('pending') ? 'm' : lower.includes('habis') || lower.includes('batal') ? 'h' : 'w';
  return `<span class="bd ${cls}">${escapeHTML(status)}</span>`;
}
function spark(color) {
  return `<svg width="64" height="24" viewBox="0 0 64 24" fill="none" stroke="${color}" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M1 18 14 20 26 11 38 16 52 5 63 18"/></svg>`;
}
function statCard(label,value,note,bg,color,iconName,lineColor) {
  return `<div class="card st"><div class="r"><div class="ic" style="background:${bg};color:${color}">${icon(iconName)}</div><div><small>${escapeHTML(label)}</small><strong>${escapeHTML(value)}</strong></div></div><div class="f"><span>${escapeHTML(note)}</span>${spark(lineColor)}</div></div>`;
}
function renderTable(data, options = {}) {
  const statusWords = ['aman','menipis','habis','aktif','nonaktif','pending','diproses','selesai','terkirim','lunas','belum lunas'];
  return `<div class="ovf"><table class="data-table"><thead><tr>${data.c.map(header => `<th>${escapeHTML(header)}</th>`).join('')}</tr></thead><tbody>${data.r.map((row,index) => `<tr data-row="${index}">${row.map((cell,i) => {
    const isStatus = i === row.length - 1 && statusWords.includes(String(cell).toLowerCase());
    return `<td>${isStatus ? badge(cell) : escapeHTML(cell)}</td>`;
  }).join('')}</tr>`).join('')}</tbody></table></div>`;
}

const DATA = {
  barang:{c:['KODE','NAMA BARANG','KATEGORI','SATUAN','SUPPLIER','STOK','HARGA JUAL','STATUS'],r:[['BRG-001','Indomie Goreng','Makanan','Pcs','Indofood','50','Rp3.000','Aman'],['BRG-002','Aqua 600 ml','Minuman','Botol','Danone','120','Rp3.500','Aman'],['BRG-003','Telur Ayam','Sembako','Kg','CV Sejahtera','8','Rp28.000','Menipis'],['BRG-004','Roti Tawar','Bakery','Pcs','Sari Roti','75','Rp15.000','Aman'],['BRG-005','Susu UHT 1 L','Minuman','Kotak','Ultrajaya','5','Rp18.000','Menipis']],n:'1.250',t:['Total Barang','Stok Aktif','Stok Menipis'],v:['1.250','1.218','32'],f:['Produk terdaftar','Barang tersedia','Butuh perhatian'],sub:'Kelola katalog produk, kode barang, satuan, harga, dan batas minimum stok.',cr:'Master Data',add:'Tambah Barang'},
  supplier:{c:['KODE','NAMA SUPPLIER','KONTAK','KOTA','STATUS'],r:[['SUP-001','Indofood','0711-100200','Palembang','Aktif'],['SUP-002','Danone','0711-300400','Jakarta','Aktif'],['SUP-003','CV Sejahtera','0711-500600','Palembang','Aktif'],['SUP-004','Sari Roti','0711-700800','Bekasi','Aktif'],['SUP-005','Ultrajaya','0711-900100','Bandung','Aktif']],n:'20',cr:'Kontak',add:'Tambah Supplier'},
  pelanggan:{c:['KODE','NAMA PELANGGAN','KONTAK','KOTA','STATUS'],r:[['PLG-001','Budi Santoso','0812-1111-2222','Palembang','Aktif'],['PLG-002','Siti Aminah','0813-3333-4444','Palembang','Aktif'],['PLG-003','Toko Makmur','0821-5555-6666','Prabumulih','Aktif'],['PLG-004','Rina Wijaya','0852-7777-8888','Palembang','Aktif'],['PLG-005','Warung Bu Ani','0877-9999-0000','Indralaya','Aktif']],n:'86',cr:'Kontak',add:'Tambah Pelanggan'},
  kategori:{c:['KODE','NAMA KATEGORI','DESKRIPSI','JUMLAH BARANG','STATUS'],r:[['KTG-001','Makanan','Produk makanan kemasan','320','Aktif'],['KTG-002','Minuman','Minuman dingin dan kemasan','185','Aktif'],['KTG-003','Sembako','Kebutuhan pokok','240','Aktif'],['KTG-004','Perawatan','Kebutuhan perawatan diri','90','Aktif'],['KTG-005','Rumah Tangga','Perlengkapan rumah tangga','65','Aktif']],n:'12',cr:'Master Data',add:'Tambah Kategori'},
  satuan:{c:['KODE','NAMA SATUAN','SIMBOL','KETERANGAN','STATUS'],r:[['ST-001','Pieces','Pcs','Satuan unit','Aktif'],['ST-002','Botol','Btl','Kemasan botol','Aktif'],['ST-003','Kilogram','Kg','Satuan berat','Aktif'],['ST-004','Kotak','Ktk','Kemasan kotak','Aktif'],['ST-005','Liter','L','Satuan volume','Aktif']],n:'8',cr:'Master Data',add:'Tambah Satuan'},
  'grup-barang':{c:['KODE','NAMA GRUP','JUMLAH ITEM','KETERANGAN','STATUS'],r:[['GR-001','Produk Harian','82','Barang kebutuhan harian','Aktif'],['GR-002','Produk Segar','36','Produk segar supermarket','Aktif'],['GR-003','Produk Kemasan','150','Barang kemasan','Aktif']],n:'9',cr:'Inventory',add:'Tambah Grup'},
  'daftar-harga':{c:['KODE','NAMA BARANG','HARGA BELI','HARGA JUAL','MARGIN','STATUS'],r:[['HRG-001','Indomie Goreng','Rp2.400','Rp3.000','25%','Aktif'],['HRG-002','Aqua 600 ml','Rp2.800','Rp3.500','25%','Aktif'],['HRG-003','Roti Tawar','Rp12.000','Rp15.000','25%','Aktif']],n:'1.250',cr:'Inventory',add:'Tambah Harga'},
  'barang-masuk':{c:['NO. PENERIMAAN','TANGGAL','SUPPLIER','JUMLAH ITEM','DICATAT OLEH','STATUS'],r:[['GRN-001','06 Nov 2026','Indofood','100 pcs','Admin','Selesai'],['GRN-002','05 Nov 2026','Danone','80 botol','Gudang','Selesai'],['GRN-003','04 Nov 2026','CV Sejahtera','25 kg','Gudang','Diproses']],n:'48',cr:'Inventory',add:'Catat Barang Masuk'},
  'riwayat-stok':{c:['TANGGAL','KODE BARANG','NAMA BARANG','JENIS AKTIVITAS','PERUBAHAN','PENGGUNA'],r:[['06 Nov 2026','BRG-001','Indomie Goreng','Barang keluar','-10 pcs','Kasir'],['06 Nov 2026','BRG-002','Aqua 600 ml','Barang masuk','+100 botol','Gudang'],['05 Nov 2026','BRG-003','Telur Ayam','Penyesuaian','-2 kg','Admin']],n:'320',cr:'Inventory',add:'Tambah Riwayat'},
  'penyesuaian-stok':{c:['NO. PENYESUAIAN','TANGGAL','NAMA BARANG','STOK SISTEM','STOK FISIK','STATUS'],r:[['ADJ-001','06 Nov 2026','Telur Ayam','10 kg','8 kg','Selesai'],['ADJ-002','05 Nov 2026','Susu UHT 1 L','15 kotak','14 kotak','Diproses']],n:'14',cr:'Inventory',add:'Buat Penyesuaian'},
  'pesanan-penjualan':{c:['NO. PESANAN','TANGGAL','PELANGGAN','TOTAL','STATUS'],r:[['SO-001','06 Nov 2026','Budi Santoso','Rp125.000','Selesai'],['SO-002','06 Nov 2026','Toko Makmur','Rp84.500','Diproses'],['SO-003','05 Nov 2026','Siti Aminah','Rp240.000','Selesai']],n:'250',cr:'Penjualan',add:'Buat Pesanan'},
  invoice:{c:['NO. INVOICE','TANGGAL','PELANGGAN','JATUH TEMPO','TOTAL','STATUS'],r:[['INV-001','06 Nov 2026','Budi Santoso','06 Nov 2026','Rp125.000','Lunas'],['INV-002','05 Nov 2026','Toko Makmur','12 Nov 2026','Rp84.500','Belum Lunas']],n:'124',cr:'Penjualan',add:'Buat Invoice'},
  'pesanan-pembelian':{c:['NO. PO','TANGGAL','SUPPLIER','TOTAL ITEM','TOTAL','STATUS'],r:[['PO-001','06 Nov 2026','Indofood','100 pcs','Rp240.000','Diproses'],['PO-002','05 Nov 2026','Danone','80 botol','Rp224.000','Selesai']],n:'32',cr:'Pembelian',add:'Buat Pesanan Pembelian'},
  'penerimaan-barang':{c:['NO. PENERIMAAN','TANGGAL','NO. PO','SUPPLIER','JUMLAH ITEM','STATUS'],r:[['GRN-001','06 Nov 2026','PO-001','Indofood','100 pcs','Selesai'],['GRN-002','05 Nov 2026','PO-002','Danone','80 botol','Selesai']],n:'28',cr:'Pembelian',add:'Catat Penerimaan'},
  'tagihan-supplier':{c:['NO. TAGIHAN','SUPPLIER','TANGGAL','JATUH TEMPO','TOTAL','STATUS'],r:[['BILL-001','Indofood','06 Nov 2026','13 Nov 2026','Rp240.000','Belum Lunas'],['BILL-002','Danone','05 Nov 2026','12 Nov 2026','Rp224.000','Lunas']],n:'20',cr:'Pembelian',add:'Tambah Tagihan'},
  'pembayaran-diterima':{c:['NO. PEMBAYARAN','TANGGAL','PELANGGAN','METODE','JUMLAH','STATUS'],r:[['PAY-001','06 Nov 2026','Budi Santoso','Tunai','Rp125.000','Selesai'],['PAY-002','06 Nov 2026','Toko Makmur','Transfer','Rp84.500','Selesai']],n:'250',cr:'Penjualan',add:'Catat Pembayaran'},
  'pembayaran-supplier':{c:['NO. PEMBAYARAN','TANGGAL','SUPPLIER','METODE','JUMLAH','STATUS'],r:[['SP-001','06 Nov 2026','Indofood','Transfer','Rp240.000','Selesai'],['SP-002','05 Nov 2026','Danone','Transfer','Rp224.000','Selesai']],n:'18',cr:'Pembelian',add:'Catat Pembayaran'},
  pengguna:{c:['USERNAME','ROLE','TANGGAL DIBUAT','STATUS'],r:[],n:'3',cr:'Preferensi',add:'Tambah Pengguna'}
};

function getPageData(key, title) {
  if (!pageRecords[key]) {
    let source = DATA[key];
    if (key === 'pengguna') {
      source = {...DATA.pengguna, r:readUsers().map(user => [user.username, ROLE_LABEL[user.role] || 'Pengguna', user.createdAt ? new Date(user.createdAt).toLocaleDateString('id-ID') : '-', 'Aktif']), n:String(readUsers().length)};
    }
    if (!source) {
      const prefixes = {supplier:'SUP',pelanggan:'PLG',barang:'BRG'};
      const prefix = prefixes[key] || key.slice(0,3).toUpperCase();
      source = {
        c:['NOMOR','NAMA / REFERENSI','TANGGAL','KETERANGAN','STATUS'],
        r:[1,2,3,4,5].map(index => [`${prefix}-${String(index).padStart(3,'0')}`,`${title} ${index}`,`${String(index).padStart(2,'0')} Nov 2026`,'Data contoh','Selesai']),
        n:'5',cr:'HiFive Inventory',add:`Tambah ${title}`
      };
    }
    pageRecords[key] = JSON.parse(JSON.stringify(source));
  }
  return pageRecords[key];
}

function dashboard() {
  const username = escapeHTML(currentUser?.username || 'User');
  const metric = (id,label,note,bg,color,iconName,lineColor) => `
    <div class="card st"><div class="r"><div class="ic" style="background:${bg};color:${color}">${icon(iconName)}</div><div><small>${escapeHTML(label)}</small><strong id="${id}">Memuat...</strong></div></div><div class="f"><span>${escapeHTML(note)}</span>${spark(lineColor)}</div></div>`;
  return `
    <div class="banner">
      <img src="${MASCOTS.dashboard}" alt="Maskot HiFive sedang menyapa">
      <div><h3>Halo, ${username}!</h3><p>Berikut ringkasan aktivitas dan performa minimarket hari ini.</p></div>
      <span class="tag">MANAGE STOCK. MOVE SMART.</span>
    </div>
    <div class="stats dashboard-stats">
      ${metric('metricSalesToday','Penjualan Hari Ini','Total transaksi selesai','#F7C6D6','var(--pinkd)','cash','#BD6F8D')}
      ${metric('metricTransactionsToday','Transaksi Hari Ini','Jumlah transaksi','#CBEBE5','var(--deep)','clip','#459F96')}
      ${metric('metricProducts','Produk Aktif','Barang terdaftar','#FFE2D0','#D9884A','package','#D9884A')}
      ${metric('metricLowStock','Stok Menipis','Perlu segera diperiksa','#EBD3EA','#8D5E93','box','#8D5E93')}
    </div>
    <div class="row">
      <section class="card pn dashboard-report">
        <div class="hd"><h4>${icon('chart')}Ringkasan Penjualan</h4><span class="bd">Bulan ini</span></div>
        <div class="dashboard-monthly-metrics">
          <div><small>Total Penjualan</small><strong id="metricSalesMonth">Memuat...</strong></div>
          <div><small>Jumlah Transaksi</small><strong id="metricTransactionsMonth">Memuat...</strong></div>
        </div>
        <p class="s">Grafik penjualan tujuh hari terakhir</p>
        <div id="dashboardSalesChart" class="dashboard-sales-chart"><span class="s">Memuat data grafik...</span></div>
      </section>
      <section class="card pn">
        <div class="hd"><h4>${icon('bell')}Ringkasan Stok</h4><span class="bd" id="metricStockMonth">Memuat...</span></div>
        <p class="s">Pergerakan stok bulan ini</p>
        <div class="dashboard-stock-summary">
          <div class="li"><span class="dot" style="background:#459F96"></span><div><b>Barang Masuk</b><span id="metricStockIn">Memuat...</span></div></div>
          <div class="li"><span class="dot" style="background:#D88FA8"></span><div><b>Barang Keluar</b><span id="metricStockOut">Memuat...</span></div></div>
        </div>
      </section>
    </div>
    <div class="row">
      <section class="card pn">
        <div class="hd"><h4>${icon('package')}Daftar Stok Menipis</h4><span class="s" id="lowStockCountLabel">Memuat...</span></div>
        <div class="ovf"><table><thead><tr><th>KODE</th><th>NAMA BARANG</th><th>STOK</th><th>BATAS MINIMUM</th></tr></thead><tbody id="dashboardLowStock"><tr><td colspan="4">Memuat data stok...</td></tr></tbody></table></div>
      </section>
      <section class="card pn">
        <div class="hd"><h4>${icon('hist')}Transaksi Terbaru</h4><span class="s">5 transaksi terakhir</span></div>
        <div id="dashboardRecentSales"><p class="s">Memuat transaksi...</p></div>
      </section>
    </div>`;
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString('id-ID', {maximumFractionDigits:2});
}
function renderDashboardChart(rows) {
  const mount = $('dashboardSalesChart');
  if (!mount) return;
  if (!Array.isArray(rows) || rows.length === 0) {
    mount.innerHTML = '<p class="s">Belum ada data penjualan pada tujuh hari terakhir.</p>';
    return;
  }
  const values = rows.map(row => Number(row.total || 0));
  const max = Math.max(1, ...values);
  const width = 620, height = 170, left = 14, bottom = 132, usable = 560;
  const step = usable / Math.max(1, rows.length);
  const bars = rows.map((row,index) => {
    const value = Number(row.total || 0);
    const barHeight = Math.max(value > 0 ? 3 : 0, (value/max)*92);
    const x = left + index*step + step*0.24;
    const y = bottom - barHeight;
    const date = new Date(`${row.date}T00:00:00`);
    const label = new Intl.DateTimeFormat('id-ID',{day:'2-digit',month:'short'}).format(date);
    return `<rect x="${x}" y="${y}" width="${step*0.52}" height="${barHeight}" rx="5" fill="#79C9BF"><title>${label}: ${rupiah(value)}</title></rect><text x="${x+step*0.26}" y="153" text-anchor="middle" font-size="10" fill="var(--muted)">${label}</text>`;
  }).join('');
  mount.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik penjualan tujuh hari terakhir"><path d="M10 40H610M10 86H610M10 132H610" stroke="var(--line)" stroke-dasharray="3 4"/>${bars}</svg>`;
}
async function loadDashboardSummary() {
  if (!window.HIFIVE_API?.enabled) {
    const ids = ['metricSalesToday','metricTransactionsToday','metricProducts','metricLowStock','metricSalesMonth','metricTransactionsMonth','metricStockIn','metricStockOut','metricStockMonth','lowStockCountLabel'];
    ids.forEach(id => { const node=$(id); if(node) node.textContent='Data tersedia setelah database terhubung'; });
    return;
  }
  try {
    const response = await fetch(`${window.HIFIVE_API.baseUrl}?action=dashboard-summary`, {credentials:'same-origin'});
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || 'Ringkasan dashboard gagal dimuat.');
    const data = result.data || {};
    const stats = data.stats || {};
    const setText = (id,value) => { const node=$(id); if(node) node.textContent=value; };
    setText('metricSalesToday',rupiah(stats.sales_today));
    setText('metricTransactionsToday',formatNumber(stats.transactions_today));
    setText('metricProducts',formatNumber(stats.products_active));
    setText('metricLowStock',formatNumber(stats.low_stock_count));
    setText('metricSalesMonth',rupiah(stats.sales_month));
    setText('metricTransactionsMonth',formatNumber(stats.transactions_month));
    setText('metricStockIn',`${formatNumber(stats.stock_in_month)} unit`);
    setText('metricStockOut',`${formatNumber(stats.stock_out_month)} unit`);
    setText('metricStockMonth','Bulan ini');
    setText('lowStockCountLabel',`${formatNumber(stats.low_stock_count)} produk perlu dicek`);
    renderDashboardChart(data.daily_sales || []);
    const lowStock = $('dashboardLowStock');
    if (lowStock) {
      const rows = data.low_stock || [];
      lowStock.innerHTML = rows.length ? rows.map(item => `<tr><td>${escapeHTML(item.sku)}</td><td>${escapeHTML(item.product_name)}</td><td>${formatNumber(item.stock_quantity)} ${escapeHTML(item.unit_symbol)}</td><td>${formatNumber(item.minimum_stock)} ${escapeHTML(item.unit_symbol)}</td></tr>`).join('') : '<tr><td colspan="4">Tidak ada stok menipis. Stok aman!</td></tr>';
    }
    const recent = $('dashboardRecentSales');
    if (recent) {
      const rows = data.recent_sales || [];
      recent.innerHTML = rows.length ? rows.map(item => `<div class="li"><div><b>${escapeHTML(item.invoice_number)}</b><span>${escapeHTML(item.customer_name)} · ${escapeHTML(item.cashier)}</span></div><em>${rupiah(item.total_amount)}</em></div>`).join('') : '<p class="s">Belum ada transaksi penjualan.</p>';
    }
  } catch (error) {
    console.warn('Dashboard summary gagal dimuat:', error);
    ['metricSalesToday','metricTransactionsToday','metricProducts','metricLowStock','metricSalesMonth','metricTransactionsMonth','metricStockIn','metricStockOut'].forEach(id => { const node=$(id); if(node) node.textContent='Gagal memuat'; });
  }
}

function pageHeader(title,key,crumb,description) {
  return `<div class="ph"><div><div class="crumb">HIFIVE INVENTORY &nbsp;/&nbsp; ${escapeHTML(crumb || 'MENU')}</div><h1>${escapeHTML(title)}</h1><p>${escapeHTML(description || `Kelola dan pantau data ${title.toLowerCase()} secara terpusat.`)}</p></div><img src="${pageMascot(key)}" alt="Maskot HiFive"></div>`;
}
function genericPage(title,key) {
  if (window.HiFiveCRUD && window.HiFiveCRUD.isMasterPage(key)) return window.HiFiveCRUD.renderPage(title,key);
  const data = getPageData(key,title);
  const metrics = data.t || ['Total Data','Aktif','Perlu Perhatian'];
  const values = data.v || [data.n || '5',data.n || '5','0'];
  const captions = data.f || ['Data terdaftar','Data tersedia','Butuh perhatian'];
  const colors = [['#F7C6D6','var(--pinkd)'],['#CBEBE5','var(--deep)'],['#FFE2D0','#D9884A']];
  const metricCards = metrics.slice(0,3).map((label,index) => statCard(label,values[index],captions[index],colors[index][0],colors[index][1],index===1?'check':'package',['#BD6F8D','#459F96','#D9884A'][index])).join('');
  return `${pageHeader(title,key,data.cr,data.sub)}
    <div class="stats three-stats">${metricCards}</div>
    <section class="card pn">
      <div class="hd"><h4>${navIcon(title)}Daftar ${escapeHTML(title)}</h4><span class="s">Data contoh untuk preview antarmuka</span></div>
      <div class="tb"><div class="sr"><span data-i="search"></span><input id="pageSearch" placeholder="Cari ${escapeHTML(title.toLowerCase())}..." aria-label="Cari data"></div><select class="sel" id="statusFilter"><option value="">Semua Status</option><option>Aman</option><option>Menipis</option><option>Aktif</option><option>Selesai</option></select><button class="btn" type="button" data-action="add">+ ${escapeHTML(data.add || `Tambah ${title}`)}</button></div>
      <div id="tableMount">${renderTable(data)}</div>
      <div class="pg"><span>Menampilkan ${data.r.length ? `1–${data.r.length}` : '0'} dari ${escapeHTML(data.n || data.r.length)} data</span><span>‹ &nbsp;<b>1</b>&nbsp; ›</span></div>
    </section>`;
}
function gudangPage() {
  const data = {
    c:['KODE','NAMA BARANG','KATEGORI','SUPPLIER','STOK','LOKASI','STATUS'],
    r:[['BRG-001','Indomie Goreng','Makanan','Indofood','50 pcs','Rak A-01','Aman'],['BRG-002','Aqua 600 ml','Minuman','Danone','120 botol','Rak B-02','Aman'],['BRG-003','Telur Ayam','Sembako','CV Sejahtera','8 kg','Rak C-01','Menipis'],['BRG-004','Roti Tawar','Bakery','Sari Roti','75 pcs','Rak D-04','Aman'],['BRG-005','Susu UHT 1 L','Minuman','Ultrajaya','5 kotak','Rak B-03','Menipis']]
  };
  return `${pageHeader('Gudang','gudang','INVENTORY','Pantau ketersediaan stok, barang menipis, dan nilai persediaan supermarket.')}
    <div class="stats">${statCard('Total Stok','2.840','Unit barang tersedia','#F7C6D6','var(--pinkd)','package','#BD6F8D')}${statCard('Stok Menipis','32','Perlu segera diperiksa','#CBEBE5','var(--deep)','box','#459F96')}${statCard('Barang Masuk','1.250','Bulan ini','#FFE2D0','#D9884A','inbox','#D9884A')}${statCard('Barang Keluar','1.198','Bulan ini','#EBD3EA','#8D5E93','package','#8D5E93')}</div>
    <section class="card pn">
      <div class="hd"><h4>${navIcon('Gudang')}Data Stok Barang</h4><button class="btn" type="button" data-action="export">Unduh Data</button></div>
      <div class="tb"><div class="sr"><span data-i="search"></span><input id="pageSearch" placeholder="Cari nama atau kode barang..."></div><select class="sel"><option>Semua Kategori</option><option>Makanan</option><option>Minuman</option></select><select class="sel"><option>Semua Supplier</option><option>Indofood</option><option>Danone</option></select><select class="sel" id="statusFilter"><option value="">Semua Status</option><option>Aman</option><option>Menipis</option></select></div>
      <div id="tableMount">${renderTable(data)}</div>
    </section>
    <section class="card pn" style="margin-top:16px"><h4>Ringkasan Kondisi Stok</h4><div class="stock-bars">
      <div class="stock-bar"><div class="hd"><b>Tersedia</b><b>68%</b></div><div class="line"><span style="width:68%;background:#79C9BF"></span></div></div>
      <div class="stock-bar"><div class="hd"><b>Menipis</b><b>18%</b></div><div class="line"><span style="width:18%;background:#D88FA8"></span></div></div>
      <div class="stock-bar"><div class="hd"><b>Habis</b><b>14%</b></div><div class="line"><span style="width:14%;background:#D9884A"></span></div></div>
    </div></section>`;
}
function inventoryPage() {
  return `${pageHeader('Persediaan','persediaan','OPERASIONAL','Kelola stok barang, catat barang masuk dan keluar, serta pantau seluruh riwayat perubahan stok.')}
    <div class="stats inventory-stats">
      ${statCard('Total Produk','Memuat...','Produk aktif','#F7C6D6','var(--pinkd)','package','#BD6F8D')}
      ${statCard('Total Unit Stok','Memuat...','Jumlah seluruh persediaan','#CBEBE5','var(--deep)','box','#459F96')}
      ${statCard('Stok Menipis','Memuat...','Perlu segera diperiksa','#FFE2D0','#D9884A','bell','#D9884A')}
      ${statCard('Pergerakan Bulan Ini','Memuat...','Barang masuk dan keluar','#EBD3EA','#8D5E93','hist','#8D5E93')}
    </div>
    <section class="card pn inventory-workspace">
      <div class="inventory-tabs" role="tablist" aria-label="Bagian persediaan">
        <button type="button" class="inventory-tab active" role="tab" aria-selected="true" data-inventory-tab="stock">${icon('box')}Stok Barang</button>
        <button type="button" class="inventory-tab" role="tab" aria-selected="false" data-inventory-tab="movement">${icon('inbox')}Pergerakan Stok</button>
        <button type="button" class="inventory-tab" role="tab" aria-selected="false" data-inventory-tab="history">${icon('hist')}Riwayat Stok</button>
      </div>
      <section class="inventory-panel" data-inventory-panel="stock">
        <div class="hd"><div><h4>Stok Barang Saat Ini</h4><p class="s">Jumlah stok terbaru setelah barang masuk, barang keluar, dan transaksi kasir.</p></div><button class="btn" type="button" data-inventory-goto="movement">+ Catat Pergerakan</button></div>
        <div class="tb inventory-toolbar"><div class="sr"><span data-i="search"></span><input id="inventoryStockSearch" placeholder="Cari kode atau nama barang..."></div><select class="sel" id="inventoryStockFilter"><option value="all">Semua Kondisi</option><option value="low">Stok Menipis</option><option value="safe">Stok Aman</option></select></div>
        <div class="ovf"><table class="data-table"><thead><tr><th>KODE</th><th>NAMA BARANG</th><th>KATEGORI</th><th>STOK TERSEDIA</th><th>BATAS MINIMUM</th><th>KONDISI</th></tr></thead><tbody id="inventoryStockRows"><tr><td colspan="6">Memuat stok barang...</td></tr></tbody></table></div>
        <p class="inventory-footnote">Stok di halaman ini mengikuti data produk pada database.</p>
      </section>
      <section class="inventory-panel" data-inventory-panel="movement" hidden>
        <div class="hd"><div><h4>Catat Pergerakan Stok</h4><p class="s">Gunakan satu formulir untuk barang masuk maupun barang keluar.</p></div></div>
        <form id="inventoryMovementForm" class="inventory-form">
          <div class="inventory-form-grid">
            <div class="inventory-field"><label for="inventoryMovementType">Jenis Pergerakan</label><select class="in" id="inventoryMovementType" required><option value="masuk">Barang Masuk — menambah stok</option><option value="keluar">Barang Keluar — mengurangi stok</option></select></div>
            <div class="inventory-field"><label for="inventoryProduct">Pilih Barang</label><select class="in" id="inventoryProduct" required><option value="">Memuat barang...</option></select></div>
            <div class="inventory-field"><label for="inventoryQuantity">Jumlah</label><input class="in" id="inventoryQuantity" type="number" min="0.01" step="0.01" placeholder="Masukkan jumlah barang" required></div>
            <div class="inventory-field"><label for="inventoryNotes">Keterangan</label><input class="in" id="inventoryNotes" type="text" maxlength="240" placeholder="Contoh: stok diterima dari supplier / barang rusak"></div>
          </div>
          <div class="inventory-hint" id="inventoryMovementHint">Barang masuk akan menambah jumlah stok secara otomatis.</div>
          <div class="inventory-form-actions"><button class="btn secondary" type="reset">Reset</button><button class="btn" type="submit" id="inventoryMovementSubmit">Simpan Pergerakan Stok</button></div>
        </form>
      </section>
      <section class="inventory-panel" data-inventory-panel="history" hidden>
        <div class="hd"><div><h4>Riwayat Perubahan Stok</h4><p class="s">Termasuk barang masuk, barang keluar manual, dan barang terjual melalui Kasir.</p></div><button class="btn secondary" type="button" id="inventoryRefreshHistory">Muat Ulang</button></div>
        <div class="tb inventory-toolbar"><div class="sr"><span data-i="search"></span><input id="inventoryHistorySearch" placeholder="Cari barang, pengguna, atau keterangan..."></div><select class="sel" id="inventoryHistoryFilter"><option value="all">Semua Aktivitas</option><option value="masuk">Barang Masuk</option><option value="keluar">Barang Keluar</option><option value="penjualan">Penjualan Kasir</option><option value="penyesuaian">Penyesuaian</option><option value="retur">Retur</option></select></div>
        <div class="ovf"><table class="data-table"><thead><tr><th>TANGGAL</th><th>BARANG</th><th>JENIS AKTIVITAS</th><th>PERUBAHAN</th><th>STOK AKHIR</th><th>PENGGUNA</th><th>KETERANGAN</th></tr></thead><tbody id="inventoryHistoryRows"><tr><td colspan="7">Memuat riwayat stok...</td></tr></tbody></table></div>
      </section>
    </section>`;
}

let inventoryCache = {products:[], movements:[]};
function formatInventoryDate(value) {
  if (!value) return '-';
  const date = new Date(String(value).replace(' ','T'));
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short'}).format(date);
}
function movementLabel(type) {
  return ({masuk:'Barang Masuk',keluar:'Barang Keluar',penjualan:'Penjualan Kasir',penyesuaian:'Penyesuaian Stok',retur:'Retur'})[type] || type;
}
function renderInventoryStock() {
  const mount = $('inventoryStockRows');
  if (!mount) return;
  const query = ($('inventoryStockSearch')?.value || '').trim().toLowerCase();
  const filter = $('inventoryStockFilter')?.value || 'all';
  const rows = inventoryCache.products.filter(item => {
    const low = Number(item.stock_quantity) <= Number(item.minimum_stock);
    const matchesText = `${item.sku} ${item.product_name} ${item.category_name}`.toLowerCase().includes(query);
    return matchesText && (filter === 'all' || (filter === 'low' ? low : !low));
  });
  mount.innerHTML = rows.length ? rows.map(item => {
    const low = Number(item.stock_quantity) <= Number(item.minimum_stock);
    const status = low ? '<span class="bd m">Menipis</span>' : '<span class="bd w">Aman</span>';
    return `<tr><td>${escapeHTML(item.sku)}</td><td>${escapeHTML(item.product_name)}</td><td>${escapeHTML(item.category_name || '-')}</td><td><b>${formatNumber(item.stock_quantity)} ${escapeHTML(item.unit_symbol)}</b></td><td>${formatNumber(item.minimum_stock)} ${escapeHTML(item.unit_symbol)}</td><td>${status}</td></tr>`;
  }).join('') : '<tr><td colspan="6">Tidak ada barang yang sesuai dengan pencarian.</td></tr>';
}
function renderInventoryProducts() {
  const select = $('inventoryProduct');
  if (!select) return;
  const previous = select.value;
  select.innerHTML = '<option value="">Pilih barang</option>' + inventoryCache.products.map(item => `<option value="${Number(item.product_id)}">${escapeHTML(item.sku)} — ${escapeHTML(item.product_name)} (stok: ${formatNumber(item.stock_quantity)} ${escapeHTML(item.unit_symbol)})</option>`).join('');
  if (previous && inventoryCache.products.some(item => String(item.product_id) === previous)) select.value = previous;
}
function renderInventoryHistory() {
  const mount = $('inventoryHistoryRows');
  if (!mount) return;
  const query = ($('inventoryHistorySearch')?.value || '').trim().toLowerCase();
  const filter = $('inventoryHistoryFilter')?.value || 'all';
  const rows = inventoryCache.movements.filter(item => {
    const text = `${item.sku} ${item.product_name} ${item.username} ${item.notes || ''} ${movementLabel(item.movement_type)}`.toLowerCase();
    return text.includes(query) && (filter === 'all' || item.movement_type === filter);
  });
  mount.innerHTML = rows.length ? rows.map(item => {
    const change = Number(item.quantity_change || 0);
    const sign = change > 0 ? '+' : '';
    const color = change > 0 ? 'var(--deep)' : change < 0 ? 'var(--pinkd)' : 'var(--ink)';
    return `<tr><td>${escapeHTML(formatInventoryDate(item.movement_date))}</td><td><b>${escapeHTML(item.sku)}</b><br><span class="s">${escapeHTML(item.product_name)}</span></td><td>${escapeHTML(movementLabel(item.movement_type))}</td><td><b style="color:${color}">${sign}${formatNumber(change)} ${escapeHTML(item.unit_symbol)}</b></td><td>${formatNumber(item.stock_after)} ${escapeHTML(item.unit_symbol)}</td><td>${escapeHTML(item.username || '-')}</td><td>${escapeHTML(item.notes || '-')}</td></tr>`;
  }).join('') : '<tr><td colspan="7">Belum ada riwayat pergerakan stok.</td></tr>';
}
function renderInventoryMetrics() {
  const products = inventoryCache.products;
  const low = products.filter(item => Number(item.stock_quantity) <= Number(item.minimum_stock)).length;
  const totalUnits = products.reduce((sum,item) => sum + Number(item.stock_quantity || 0),0);
  const monthNow = new Date();
  const monthPrefix = `${monthNow.getFullYear()}-${String(monthNow.getMonth()+1).padStart(2,'0')}`;
  const monthMovements = inventoryCache.movements.filter(item => String(item.movement_date || '').slice(0,7) === monthPrefix).length;
  const values = document.querySelectorAll('.inventory-stats .st strong');
  if (values[0]) values[0].textContent = formatNumber(products.length);
  if (values[1]) values[1].textContent = formatNumber(totalUnits);
  if (values[2]) values[2].textContent = formatNumber(low);
  if (values[3]) values[3].textContent = formatNumber(monthMovements);
}
async function loadInventoryData() {
  if (!window.HIFIVE_API?.enabled) {
    showToast('Persediaan memerlukan koneksi database melalui XAMPP.');
    return;
  }
  const response = await fetch(`${window.HIFIVE_API.baseUrl}?action=inventory-data`, {credentials:'same-origin'});
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.message || 'Data persediaan gagal dimuat.');
  inventoryCache = {products:result.data.products || [], movements:result.data.movements || []};
  renderInventoryMetrics();
  renderInventoryStock();
  renderInventoryProducts();
  renderInventoryHistory();
}
function setInventoryTab(tab) {
  document.querySelectorAll('[data-inventory-tab]').forEach(button => {
    const active = button.dataset.inventoryTab === tab;
    button.classList.toggle('active',active);
    button.setAttribute('aria-selected',String(active));
  });
  document.querySelectorAll('[data-inventory-panel]').forEach(panel => { panel.hidden = panel.dataset.inventoryPanel !== tab; });
}
function bindInventoryPage() {
  $('view').querySelectorAll('[data-inventory-tab]').forEach(button => button.addEventListener('click',() => setInventoryTab(button.dataset.inventoryTab)));
  $('view').querySelectorAll('[data-inventory-goto]').forEach(button => button.addEventListener('click',() => setInventoryTab(button.dataset.inventoryGoto)));
  $('inventoryStockSearch')?.addEventListener('input',renderInventoryStock);
  $('inventoryStockFilter')?.addEventListener('change',renderInventoryStock);
  $('inventoryHistorySearch')?.addEventListener('input',renderInventoryHistory);
  $('inventoryHistoryFilter')?.addEventListener('change',renderInventoryHistory);
  $('inventoryRefreshHistory')?.addEventListener('click',() => loadInventoryData().catch(error => showToast(error.message)));
  $('inventoryMovementType')?.addEventListener('change',() => {
    const type = $('inventoryMovementType').value;
    $('inventoryMovementHint').textContent = type === 'masuk' ? 'Barang masuk akan menambah jumlah stok secara otomatis.' : 'Barang keluar akan mengurangi jumlah stok. Pastikan jumlah tidak melebihi stok tersedia.';
  });
  $('inventoryMovementForm')?.addEventListener('submit',async event => {
    event.preventDefault();
    const submit = $('inventoryMovementSubmit');
    const payload = {
      product_id:Number($('inventoryProduct').value),
      movement_type:$('inventoryMovementType').value,
      quantity:Number($('inventoryQuantity').value),
      notes:$('inventoryNotes').value.trim()
    };
    if (!payload.product_id || !Number.isFinite(payload.quantity) || payload.quantity <= 0) return showToast('Pilih barang dan isi jumlah lebih dari nol.');
    if (payload.movement_type === 'keluar' && !payload.notes) return showToast('Keterangan barang keluar wajib diisi, misalnya rusak, kedaluwarsa, atau hilang.');
    submit.disabled = true;
    submit.textContent = 'Menyimpan...';
    try {
      const response = await fetch(`${window.HIFIVE_API.baseUrl}?action=stock-movement`, {method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(payload)});
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Pergerakan stok gagal disimpan.');
      $('inventoryMovementForm').reset();
      $('inventoryMovementType').dispatchEvent(new Event('change'));
      await loadInventoryData();
      setInventoryTab('history');
      showToast(result.message || 'Pergerakan stok berhasil disimpan.');
      if (typeof window.refreshInventoryFromApi === 'function') await window.refreshInventoryFromApi();
    } catch (error) {
      showToast(error.message || 'Terjadi kesalahan saat menyimpan pergerakan stok.');
    } finally {
      submit.disabled = false;
      submit.textContent = 'Simpan Pergerakan Stok';
    }
  });
  loadInventoryData().catch(error => {
    console.error('Persediaan gagal dimuat:',error);
    const stock = $('inventoryStockRows');
    if (stock) stock.innerHTML = `<tr><td colspan="6">${escapeHTML(error.message)}</td></tr>`;
    const history = $('inventoryHistoryRows');
    if (history) history.innerHTML = `<tr><td colspan="7">${escapeHTML(error.message)}</td></tr>`;
  });
}

const PRODUCTS = [
  {code:'BRG-001',name:'Indomie Goreng',category:'Makanan',price:3000,stock:'50 pcs',symbol:'M',color:'#FBE8EF'},
  {code:'BRG-002',name:'Aqua 600 ml',category:'Minuman',price:3500,stock:'120 botol',symbol:'A',color:'#DDF3EE'},
  {code:'BRG-003',name:'Telur Ayam',category:'Sembako',price:28000,stock:'8 kg',symbol:'T',color:'#FFF0E3'},
  {code:'BRG-004',name:'Roti Tawar',category:'Bakery',price:15000,stock:'75 pcs',symbol:'R',color:'#F7EAF3'},
  {code:'BRG-005',name:'Susu UHT 1 L',category:'Minuman',price:18000,stock:'5 kotak',symbol:'S',color:'#E2F5F1'},
  {code:'BRG-006',name:'Minyak Goreng 1 L',category:'Sembako',price:18500,stock:'36 botol',symbol:'M',color:'#FFF0E3'}
];
async function refreshInventoryFromApi() {
  if (!window.HIFIVE_API?.enabled) return;
  const response = await fetch(`${window.HIFIVE_API.baseUrl}?action=products`, {credentials:'same-origin'});
  const result = await response.json();
  if (!response.ok || !result.success || !Array.isArray(result.data)) throw new Error(result.message || 'Gagal memuat produk.');
  PRODUCTS.splice(0, PRODUCTS.length, ...result.data.map(item => ({...item, stock:`${item.stock} ${item.unitName || item.unit}`, color:'#FBE8EF'})));
}
window.refreshInventoryFromApi = refreshInventoryFromApi;
function rupiah(value) { return `Rp${Number(value || 0).toLocaleString('id-ID')}`; }
function cartTotal() { return cart.reduce((sum,item)=>sum+item.price*item.qty,0); }
function renderCart() {
  const mount = $('cartItems');
  if (!mount) return;
  $('cartCount').textContent = `${cart.reduce((sum,item)=>sum+item.qty,0)} Item`;
  if (!cart.length) mount.innerHTML = '<div class="empty-cart">Keranjang masih kosong.<br>Pilih produk untuk memulai transaksi.</div>';
  else mount.innerHTML = cart.map(item=>`<div class="cart-item"><span class="ic" style="background:#FBE8EF;color:var(--pinkd);width:34px;height:34px">${escapeHTML(item.symbol)}</span><div class="item-name"><b>${escapeHTML(item.name)}</b><small>${item.qty} × ${rupiah(item.price)}</small></div><div class="qty-control"><button type="button" data-qty="-1" data-code="${item.code}" aria-label="Kurangi">−</button><b>${item.qty}</b><button type="button" data-qty="1" data-code="${item.code}" aria-label="Tambah">+</button></div><strong>${rupiah(item.price*item.qty)}</strong></div>`).join('');
  $('cartSubtotal').textContent = rupiah(cartTotal());
  $('cartTotal').textContent = rupiah(cartTotal());
  updateChange();
}
function cashierPage() {
  cart = [];
  return `${pageHeader('Modul Kasir','kasir','PENJUALAN','Layani pembelian pelanggan, hitung pembayaran, dan simpan transaksi penjualan.')}
    <div class="module-layout">
      <section class="card pn"><div class="hd"><h4>${navIcon('Barang')}Daftar Produk</h4><span class="s">${PRODUCTS.length} produk tersedia</span></div>
        <div class="sr" style="max-width:none;width:100%;margin:14px 0"><span data-i="search"></span><input id="productSearch" placeholder="Cari nama atau kode barang..."></div>
        <div class="chips" style="margin:10px 0 16px"><span class="product-filter active" data-category="Semua">Semua</span><span class="product-filter" data-category="Makanan">Makanan</span><span class="product-filter" data-category="Minuman">Minuman</span><span class="product-filter" data-category="Sembako">Sembako</span><span class="product-filter" data-category="Bakery">Bakery</span></div>
        <div class="product-grid" id="productGrid">${PRODUCTS.map(product=>`<article class="product-card" data-category="${product.category}" data-name="${product.name.toLowerCase()}"><div class="product-art" style="background:${product.color}">${product.symbol}</div><b>${product.name}</b><strong>${rupiah(product.price)}</strong><small>Stok tersedia: ${getPosStock(product)} ${product.stock.replace(/[0-9. ]/g,'')}</small><button class="btn" type="button" data-add-product="${product.code}">+ Tambah</button></article>`).join('')}</div>
      </section>
      <section class="card pn cart-panel"><div class="hd"><h4>${icon('cash')}Keranjang</h4><span class="bd" id="cartCount">0 Item</span></div>
        <div class="cart-items" id="cartItems"><div class="empty-cart">Keranjang masih kosong.<br>Pilih produk untuk memulai transaksi.</div></div>
        <div class="summary-line"><span>Subtotal</span><b id="cartSubtotal">Rp0</b></div><div class="summary-line"><span>Diskon</span><b>Rp0</b></div><div class="summary-line total"><span>Total Belanja</span><b id="cartTotal">Rp0</b></div>
        <label for="customerName">Nama Pelanggan (opsional)</label><input class="in" id="customerName" placeholder="Pelanggan umum"><label for="paymentAmount">Uang Pembayaran</label><input class="in" id="paymentAmount" type="number" min="0" placeholder="Masukkan nominal pembayaran">
        <div class="summary-line" style="background:#FFF7FA;padding:13px;border-radius:10px"><span>Kembalian</span><b id="changeAmount">Rp0</b></div>
        <button class="btn w" id="processPayment" type="button" style="margin-top:12px">Proses Pembayaran</button><button class="btn secondary w" id="clearCart" type="button" style="margin-top:9px">Kosongkan Keranjang</button><small class="field-hint">Transaksi akan disimpan ke database MySQL dan stok diperbarui otomatis.</small>
      </section>
    </div>`;
}
function updateChange() {
  const input = $('paymentAmount');
  const result = $('changeAmount');
  if (!input || !result) return;
  const paid = Number(input.value || 0);
  result.textContent = rupiah(Math.max(0,paid-cartTotal()));
}
function readSavedTheme() {
  const key = `hifive_theme_${String(currentUser?.username || 'guest').toLowerCase()}`;
  return localStorage.getItem(key) || 'light';
}
function applyTheme(theme, persist = false) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = normalized;
  if (persist) {
    const key = `hifive_theme_${String(currentUser?.username || 'guest').toLowerCase()}`;
    localStorage.setItem(key, normalized);
  }
  const switchControl = $('themeSwitch');
  if (switchControl) switchControl.checked = normalized === 'dark';
  const label = $('themeModeLabel');
  if (label) label.textContent = normalized === 'dark' ? 'Dark mode aktif' : 'Light mode aktif';
}
function renderPage(title,key) {
  if (key === 'dashboard') return dashboard();
  if (key === 'persediaan') return inventoryPage();
  if (key === 'kasir') return cashierPage();
  if (key === 'pengaturan') {
    const dark = readSavedTheme() === 'dark';
    return `${pageHeader(title,key,'PREFERENSI','Atur preferensi tampilan akun HiFive Inventory.')}<section class="card pn preferences-card"><h4>Preferensi Akun</h4><p class="s">Pengaturan ini berlaku untuk akun yang sedang digunakan.</p><div class="li"><div><b>${escapeHTML(currentUser.username)}</b><span>${escapeHTML(roleName(currentUser.role))}</span></div></div><div class="preference-control"><div class="preference-copy"><b>Mode tampilan</b><span id="themeModeLabel">${dark ? 'Dark mode aktif' : 'Light mode aktif'}</span><small>Ubah tampilan aplikasi menjadi terang atau gelap.</small></div><label class="switch-control" for="themeSwitch"><input type="checkbox" id="themeSwitch" ${dark ? 'checked' : ''}><span class="switch-track" aria-hidden="true"></span></label></div></section>`;
  }
  return genericPage(title,key);
}

function renderRoute() {
  const sessionUser = currentUser || restoreUser();
  if (!sessionUser) {
    currentUser = null;
    $('login').classList.remove('hide');
    $('app').classList.add('hide');
    return;
  }
  currentUser = sessionUser;
  renderNavigationForRole(currentUser.role);
  applyTheme(readSavedTheme());
  updateProfileUI();
  const requested = slug(location.hash.replace(/^#/,'') || 'dashboard');
  const allowed = MENU_TITLES.has(requested);
  const key = allowed ? requested : 'dashboard';
  if (!allowed && requested !== 'dashboard') {
    history.replaceState(null, '', `${location.pathname}${location.search}#dashboard`);
    showToast('Menu tersebut tidak tersedia untuk role akun ini.');
  }
  currentPageKey = key;
  $('login').classList.add('hide');
  $('app').classList.remove('hide');
  $('nav').querySelectorAll('.nv').forEach(link => link.classList.toggle('on',link.getAttribute('href') === `#${key}`));
  $('nav').querySelectorAll('.g').forEach(section => {
    const containsActive = Boolean(section.querySelector(`.nv[href="#${key}"]`));
    if (containsActive) {
      section.classList.add('open');
      section.querySelector('.gh').setAttribute('aria-expanded','true');
    }
  });
  const title = MENU_TITLES.get(key) || 'Dashboard';
  $('view').innerHTML = renderPage(title,key);
  fillIcons($('view'));
  $('view').scrollTop = 0;
  $('side').classList.remove('show');
  if (key === 'kasir') bindCashier();
  if (key === 'dashboard') void loadDashboardSummary();
  bindPageTools();
  if (key === 'persediaan') bindInventoryPage();
}
function bindPageTools() {
  const themeSwitch = $('themeSwitch');
  if (themeSwitch) themeSwitch.addEventListener('change', () => applyTheme(themeSwitch.checked ? 'dark' : 'light', true));
  if (window.HiFiveCRUD && window.HiFiveCRUD.isMasterPage(currentPageKey)) { window.HiFiveCRUD.bind(); return; }
  const search = $('pageSearch');
  if (search) search.addEventListener('input', () => filterCurrentTable(search.value));
  const status = $('statusFilter');
  if (status) status.addEventListener('change', () => filterCurrentTable(search?.value || '',status.value));
  const add = $('view').querySelector('[data-action="add"]');
  if (add) add.addEventListener('click',openAddModal);
  const exportButton = $('view').querySelector('[data-action="export"]');
  if (exportButton) exportButton.addEventListener('click',exportCurrentTable);
}
function filterCurrentTable(query = '',status = '') {
  const rows = $('view').querySelectorAll('.data-table tbody tr');
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    const visible = text.includes(query.toLowerCase()) && (!status || text.includes(status.toLowerCase()));
    row.style.display = visible ? '' : 'none';
  });
}
function readSales() {
  try { return JSON.parse(localStorage.getItem('hifive_sales_v1') || '[]'); }
  catch (_) { return []; }
}
function writeSales(sales) { localStorage.setItem('hifive_sales_v1', JSON.stringify(sales)); }
function readPosStock() {
  try { return JSON.parse(localStorage.getItem('hifive_pos_stock_v1') || '{}'); }
  catch (_) { return {}; }
}
function getPosStock(product) {
  if (window.HIFIVE_API?.enabled) return Number.parseFloat(product?.stock) || 0;
  const stored = readPosStock();
  return Number.isFinite(Number(stored[product.code])) ? Number(stored[product.code]) : Number.parseFloat(product.stock) || 0;
}
function bindCashier() {
  $('productGrid')?.addEventListener('click',(event) => {
    const button = event.target.closest('[data-add-product]');
    if (!button) return;
    const product = PRODUCTS.find(item=>item.code === button.dataset.addProduct);
    if (!product) return;
    const existing = cart.find(item=>item.code === product.code);
    const stock = getPosStock(product);
    if ((existing?.qty || 0) >= stock) return showToast(`Stok ${product.name} tidak mencukupi.`);
    if (existing) existing.qty += 1;
    else cart.push({...product,qty:1});
    renderCart();
  });
  $('cartItems')?.addEventListener('click',(event) => {
    const button = event.target.closest('[data-qty]');
    if (!button) return;
    const item = cart.find(product=>product.code === button.dataset.code);
    if (!item) return;
    const product = PRODUCTS.find(p=>p.code===item.code);
    const next = item.qty + Number(button.dataset.qty);
    if (next > getPosStock(product)) return showToast(`Stok ${item.name} tidak mencukupi.`);
    item.qty = next;
    if (item.qty <= 0) cart = cart.filter(product=>product.code !== item.code);
    renderCart();
  });
  $('paymentAmount')?.addEventListener('input',updateChange);
  $('clearCart')?.addEventListener('click',() => {cart=[];renderCart();$('paymentAmount').value='';$('customerName').value='';showToast('Keranjang dikosongkan.');});
  $('processPayment')?.addEventListener('click', async () => {
    if (!cart.length) return showToast('Tambahkan produk ke keranjang terlebih dahulu.');
    const paid = Number($('paymentAmount').value || 0);
    const total = cartTotal();
    if (paid < total) return showToast('Nominal pembayaran masih kurang.');
    if (window.HIFIVE_API?.enabled) {
      const paymentButton = $('processPayment');
      paymentButton.disabled = true;
      paymentButton.textContent = 'Menyimpan transaksi...';
      try {
        const response = await fetch(`${window.HIFIVE_API.baseUrl}?action=checkout`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            cashier: currentUser?.username || 'kasir',
            customer: $('customerName').value.trim() || 'Pelanggan Umum',
            paid,
            items: cart.map(item => ({code: item.code, qty: item.qty}))
          })
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Transaksi gagal disimpan.');
        const sale = result.data;
        await refreshInventoryFromApi();
        const stockState = readPosStock();
        sale.items.forEach(item => { stockState[item.code] = Number(item.stock_after); });
        localStorage.setItem('hifive_pos_stock_v1', JSON.stringify(stockState));
        const receipt = [`HIFIVE MINIMARKET`,`No: ${sale.transactionNo}`,`Tanggal: ${new Date(sale.date).toLocaleString('id-ID')}`,`Kasir: ${sale.cashier}`,`Pelanggan: ${sale.customer}`,`--------------------------------`,...sale.items.map(i=>`${i.name} x${i.qty}  ${rupiah(i.subtotal)}`),`--------------------------------`,`Total: ${rupiah(sale.subtotal)}`,`Bayar: ${rupiah(sale.paid)}`,`Kembali: ${rupiah(sale.change)}`,`Terima kasih telah berbelanja!`].join('\n');
        localStorage.setItem('hifive_last_receipt_v1', receipt);
        cart = [];
        renderCart();
        $('paymentAmount').value = '';
        $('customerName').value = '';
        showToast(`Transaksi ${sale.transactionNo} tersimpan di database. Struk siap dicetak.`);
        setTimeout(() => { if (confirm('Transaksi berhasil. Cetak struk sekarang?')) { const w=window.open('','_blank','width=420,height=650'); if(w){w.document.write(`<pre style="font:14px monospace;white-space:pre-wrap">${escapeHTML(receipt)}</pre>`);w.document.close();w.focus();w.print();} } },100);
      } catch (error) {
        showToast(error.message || 'Tidak dapat terhubung ke database.');
      } finally {
        paymentButton.disabled = false;
        paymentButton.innerHTML = 'Proses Pembayaran';
        fillIcons(paymentButton);
      }
      return;
    }
    const stockState = readPosStock();
    for (const item of cart) {
      const product = PRODUCTS.find(p=>p.code===item.code);
      if (item.qty > getPosStock(product)) return showToast(`Stok ${item.name} berubah atau tidak mencukupi.`);
    }
    const transactionNo = `POS-${new Date().toISOString().replace(/[-:TZ.]/g,'').slice(0,14)}`;
    const sale = { transactionNo, date:new Date().toISOString(), customer:$('customerName').value.trim() || 'Pelanggan Umum', cashier:currentUser?.username || 'kasir', subtotal:total, paid, change:paid-total, items:cart.map(item=>({...item,subtotal:item.qty*item.price})) };
    cart.forEach(item => { const product=PRODUCTS.find(p=>p.code===item.code); stockState[item.code]=getPosStock(product)-item.qty; });
    localStorage.setItem('hifive_pos_stock_v1',JSON.stringify(stockState));
    const sales=readSales(); sales.unshift(sale); writeSales(sales);
    const receipt = [`HIFIVE MINIMARKET`,`No: ${sale.transactionNo}`,`Tanggal: ${new Date(sale.date).toLocaleString('id-ID')}`,`Kasir: ${sale.cashier}`,`Pelanggan: ${sale.customer}`,`--------------------------------`,...sale.items.map(i=>`${i.name} x${i.qty}  ${rupiah(i.subtotal)}`),`--------------------------------`,`Total: ${rupiah(sale.subtotal)}`,`Bayar: ${rupiah(sale.paid)}`,`Kembali: ${rupiah(sale.change)}`,`Terima kasih telah berbelanja!`].join('\n');
    localStorage.setItem('hifive_last_receipt_v1',receipt);
    cart=[];renderCart();$('paymentAmount').value='';$('customerName').value='';
    showToast(`Transaksi ${transactionNo} berhasil disimpan. Struk siap dicetak.`);
    setTimeout(() => { if (confirm('Transaksi berhasil. Cetak struk sekarang?')) { const w=window.open('','_blank','width=420,height=650'); if(w){w.document.write(`<pre style="font:14px monospace;white-space:pre-wrap">${escapeHTML(receipt)}</pre>`);w.document.close();w.focus();w.print();} } },100);
  });
  $('productSearch')?.addEventListener('input',(event) => {
    const query = event.target.value.toLowerCase();
    $('productGrid').querySelectorAll('.product-card').forEach(card => {card.style.display = card.dataset.name.includes(query) ? '' : 'none';});
  });
  $('view').querySelectorAll('.product-filter').forEach(filter => filter.addEventListener('click',() => {
    $('view').querySelectorAll('.product-filter').forEach(item=>item.classList.remove('active'));
    filter.classList.add('active');
    const category = filter.dataset.category;
    $('productGrid').querySelectorAll('.product-card').forEach(card=>{card.style.display = category === 'Semua' || card.dataset.category === category ? '' : 'none';});
  }));
}

function openAddModal() {
  if (window.HiFiveCRUD && window.HiFiveCRUD.isMasterPage(currentPageKey)) { window.HiFiveCRUD.openForm('create'); return; }
  const title = MENU_TITLES.get(currentPageKey) || 'Data';
  const data = getPageData(currentPageKey,title);
  const fields = data.c.filter(header => !['STATUS','AKSI'].includes(header)).slice(0,4);
  $('modalTitle').textContent = data.add || `Tambah ${title}`;
  $('modalDescription').textContent = `Masukkan informasi ${title.toLowerCase()} yang ingin ditambahkan.`;
  $('modalFields').innerHTML = fields.map((field,index)=>`<label for="recordField${index}">${escapeHTML(field.replaceAll('_',' '))}</label><input class="in" id="recordField${index}" name="field${index}" placeholder="Masukkan ${escapeHTML(field.toLowerCase())}" ${index===0?'required':''}>`).join('');
  $('modalBackdrop').classList.add('open');
  $('recordForm').dataset.fieldCount = String(fields.length);
  $('recordField0')?.focus();
}
function closeModal() { $('modalBackdrop').classList.remove('open'); $('recordForm').reset(); $('modalBackdrop').querySelector('.modal-box')?.classList.remove('crud-modal'); $('modalFields').classList.remove('crud-fields'); $('recordForm').dataset.crudModule=''; $('recordForm').dataset.crudMode=''; $('recordForm').dataset.crudId=''; }
$('cancelModal').addEventListener('click',closeModal);
$('modalBackdrop').addEventListener('click',(event)=>{if(event.target === $('modalBackdrop'))closeModal();});
$('recordForm').addEventListener('submit',(event)=>{
  event.preventDefault();
  if (window.HiFiveCRUD && window.HiFiveCRUD.handleSubmit(event)) return;
  const title = MENU_TITLES.get(currentPageKey) || 'Data';
  const data = getPageData(currentPageKey,title);
  const count = Number($('recordForm').dataset.fieldCount || 0);
  const values = Array.from({length:count},(_,index)=>$(`recordField${index}`)?.value.trim() || '-');
  if (!values[0] || values[0] === '-') return showToast('Lengkapi data utama terlebih dahulu.');
  while (values.length < data.c.length) values.push(values.length === data.c.length-1 ? 'Aktif' : '-');
  data.r.unshift(values);
  data.n = String(Math.max(Number(data.n) || data.r.length,data.r.length));
  closeModal();
  renderRoute();
  showToast('Data demo berhasil ditambahkan.');
});
function exportCurrentTable() {
  const table = $('view').querySelector('.data-table');
  if (!table) return;
  const rows = [...table.querySelectorAll('tr')].map(row=>[...row.children].map(cell=>`"${cell.textContent.trim().replace(/"/g,'""')}"`).join(','));
  const blob = new Blob([rows.join('\n')],{type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');link.href=url;link.download=`hifive-${currentPageKey}.csv`;link.click();URL.revokeObjectURL(url);
  showToast('Data berhasil diekspor ke CSV.');
}

function toggleSideMenu() {
  const side = $('side');
  if (window.matchMedia('(max-width: 1000px)').matches) side.classList.toggle('show');
  else side.classList.toggle('collapsed');
}
$('sideToggle').addEventListener('click',toggleSideMenu);
$('mobileMenuToggle').addEventListener('click',()=> $('side').classList.toggle('show'));
function toggleSideProfile() {
  const dock = $('sideProfileDock');
  const open = dock.classList.toggle('open');
  $('sideProfileToggle').setAttribute('aria-expanded',String(open));
  $('sideProfileChevron').setAttribute('aria-expanded',String(open));
}
$('sideProfileToggle').addEventListener('click',toggleSideProfile);
$('sideProfileChevron').addEventListener('click',toggleSideProfile);
$('profileTopButton').addEventListener('click',()=>{
  const root = $('profileTop');
  const open = root.classList.toggle('open');
  $('profileTopButton').setAttribute('aria-expanded',String(open));
  if (open) toggleNotifications(false);
});
function showProfileInfo() {
  if (!currentUser) return;
  showToast(`Username: ${currentUser.username} · Role: ${roleName(currentUser.role)}`);
  $('profileTop').classList.remove('open');
  $('sideProfileDock').classList.remove('open');
}
$('sideProfileInfo').addEventListener('click',showProfileInfo);
$('topProfileInfo').addEventListener('click',showProfileInfo);
function logout() {
  if (window.HIFIVE_API?.enabled) fetch(`${window.HIFIVE_API.baseUrl}?action=logout`, {method:'POST',credentials:'same-origin'}).catch(() => {});
  clearSession();
  currentUser = null;
  renderNavigationForRole(null);
  cart = [];
  location.hash = '';
  $('app').classList.add('hide');
  $('login').classList.remove('hide');
  $('loginForm').reset();
  showLoginPanel('login');
  $('profileTop').classList.remove('open');
  $('sideProfileDock').classList.remove('open');
  $('notificationWrap').classList.remove('open');
  $('notificationButton').setAttribute('aria-expanded', 'false');
  $('notificationPanel').hidden = true;
  $('side').classList.remove('collapsed', 'show');
  showToast('Anda telah keluar dari akun.');
}
$('logoutSide').addEventListener('click',logout);
$('logoutTop').addEventListener('click',logout);

// Top-bar notification popover: clickable, keyboard accessible, and with working destinations.
let notificationsRead = false;
function notificationReadKey() { return `hifive_notifications_read_${String(currentUser?.username || 'guest').toLowerCase()}`; }
function loadNotificationReadState() {
  notificationsRead = sessionStorage.getItem(notificationReadKey()) === 'true';
  syncNotificationReadState();
}
function syncNotificationReadState() {
  const count = $('notificationCount');
  count.textContent = notificationsRead ? '0' : '3';
  count.classList.toggle('hide', notificationsRead);
  $('notificationPanel').querySelectorAll('.notification-unread').forEach(dot => dot.classList.toggle('hide', notificationsRead));
  $('notificationPanel').querySelectorAll('.notification-item').forEach(item => item.classList.toggle('read', notificationsRead));
}
function toggleNotifications(force) {
  const open = typeof force === 'boolean' ? force : $('notificationPanel').hidden;
  $('notificationPanel').hidden = !open;
  $('notificationWrap').classList.toggle('open', open);
  $('notificationButton').setAttribute('aria-expanded', String(open));
  if (open) {
    $('profileTop').classList.remove('open');
    $('profileTopButton').setAttribute('aria-expanded', 'false');
  }
}
$('notificationButton').addEventListener('click', () => toggleNotifications());
$('markNotificationsRead').addEventListener('click', () => {
  notificationsRead = true;
  sessionStorage.setItem(notificationReadKey(), 'true');
  syncNotificationReadState();
  showToast('Semua notifikasi ditandai sudah dibaca.');
});
$('notificationPanel').addEventListener('click', (event) => {
  const item = event.target.closest('[data-notification-target]');
  if (!item) return;
  const target = item.dataset.notificationTarget;
  toggleNotifications(false);
  location.hash = target;
  if (location.hash === `#${target}`) renderRoute();
});
$('viewAllNotifications').addEventListener('click', () => {
  notificationsRead = true;
  sessionStorage.setItem(notificationReadKey(), 'true');
  syncNotificationReadState();
  toggleNotifications(false);
  location.hash = 'riwayat-stok';
  if (location.hash === '#riwayat-stok') renderRoute();
});
syncNotificationReadState();

document.addEventListener('click',(event)=>{
  if (!$('profileTop').contains(event.target)) $('profileTop').classList.remove('open');
  if (!$('sideProfileDock').contains(event.target)) $('sideProfileDock').classList.remove('open');
  if (!$('notificationWrap').contains(event.target)) toggleNotifications(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    toggleNotifications(false);
    $('profileTop').classList.remove('open');
    $('sideProfileDock').classList.remove('open');
  }
});
$('globalSearch').addEventListener('keydown',(event)=>{
  if (event.key !== 'Enter') return;
  const query = event.target.value.trim();
  if (!query) return;
  const target = MENU_TITLES.has('barang') ? 'barang' : 'dashboard';
  location.hash = target;
  setTimeout(()=>{const input=$('pageSearch');if(input){input.value=query;filterCurrentTable(query);}},80);
});
window.addEventListener('hashchange',renderRoute);
window.addEventListener('resize',()=>{if(!window.matchMedia('(max-width: 1000px)').matches)$('side').classList.remove('show');});

function setTodayDate() {
  const now = new Date();
  $('todayDate').textContent = new Intl.DateTimeFormat('id-ID',{day:'2-digit',month:'long',year:'numeric'}).format(now);
}
async function init() {
  await ensureDemoUsers();
  if (window.HiFiveCRUD) window.HiFiveCRUD.init();
  setTodayDate();
  fillIcons(document);
  currentUser = restoreUser();
  if (currentUser) {
    renderNavigationForRole(currentUser.role);
    applyTheme(readSavedTheme());
    if (window.HIFIVE_API?.enabled) { try { await window.HiFiveCRUD?.syncFromApi(); await refreshInventoryFromApi(); } catch(error) { console.warn('Sinkronisasi data gagal:',error); } }
    $('login').classList.add('hide');
    $('app').classList.remove('hide');
    if (!location.hash) location.hash = 'dashboard';
    updateProfileUI();
    applyRoleMenuDefaults();
    loadNotificationReadState();
  } else {
    showLoginPanel('login');
    $('login').classList.remove('hide');
    $('app').classList.add('hide');
  }
  renderRoute();
}
init();
