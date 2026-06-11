const db = require("../config/db");

exports.getDashboard = async (req, res) => {
    try {
        const [[buku]] = await db.query(`SELECT COUNT(*) total FROM tb_buku`);
        const [[siswa]] = await db.query(`SELECT COUNT(*) total FROM tb_siswa`);
        
        const [[dipinjam]] = await db.query(`
            SELECT IFNULL(SUM(jumlah_buku_dipinjam), 0) total 
            FROM tb_buku
        `);
        
        const [[tersedia]] = await db.query(`
            SELECT IFNULL(SUM(jumlah_buku_tersedia), 0) total 
            FROM tb_buku
        `);

        const [grafikPeminjaman] = await db.query(`
            SELECT 
                MONTH(tanggal_pinjam) bulan, 
                COUNT(*) total 
            FROM tb_transaksi 
            GROUP BY MONTH(tanggal_pinjam) 
            ORDER BY bulan
        `);

        const [grafikKategori] = await db.query(`
            SELECT 
                k.nama_kategori, 
                COUNT(b.id_buku) total 
            FROM tb_kategori k 
            LEFT JOIN tb_buku b ON b.id_kategori = k.id_kategori 
            GROUP BY k.id_kategori
        `);

        const [topBuku] = await db.query(`
            SELECT 
                b.judul, 
                SUM(dt.jumlah) total_pinjam 
            FROM tb_detail_transaksi dt 
            JOIN tb_buku b ON b.id_buku = dt.id_buku 
            GROUP BY b.id_buku 
            ORDER BY total_pinjam DESC 
            LIMIT 5
        `);

        const [transaksiTerakhir] = await db.query(`
            SELECT 
                t.id_transaksi, 
                s.nama, 
                t.tanggal_pinjam, 
                t.tgl_kembali, 
                t.status 
            FROM tb_transaksi t 
            JOIN tb_siswa s ON s.id_siswa = t.id_siswa 
            ORDER BY t.id_transaksi DESC 
            LIMIT 5
        `);

        const [siswaAktif] = await db.query(`
            SELECT 
                s.nama, 
                COUNT(t.id_transaksi) total 
            FROM tb_siswa s 
            LEFT JOIN tb_transaksi t ON t.id_siswa = s.id_siswa
            GROUP BY s.id_siswa 
            ORDER BY total DESC 
            LIMIT 5
        `);

        const [dendaBelumBayar] = await db.query(`
            SELECT 
                d.id_denda, 
                s.nama, 
                d.jumlah_denda 
            FROM tb_denda d 
            JOIN tb_transaksi t ON d.id_transaksi = t.id_transaksi 
            JOIN tb_siswa s ON s.id_siswa = t.id_siswa 
            WHERE d.status_bayar = 'B' 
            ORDER BY d.jumlah_denda DESC 
            LIMIT 5
        `);

        res.json({
            statistik: {
                totalBuku: buku.total,
                totalSiswa: siswa.total,
                bukuDipinjam: dipinjam.total,
                bukuTersedia: tersedia.total,
            },
            grafikPeminjaman,
            grafikKategori,
            topBuku,
            transaksiTerakhir,
            siswaAktif,
            dendaBelumBayar
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message,
        });
    }
};
