const db =
  require("../config/db");

const restoreStock =
  async (transaksiId) => {

    const [details] =
      await db.query(
        `
        SELECT
          kode_barang,
          qty
        FROM transaksi_detail
        WHERE transaksi_id = ?
        `,
        [transaksiId]
      );

    for (const item of details) {

      await db.query(
        `
        UPDATE produk
        SET stok = stok + ?
        WHERE kode_barang = ?
        `,
        [
          item.qty,
          item.kode_barang,
        ]
      );
    }
  };

module.exports =
  restoreStock;