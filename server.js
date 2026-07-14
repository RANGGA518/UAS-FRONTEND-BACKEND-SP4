
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const db = require("./app/config/db");

const app = express();
const PORT = process.env.PORT || 5000;

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/.well-known/appspecific/com.chrome.devtools.json", (req, res) => {
  res.status(204).end();
});

// ================= PASTIKAN FOLDER UPLOAD ADA =================
const uploadPath = path.join(__dirname, "../shared/uploads");

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
  console.log("Folder uploads dibuat");
}

// ================= STATIC FILE =================
app.use("/uploads", express.static(uploadPath));

// ================= VIEW ENGINE =================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "app/views"));

// ================= ROUTES =================

// API (untuk frontend Next.js)
app.use("/api/produk", require("./app/routes/produkRoutes"));
const transaksiRoutes =
require("./app/routes/transaksiRoutes");

app.use(
  "/api/transaksi",
  transaksiRoutes
);
app.use("/api/kategori", require("./app/routes/kategoriRoutes"));
app.use("/api/auth", require("./app/routes/authRoutes"));


// ADMIN (EJS)
app.use("/", require("./app/routes/adminRoutes"));

// ================= TEST ROOT =================
app.get("/test", (req, res) => {
  res.send("Backend Minimarket Running");
});

// ================= ERROR HANDLER =================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send("Terjadi error di server");
});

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

const autoCancelPickup =
  async () => {
    try {
      const [expired] =
        await db.query(`
        SELECT *
        FROM transaksi
        WHERE delivery_type = 'pickup'
        AND status = 'Menunggu Pembayaran'
        AND pickup_deadline IS NOT NULL
        AND pickup_deadline <= NOW()
      `);

      for (const trx of expired) {

  await restoreStock(
    trx.id
  );

  await db.query(
    `
    UPDATE transaksi
    SET status = 'Dibatalkan',
        status_pembayaran = 'Dibatalkan'
    WHERE id = ?
    `,
    [trx.id]
  );

  console.log(
    `Transaksi #${trx.id} dibatalkan otomatis`
  );
}
    } catch (err) {
      console.error(
        "Auto Cancel Error:",
        err
      );
    }
  };

  autoCancelPickup();

setInterval(
  autoCancelPickup,
  60 * 1000
);

// ================= START SERVER =================
app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
  console.log(`Uploads di http://localhost:${PORT}/uploads`);
});
