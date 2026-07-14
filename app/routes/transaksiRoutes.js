const express = require("express");
const router = express.Router();

const transaksiController = require(
  "../controllers/transaksiControllers"
);

router.post(
  "/checkout",
  transaksiController.checkout
);

router.get(
  "/",
  transaksiController.riwayat
);

router.put(
  "/:id/cancel",
  transaksiController.cancelOrder
);

module.exports = router;