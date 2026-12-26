# SiCatat UMKM

SiCatat UMKM adalah aplikasi pencatatan keuangan digital sederhana untuk membantu pelaku UMKM kuliner mencatat pemasukan dan pengeluaran, melihat riwayat transaksi, serta memantau perkiraan keuntungan.

## Teknologi

- HTML untuk struktur halaman.
- CSS untuk tampilan responsif.
- JavaScript untuk validasi, pengelolaan transaksi, dan perhitungan.
- LocalStorage browser untuk menyimpan data pada perangkat yang digunakan.

## Menjalankan aplikasi

1. Buka folder `sicatat umkn` di VS Code.
2. Buka `index.html` langsung di browser, atau gunakan ekstensi Live Server di VS Code lalu pilih **Open with Live Server**.
3. Data contoh ditambahkan otomatis pada kunjungan pertama. Setelah itu, data disimpan di browser dan tetap ada ketika halaman dimuat ulang.

> Data disimpan secara lokal pada browser/perangkat ini, bukan dikirim ke server. Menghapus data situs/browser dapat menghapus catatan transaksi.

## Menu dan penggunaan

- **Dashboard** — melihat total pemasukan, total pengeluaran, perkiraan keuntungan, dan lima transaksi terbaru.
- **Tambah Pemasukan** — isi tanggal, nominal positif, dan keterangan, lalu pilih **Simpan Pemasukan**.
- **Tambah Pengeluaran** — isi tanggal, nominal positif, dan keterangan, lalu pilih **Simpan Pengeluaran**.
- **Riwayat Transaksi** — mencari transaksi berdasarkan keterangan dan menyaring berdasarkan jenis. Transaksi diurutkan dari tanggal terbaru.
- **Rekap Keuangan** — melihat total pemasukan, pengeluaran, dan perkiraan keuntungan untuk semua periode, hari ini, bulan ini, atau tahun ini.

Pada **Riwayat Transaksi**, pilih tombol pensil untuk mengubah jenis, tanggal, nominal, atau keterangan, lalu simpan perubahan. Pilih tombol **×** untuk menghapus transaksi dan konfirmasikan tindakan tersebut. Dashboard dan rekap akan diperbarui otomatis.

Perkiraan keuntungan dihitung dengan rumus **total pemasukan dikurangi total pengeluaran**. Hasilnya hanya perkiraan berdasarkan transaksi yang dicatat, bukan laporan laba akuntansi lengkap.
