export const stores = [
  {
    id: 1,
    nama: "(T20A) A.YANI - BANYUWANGI",
    alamat:
      "JL. A.YANI NO.92 KEL TAMAN BARU KEC BANYUWANGI KAB BANYUWANGI",
    jarak: "0.0 Km",
  },

  {
    id: 2,
    nama: "(E73U) MENARA MERDEKA",
    alamat:
      "JL. MERDEKA NO.15 BANYUWANGI",
    jarak: "1.8 Km",
  },

  {
    id: 3,
    nama: "(F812) GIRI",
    alamat:
      "JL. GIRI NO.11 BANYUWANGI",
    jarak: "2.4 Km",
  },
];

export const pickupTimes = [
  "08.00 - 09.00",
  "09.00 - 10.00",
  "10.00 - 11.00",
  "11.00 - 12.00",
  "13.00 - 14.00",
  "14.00 - 15.00",
  "15.00 - 16.00",
  "16.00 - 17.00",
  "18.00 - 19.00",
  "19.00 - 20.00",
];

export const getSelectedProducts = (
  cart,
  selectedItems
) =>
  cart.filter(
    (item) =>
      selectedItems.includes(
        item.kode_barang
      )
  );

export const getSubtotal = (
  selectedProducts
) =>
  selectedProducts.reduce(
    (total, item) =>
      total +
      Number(item.harga) *
      Number(item.qty),
    0
  );

export const getOngkir = (
  selectedDeliveryType,
  deliveryCost
) =>
  selectedDeliveryType ===
    "delivery"
    ? deliveryCost
    : 0;

export const getTotal = (
  subtotal,
  ongkir
) => subtotal + ongkir;
