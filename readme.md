<h1>Sistem Informasi Geografis Pemetaan Ruang Terbuka Hijau di Kota Bandung </h1>

<h2>🌐 Live Demo: https://www.bandung-rth.my.id/ </h2>

<h2>📋 Deskripsi Proyek </h2>

Sistem Informasi Geografis (SIG) untuk visualisasi ruang terbuka hijau pada 30 kecamatan di Kota Bandung. Aplikasi ini menggunakan teknologi web modern dan mengintegrasikan data clustering dari KNIME untuk menampilkan distribusi RTH dalam bentuk peta choropleth interaktif.
Website ini telah berhasil di-hosting dan dapat diakses secara online melalui domain bandung-rth.my.id dengan implementasi HTTPS untuk keamanan komunikasi data.

<h2>🎯 Tujuan </h2>

<p>Memvisualisasikan sebaran ruang terbuka hijau di 30 kecamatan Kota Bandung
Menyediakan analisis clustering RTH berdasarkan kepadatan
Memberikan akses mudah kepada masyarakat untuk melihat data RTH
Mendukung pengambilan keputusan terkait pengelolaan RTH </p>

<h2>🚀 Fitur Utama </h2>

<ol> Landing Page: Informasi umum tentang aplikasi dan statistik RTH </ol>
<ol> Peta Interaktif: Visualisasi choropleth dengan 3 cluster RTH (Hijau=Tinggi, Kuning=Sedang, Merah=Rendah)</ol>
<ol> Detail Kecamatan: Pop-up informasi lengkap RTH per kecamatan dengan data taman dan pemakaman</ol>
<ol> Tabel Data: Data RTH dalam format tabel dengan fitur pencarian, filter, dan sorting</ol>
<ol> Export Data: Download data dalam format Excel untuk analisis lanjutan</ol>
<ol> Dashboard Admin: Interface manajemen dengan quick actions dan statistik</ol>
<ol> CRUD Operations: Tambah, edit, hapus data RTH dengan validasi</ol>
<ol> Import Data KNIME: Upload file Excel hasil analisis clustering dari KNIME</ol>
<ol> Authentication: Sistem login dengan JWT token dan session management</ol>
<ol> Data Management: Sinkronisasi otomatis data dari KNIME ke visualisasi web</ol>

<h2>🛠️ Teknologi yang Digunakan </h2>

Frontend:
<li>React.js - Library untuk UI </li>
<li>Vite - Build tool dan development server </li>
<li>Tailwind CSS - Framework CSS untuk styling </li>
<li>Leaflet - Library untuk peta interaktif </li>
<li>Axios - HTTP client </li>
<br>

Backend:
<li>Node.js - Runtime JavaScript </li>
<li>Express.js - Web framework </li>
<li>MongoDB - Database NoSQL </li>
<li>Mongoose - ODM untuk MongoDB </li>

<h2>🌐 Deployment </h2>
Website Live: https://www.bandung-rth.my.id/ <br>
Developer: Akmal Azzary Megaputra <br>
Institution: Universitas Padjadjaran
<br>

<h2>👤 Menambahkan Akun Admin</h2>

<h3>1) Buat super admin cepat lewat skrip</h3>

<ol>
<li>Pastikan variabel <code>MONGO_URI</code> sudah diset (mis. ke connection string Atlas).</li>
<li>Jalankan: <code>MONGO_URI="&lt;mongo-connection&gt;" npm run create-admin -- --username=admin --password=Rahasia123 --email=admin@example.com --role=super_admin</code></li>
<li>Skrip akan membuat atau memperbarui akun sesuai kredensial yang kamu berikan.</li>
</ol>

<h3>2) Tambah admin baru via Postman</h3>

<ol>
<li><strong>Login</strong> ke endpoint <code>POST /api/auth/login</code> dengan body JSON: <code>{ "username": "&lt;super-admin&gt;", "password": "&lt;password&gt;" }</code>.</li>
<li>Salin token JWT dari respons.</li>
<li><strong>Buat admin</strong> ke endpoint <code>POST /api/auth/create-admin</code> dengan Header <code>Authorization: Bearer &lt;token&gt;</code> dan body JSON:<br><code>{ "username": "operator1", "password": "Rahasia123", "email": "operator1@example.com", "role": "admin" }</code></li>
<li>Respons <code>201</code> akan mengembalikan data akun baru yang siap dipakai untuk login.</li>
</ol>
