const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminControllers");
const upload = require("../middlewares/upload");

router.get("/admin", adminController.dashboard);
router.get("/admin/add", adminController.formAdd);
router.post("/admin/tambah", upload.single("gambar"), adminController.store);
router.get("/admin/produk-terlaris", adminController.produkTerlaris);
router.get("/admin/produk_terlaris", adminController.produkTerlaris);
router.get("/admin/laba-penjualan", adminController.labaPenjualan);
router.get("/admin/laba_penjualan", adminController.labaPenjualan);
router.get("/admin/edit/:id", adminController.formEdit);
router.post("/admin/update/:id", upload.single("gambar"), adminController.update);
router.get("/admin/delete/:id", adminController.destroy);
router.get("/admin/transaksi",adminController.transaksi);
router.get("/admin/transaksi/lunas/:id",adminController.lunas);
router.get("/admin/transaksi/batal/:id",adminController.batal);

module.exports = router;
