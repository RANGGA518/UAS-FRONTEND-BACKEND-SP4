const db = require("../config/db");
const restoreStock = require("../helpers/restoreStock");

const generateInvoiceCode = async () => {
  const [lastTransaction] = await db.query(`
    SELECT id
    FROM transaksi
    ORDER BY id DESC
    LIMIT 1
  `);

  const nextNumber = Number(lastTransaction[0]?.id || 0) + 1;

  return `INV${String(nextNumber).padStart(4, "0")}`;
};

exports.checkout = async (
  req,
  res
) => {
  try {

    console.log(req.body);
    const {
      items,
      delivery_type,
      recipient_name,
      recipient_phone,
      alamat,
      pickup_store,
      pickup_time,
      payment_method,
      subtotal,
      ongkir,
      total,
    } = req.body;

    const kodeTransaksi =
      await generateInvoiceCode();

    let pickup_deadline = null;

    if (
      delivery_type === "pickup"
    ) {
      pickup_deadline = new Date(
        Date.now() +
        60 * 60 * 1000
      );
    }

    const [result] =
      await db.query(
        `
      INSERT INTO transaksi
(
  kode_transaksi,
  delivery_type,
  recipient_name,
  recipient_phone,
  alamat,
  pickup_store,
  pickup_time,
  pickup_deadline,
  payment_method,
  subtotal,
  ongkir,
  total
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
        [
          kodeTransaksi,
          delivery_type,
          recipient_name,
          recipient_phone,
          alamat,
          pickup_store,
          pickup_time,
          pickup_deadline,
          payment_method,
          subtotal,
          ongkir,
          total,
        ]
      );

    const transaksiId =
      result.insertId;

    for (const item of items) {

      const [produk] =
        await db.query(
          `
      SELECT stok
      FROM produk
      WHERE kode_barang = ?
      `,
          [item.kode_barang]
        );

      if (
        produk.length === 0 ||
        produk[0].stok < item.qty
      ) {
        return res.status(400).json({
          success: false,
          message:
            `${item.nama_barang} stok tidak mencukupi`,
        });
      }

      await db.query(
        `
    INSERT INTO transaksi_detail
    (
      transaksi_id,
      kode_barang,
      qty,
      harga,
      subtotal
    )
    VALUES (?, ?, ?, ?, ?)
    `,
        [
          transaksiId,
          item.kode_barang,
          item.qty,
          item.harga,
          item.harga * item.qty,
        ]
      );

      await db.query(
        `
    UPDATE produk
    SET stok = stok - ?
    WHERE kode_barang = ?
    `,
        [
          item.qty,
          item.kode_barang,
        ]
      );
    }

    res.json({
      success: true,
      kodeTransaksi,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        "Gagal membuat transaksi",
    });
  }
};

exports.riwayat = async (
  req,
  res
) => {
  try {
    const [rows] =
      await db.query(`
      SELECT
        t.*,
        td.qty,
        td.harga,
        td.subtotal AS detail_subtotal,
        p.nama_barang,
        p.gambar,
        p.kode_barang
      FROM transaksi t
      LEFT JOIN transaksi_detail td
        ON t.id = td.transaksi_id
      LEFT JOIN produk p
        ON td.kode_barang = p.kode_barang
      ORDER BY t.id DESC
    `);

    const grouped = {};

    rows.forEach((row) => {
      if (!grouped[row.id]) {
        grouped[row.id] = {
          id: row.id,
          kode_transaksi:
            row.kode_transaksi,
          delivery_type:
            row.delivery_type,
          recipient_name:
            row.recipient_name,
          recipient_phone:
            row.recipient_phone,
          alamat:
            row.alamat,
          pickup_store:
            row.pickup_store,
          pickup_time:
            row.pickup_time,
          pickup_deadline:
            row.pickup_deadline,
          payment_method:
            row.payment_method,
          subtotal:
            row.subtotal,
          ongkir:
            row.ongkir,
          total:
            row.total,
          status:
            row.status,
          status_pembayaran:
            row.status_pembayaran,
          created_at:
            row.created_at,
          items: [],
        };
      }

      if (row.kode_barang) {
        grouped[
          row.id
        ].items.push({
          kode_barang:
            row.kode_barang,
          nama_barang:
            row.nama_barang,
          gambar:
            row.gambar,
          qty: row.qty,
          harga: row.harga,
          subtotal:
            row.detail_subtotal,
        });
      }
    });

    res.json(
      Object.values(grouped)
    );
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message:
        "Gagal mengambil riwayat",
    });
  }
};

exports.cancelOrder =
  async (
    req,
    res
  ) => {

    try {

      const { id } =
        req.params;

      const {
        reason
      } = req.body;

      const [trx] =
        await db.query(
          `
          SELECT
            status_pembayaran
          FROM transaksi
          WHERE id = ?
          `,
          [id]
        );

      if (
        trx[0]
          ?.status_pembayaran ===
        "Dibatalkan"
      ) {
        return res.json({
          success: false,
          message:
            "Transaksi sudah dibatalkan",
        });
      }

      await restoreStock(id);

      await db.query(
        `
        UPDATE transaksi
        SET
          status = 'Dibatalkan',
          status_pembayaran = 'Dibatalkan',
          cancel_reason = ?
        WHERE id = ?
        `,
        [
          reason,
          id,
        ]
      );

      res.json({
        success: true,
      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        success: false,
      });
    }
};
