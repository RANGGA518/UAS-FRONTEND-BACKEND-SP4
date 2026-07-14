import db from "@/app/lib/db.server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [rows] = await db.execute(`
      SELECT
        p.kode_barang,
        p.nama_barang,
        p.gambar,
        p.harga,
        p.deskripsi,
        k.nama_kategori,
        SUM(td.qty) AS total_terjual,
        SUM(td.subtotal) AS total_penjualan
      FROM transaksi_detail td
      JOIN produk p
      ON td.kode_barang = p.kode_barang
      LEFT JOIN kategori k
      ON p.kategori_id = k.id
      JOIN transaksi t
      ON td.transaksi_id = t.id
      WHERE
        t.status = 'Lunas'
        AND t.status_pembayaran = 'Lunas'
      GROUP BY
        p.kode_barang,
        p.nama_barang,
        p.gambar,
        p.harga,
        p.deskripsi,
        k.nama_kategori
      ORDER BY total_terjual DESC
      LIMIT 5
    `);

    return Response.json(rows);
  } catch (err) {
    console.log(err);
    return Response.json([]);
  }
}
