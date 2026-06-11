const db = require("../config/db");

// GET ALL TRANSAKSI (PEMINJAMAN)
exports.getAllTransaksi = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT t.*, s.nama as nama_siswa, s.nis
            FROM tb_transaksi t
            LEFT JOIN tb_siswa s ON t.id_siswa = s.id_siswa
            WHERE t.status = 'pinjam'
            ORDER BY t.id_transaksi DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET ALL PENGEMBALIAN
exports.getAllPengembalian = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT t.*, s.nama as nama_siswa, s.nis
            FROM tb_transaksi t
            LEFT JOIN tb_siswa s ON t.id_siswa = s.id_siswa
            WHERE t.status = 'kembali'
            ORDER BY t.id_transaksi DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET TRANSAKSI BY ID WITH DETAILS
exports.getTransaksiById = async (req, res) => {
    try {
        const [transaksi] = await db.query(`
            SELECT t.*, s.nama as nama_siswa, s.nis
            FROM tb_transaksi t
            LEFT JOIN tb_siswa s ON t.id_siswa = s.id_siswa
            WHERE t.id_transaksi = ?
        `, [req.params.id]);

        if (transaksi.length === 0) return res.status(404).json({ message: "Transaksi tidak ditemukan" });

        const [details] = await db.query(`
            SELECT dt.*, b.judul, b.isbn
            FROM tb_detail_transaksi dt
            LEFT JOIN tb_buku b ON dt.id_buku = b.id_buku
            WHERE dt.id_transaksi = ?
        `, [req.params.id]);

        res.json({ ...transaksi[0], details });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// SCAN QR CODE BUKU - GET BUKU INFO
exports.scanBuku = async (req, res) => {
    const { qr_code } = req.body;
    try {
        const [rows] = await db.query(`
            SELECT id_buku, isbn, judul, pengarang, jumlah_buku_tersedia, jumlah_buku_dipinjam
            FROM tb_buku
            WHERE qr = ? OR isbn = ? OR id_buku = ?
        `, [qr_code, qr_code, qr_code]);

        if (rows.length === 0) return res.status(404).json({ message: "Buku tidak ditemukan" });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CHECK SISWA BISA PINJAM
exports.checkSiswaCanBorrow = async (req, res) => {
    const { id_siswa } = req.params;
    try {
        // Cek siswa terdaftar
        const [siswa] = await db.query("SELECT id_siswa FROM tb_siswa WHERE id_siswa = ?", [id_siswa]);
        if (siswa.length === 0) return res.status(404).json({ message: "Siswa tidak ditemukan" });

        // Hitung buku yang masih dipinjam
        const [borrowed] = await db.query(`
            SELECT COUNT(*) as jumlah_pinjam
            FROM tb_transaksi t
            JOIN tb_detail_transaksi dt ON t.id_transaksi = dt.id_transaksi
            WHERE t.id_siswa = ? AND t.status = 'pinjam'
        `, [id_siswa]);

        const jumlah_pinjam = borrowed[0]?.jumlah_pinjam || 0;
        const sisa_kuota = 3 - jumlah_pinjam;

        // Cek tunggakan (denda yang belum dibayar)
        const [tunggakan] = await db.query(`
            SELECT COUNT(*) as ada_tunggakan
            FROM tb_denda
            WHERE id_transaksi IN (
                SELECT id_transaksi FROM tb_transaksi WHERE id_siswa = ?
            ) AND status_bayar = 'B'
        `, [id_siswa]);

        const ada_tunggakan = tunggakan[0]?.ada_tunggakan > 0 ? true : false;

        res.json({
            bisa_pinjam: sisa_kuota > 0 && !ada_tunggakan,
            jumlah_pinjam,
            sisa_kuota: Math.max(0, sisa_kuota),
            ada_tunggakan
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE PEMINJAMAN
exports.createPeminjaman = async (req, res) => {
    const { id_siswa, detail_transaksi } = req.body; // detail_transaksi = [{id_buku, jumlah}, ...]
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();

        // Cek kuota siswa
        const [borrowed] = await connection.query(`
            SELECT COUNT(*) as jumlah_pinjam
            FROM tb_transaksi t
            JOIN tb_detail_transaksi dt ON t.id_transaksi = dt.id_transaksi
            WHERE t.id_siswa = ? AND t.status = 'pinjam'
        `, [id_siswa]);

        const jumlah_pinjam = borrowed[0]?.jumlah_pinjam || 0;
        if (jumlah_pinjam + detail_transaksi.length > 3) {
            await connection.rollback();
            return res.status(400).json({ message: "Melebihi kuota peminjaman maksimal 3 buku" });
        }

        // Cek tunggakan
        const [tunggakan] = await connection.query(`
            SELECT COUNT(*) as ada_tunggakan
            FROM tb_denda
            WHERE id_transaksi IN (
                SELECT id_transaksi FROM tb_transaksi WHERE id_siswa = ?
            ) AND status_bayar = 'B'
        `, [id_siswa]);

        if (tunggakan[0]?.ada_tunggakan > 0) {
            await connection.rollback();
            return res.status(400).json({ message: "Siswa memiliki tunggakan denda" });
        }

        // Buat transaksi peminjaman
        const tanggal_pinjam = new Date().toISOString().split('T')[0];
        const tgl_kembali = new Date();
        tgl_kembali.setDate(tgl_kembali.getDate() + 14);
        const tgl_kembali_str = tgl_kembali.toISOString().split('T')[0];

        const [result] = await connection.query(`
            INSERT INTO tb_transaksi (id_siswa, tanggal_pinjam, tgl_kembali, status)
            VALUES (?, ?, ?, 'pinjam')
        `, [id_siswa, tanggal_pinjam, tgl_kembali_str]);

        const id_transaksi = result.insertId;

        // Tambah detail transaksi dan update stok buku
        for (let item of detail_transaksi) {
            const { id_buku, jumlah } = item;

            // Cek stok tersedia
            const [buku] = await connection.query("SELECT jumlah_buku_tersedia FROM tb_buku WHERE id_buku = ?", [id_buku]);
            if (buku[0].jumlah_buku_tersedia < jumlah) {
                await connection.rollback();
                return res.status(400).json({ message: `Stok buku ${id_buku} tidak mencukupi` });
            }

            // Insert detail transaksi
            await connection.query(`
                INSERT INTO tb_detail_transaksi (id_transaksi, id_buku, jumlah)
                VALUES (?, ?, ?)
            `, [id_transaksi, id_buku, jumlah]);

            // Update stok buku
            await connection.query(`
                UPDATE tb_buku
                SET jumlah_buku_tersedia = jumlah_buku_tersedia - ?,
                    jumlah_buku_dipinjam = jumlah_buku_dipinjam + ?
                WHERE id_buku = ?
            `, [jumlah, jumlah, id_buku]);
        }

        await connection.commit();
        res.status(201).json({ success: true, id_transaksi, message: "Peminjaman berhasil dibuat" });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};

// CREATE PENGEMBALIAN
exports.createPengembalian = async (req, res) => {
    const { id_transaksi, detail_pengembalian } = req.body; // detail_pengembalian = [{id_buku, jumlah}, ...]
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();

        // Get transaksi info
        const [transaksi] = await connection.query("SELECT id_siswa, tgl_kembali FROM tb_transaksi WHERE id_transaksi = ? AND status = 'pinjam'", [id_transaksi]);
        if (transaksi.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: "Transaksi peminjaman tidak ditemukan" });
        }

        const id_siswa = transaksi[0].id_siswa;
        const tgl_kembali_seharusnya = new Date(transaksi[0].tgl_kembali);

        // Update detail transaksi dan stok buku
        for (let item of detail_pengembalian) {
            const { id_buku, jumlah } = item;

            // Update detail transaksi (mark as returned)
            await connection.query(`
                UPDATE tb_detail_transaksi
                SET status_pengembalian = 'kembali'
                WHERE id_transaksi = ? AND id_buku = ?
            `, [id_transaksi, id_buku]);

            // Update stok buku
            await connection.query(`
                UPDATE tb_buku
                SET jumlah_buku_tersedia = jumlah_buku_tersedia + ?,
                    jumlah_buku_dipinjam = jumlah_buku_dipinjam - ?
                WHERE id_buku = ?
            `, [jumlah, jumlah, id_buku]);
        }

        // Update transaksi status
        const tanggal_kembali = new Date().toISOString().split('T')[0];
        await connection.query(`
            UPDATE tb_transaksi
            SET status = 'kembali', tgl_kembali = ?
            WHERE id_transaksi = ?
        `, [tanggal_kembali, id_transaksi]);

        // Hitung denda jika terlambat
        const tgl_kembali_actual = new Date(tanggal_kembali);
        if (tgl_kembali_actual > tgl_kembali_seharusnya) {
            const hari_terlambat = Math.ceil((tgl_kembali_actual - tgl_kembali_seharusnya) / (1000 * 60 * 60 * 24));
            const jumlah_denda = hari_terlambat * 5000; // Rp 5000 per hari

            await connection.query(`
                INSERT INTO tb_denda (id_transaksi, jumlah_denda, status_bayar)
                VALUES (?, ?, 'B')
            `, [id_transaksi, jumlah_denda]);
        }

        await connection.commit();
        res.json({ success: true, message: "Pengembalian berhasil dibuat" });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};

// GET DENDA SISWA
exports.getDendaSiswa = async (req, res) => {
    const { id_siswa } = req.params;
    try {
        const [denda] = await db.query(`
            SELECT d.*, t.tanggal_pinjam, t.tgl_kembali
            FROM tb_denda d
            JOIN tb_transaksi t ON d.id_transaksi = t.id_transaksi
            WHERE t.id_siswa = ?
            ORDER BY d.id_denda DESC
        `, [id_siswa]);

        const total_denda = denda.reduce((sum, d) => sum + (d.status_bayar === 'B' ? d.jumlah_denda : 0), 0);

        res.json({ denda, total_denda });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// BAYAR DENDA
exports.bayarDenda = async (req, res) => {
    const { id_denda } = req.params;
    try {
        await db.query("UPDATE tb_denda SET status_bayar = 'L' WHERE id_denda = ?", [id_denda]);
        res.json({ success: true, message: "Denda berhasil dibayar" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
