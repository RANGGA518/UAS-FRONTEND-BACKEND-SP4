import db from "@/app/lib/db.server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [rows] = await db.execute(`
      SELECT p.*, k.nama_kategori
      FROM produk p
      LEFT JOIN kategori k ON p.kategori_id = k.id
    `);

    return Response.json(rows);
  } catch (err) {
    console.log(err);
    return Response.json([]);
  }
}
