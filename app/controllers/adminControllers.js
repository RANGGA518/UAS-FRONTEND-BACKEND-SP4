const db = require("../config/db");
const restoreStock = require("../helpers/restoreStock");
const fs = require("fs");
const path = require("path");

const uploadPath = path.join(__dirname, "../../../shared/uploads");

const getReportDateFilter = (query) => {
  const periode = query.periode || "hariIni";
  const tanggalMulai = query.tanggal_mulai || "";
  const tanggalSelesai = query.tanggal_selesai || "";
  const params = [];
  let whereDate = "DATE(t.created_at) = CURDATE()";

  if (tanggalMulai && tanggalSelesai) {
    whereDate = "DATE(t.created_at) BETWEEN ? AND ?";
    params.push(tanggalMulai, tanggalSelesai);
  } else if (periode === "mingguIni") {
    whereDate = "YEARWEEK(t.created_at, 1) = YEARWEEK(CURDATE(), 1)";
  } else if (periode === "bulanIni") {
    whereDate = "MONTH(t.created_at) = MONTH(CURDATE()) AND YEAR(t.created_at) = YEAR(CURDATE())";
  }

  return {
    periode,
    tanggalMulai,
    tanggalSelesai,
    whereDate,
    params
  };
};

// ===== DASHBOARD =====
exports.dashboard = async (req, res) => {
  try {
    const search = (req.query.search || "").trim();
    const keyword = `%${search}%`;
    const params = [];
    let whereClause = "";

    if (search) {
      whereClause = `
        WHERE
          p.kode_barang LIKE ?
          OR p.nama_barang LIKE ?
          OR p.deskripsi LIKE ?
          OR p.harga LIKE ?
          OR p.harga_modal LIKE ?
          OR p.stok LIKE ?
          OR k.nama_kategori LIKE ?
      `;
      params.push(
        keyword,
        keyword,
        keyword,
        keyword,
        keyword,
        keyword,
        keyword
      );
    }

    const [produk] = await db.query(`
      SELECT p.*, k.nama_kategori
      FROM produk p
      LEFT JOIN kategori k ON p.kategori_id = k.id
      ${whereClause}
      ORDER BY p.kode_barang DESC
    `, params);

    res.render("index", { produk, search });
  } catch (err) {
    console.log(err);
    res.send("Error halaman admin");
  }
};

// ===== FORM ADD =====
exports.formAdd = async (req, res) => {
  try {
    const [kategori] = await db.query("SELECT * FROM kategori");
    res.render("add", { kategori });
  } catch (err) {
    console.log(err);
    res.send("Error halaman add");
  }
};

// ===== STORE =====
exports.store = async (req, res) => {
  try {
    const {
      kode_barang,
      nama_barang,
      harga,
      harga_modal,
      stok,
      kategori_id,
      deskripsi,
    } = req.body;

    const gambar = req.file ? req.file.filename : null;
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    await db.query(
      `INSERT INTO produk 
      (kode_barang, nama_barang, harga, harga_modal, stok, kategori_id, deskripsi, gambar)
      VALUES (?,?,?,?,?,?,?,?)`,
      [
        kode_barang,
        nama_barang,
        harga,
        harga_modal,
        stok,
        kategori_id,
        deskripsi,
        gambar,
      ]
    );

    res.redirect("/admin");
  } catch (err) {
    console.log(err);
    res.send("Gagal tambah produk");
  }
};

// ===== FORM EDIT =====
exports.formEdit = async (req, res) => {
  try {
    const [produk] = await db.query(
      "SELECT * FROM produk WHERE kode_barang=?",
      [req.params.id]
    );

    const [kategori] = await db.query("SELECT * FROM kategori");

    res.render("edit", {
      p: produk[0],
      kategori,
    });
  } catch (err) {
    console.log(err);
    res.send("Error halaman edit");
  }
};

// ===== UPDATE =====
exports.update = async (req, res) => {
  try {
    const {
      nama_barang,
      harga,
      harga_modal,
      stok,
      kategori_id,
      deskripsi,
    } = req.body;

    const gambar = req.file ? req.file.filename : null;

    if (gambar) {
      // 
      const [old] = await db.query(
        "SELECT gambar FROM produk WHERE kode_barang=?",
        [req.params.id]
      );

      const oldGambar = old[0]?.gambar;

      // 
      if (oldGambar) {
        const oldPath = path.join(uploadPath, oldGambar);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      await db.query(
        `UPDATE produk SET 
          nama_barang=?, harga=?, harga_modal=?, stok=?, 
          kategori_id=?, deskripsi=?, gambar=? 
          WHERE kode_barang=?`,
        [
          nama_barang,
          harga,
          harga_modal,
          stok,
          kategori_id,
          deskripsi,
          gambar,
          req.params.id,
        ]
      );
    } else {
      await db.query(
        `UPDATE produk SET 
          nama_barang=?, harga=?, harga_modal=?, stok=?, 
          kategori_id=?, deskripsi=? 
          WHERE kode_barang=?`,
        [
          nama_barang,
          harga,
          harga_modal,
          stok,
          kategori_id,
          deskripsi,
          req.params.id,
        ]
      );
    }

    res.redirect("/admin");
  } catch (err) {
    console.log(err);
    res.send("Gagal update produk");
  }
};

// ===== DELETE =====
exports.destroy = async (req, res) => {
  try {
    const [produk] = await db.query(
      "SELECT gambar FROM produk WHERE kode_barang=?",
      [req.params.id]
    );

    const gambar = produk[0]?.gambar;

    // 🔥 hapus file dari shared uploads
    if (gambar) {
      const filePath = path.join(uploadPath, gambar);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await db.query("DELETE FROM produk WHERE kode_barang=?", [
      req.params.id,
    ]);

    res.redirect("/admin");
  } catch (err) {
    console.log(err);
    res.send("Gagal hapus produk");
  }
};

// ===== TRANSAKSI =====
exports.transaksi = async (
  req,
  res
) => {
  try {

    const [transaksi] =
      await db.query(`
        SELECT *
        FROM transaksi
        ORDER BY id DESC
      `);

    res.render(
      "transaksi",
      {
        transaksi
      }
    );

  } catch (error) {

    console.log(error);

    res.send(
      "Gagal memuat transaksi"
    );
  }
};

// ===== PRODUK TERLARIS =====
exports.produkTerlaris = async (req, res) => {
  try {
    const {
      periode,
      tanggalMulai,
      tanggalSelesai,
      whereDate,
      params
    } = getReportDateFilter(req.query);

    const [produkTerlaris] = await db.query(`
      SELECT
        p.nama_barang,
        SUM(td.qty) AS total_terjual,
        SUM(td.subtotal) AS total_penjualan
      FROM transaksi_detail td
      JOIN produk p
      ON td.kode_barang = p.kode_barang
      JOIN transaksi t
      ON td.transaksi_id = t.id
      WHERE
        t.status = 'Lunas'
        AND t.status_pembayaran = 'Lunas'
        AND ${whereDate}
      GROUP BY td.kode_barang, p.nama_barang
      ORDER BY total_terjual DESC
      LIMIT 5
    `, params);

    res.render("produk_terlaris", {
      produkTerlaris,
      filter: {
        periode,
        tanggalMulai,
        tanggalSelesai
      }
    });
  } catch (err) {
    console.log(err);
    res.send("Gagal memuat produk terlaris");
  }
};

// ===== LABA PENJUALAN =====
exports.labaPenjualan = async (req, res) => {
  try {
    const {
      periode,
      tanggalMulai,
      tanggalSelesai,
      whereDate,
      params
    } = getReportDateFilter(req.query);

    const [rows] = await db.query(`
      SELECT
        SUM(td.subtotal) AS total_penjualan,
        SUM(td.qty * p.harga_modal) AS total_modal,
        SUM(td.subtotal - (td.qty * p.harga_modal)) AS total_laba
      FROM transaksi_detail td
      JOIN produk p
      ON td.kode_barang = p.kode_barang
      JOIN transaksi t
      ON td.transaksi_id = t.id
      WHERE
        t.status = 'Lunas'
        AND t.status_pembayaran = 'Lunas'
        AND ${whereDate}
    `, params);

    const [produkTerbeli] = await db.query(`
      SELECT
        p.nama_barang,
        SUM(td.qty) AS total_terbeli
      FROM transaksi_detail td
      JOIN produk p
      ON td.kode_barang = p.kode_barang
      JOIN transaksi t
      ON td.transaksi_id = t.id
      WHERE
        t.status = 'Lunas'
        AND t.status_pembayaran = 'Lunas'
        AND ${whereDate}
      GROUP BY td.kode_barang, p.nama_barang
      ORDER BY total_terbeli DESC
    `, params);

    res.render("laba_penjualan", {
      statistik: rows[0],
      produkTerbeli,
      filter: {
        periode,
        tanggalMulai,
        tanggalSelesai
      }
    });
  } catch (err) {
    console.log(err);
    res.send("Gagal memuat laba penjualan");
  }
};

// ===== UBAH STATUS LUNAS =====
exports.lunas = async (req, res) => {
  try {
    await db.query(
      `
      UPDATE transaksi
      SET
        status = 'Lunas',
        status_pembayaran = 'Lunas'
      WHERE id = ?
      `,
      [req.params.id]
    );

    res.redirect("/admin/transaksi");
  } catch (err) {
    console.log(err);
    res.send("Gagal update status");
  }
};

// ===== UBAH STATUS DIBATALKAN =====
exports.batal = async (
  req,
  res
) => {
  try {

    const transaksiId =
      req.params.id;

    const [trx] =
      await db.query(
        `
        SELECT
        status_pembayaran
        FROM transaksi
        WHERE id = ?
        `,
        [transaksiId]
      );

    if (
      trx[0]
        ?.status_pembayaran ===
      "Dibatalkan"
    ) {
      return res.redirect(
        "/admin/transaksi"
      );
    }

    await restoreStock(
      transaksiId
    );

    await db.query(
      `
      UPDATE transaksi
      SET
        status='Dibatalkan',
        status_pembayaran='Dibatalkan'
      WHERE id=?
      `,
      [transaksiId]
    );

    res.redirect(
      "/admin/transaksi"
    );

  } catch (err) {

    console.log(err);

    res.send(
      "Gagal update status"
    );
  }
};

// ===== DETAIL TRANSAKSI =====
exports.transaksiDetail = async (req, res) => {
  try {
    const id = req.params.id;

    const [rows] = await db.query(
      `SELECT * FROM transaksi WHERE id = ?`,
      [id]
    );

    if (!rows || rows.length === 0) {
      return res.status(404).send('Transaksi tidak ditemukan');
    }

    const transaksi = rows[0];

    const [details] = await db.query(
      `SELECT td.*, p.nama_barang, p.gambar, p.harga, p.harga_modal
       FROM transaksi_detail td
       LEFT JOIN produk p ON td.kode_barang = p.kode_barang
       WHERE td.transaksi_id = ?`,
      [id]
    );

    res.render('transaksi_detail', {
      transaksi,
      details,
    });
  } catch (err) {
    console.log(err);
    res.send('Gagal memuat detail transaksi');
  }
};
