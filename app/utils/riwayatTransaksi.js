export const deliveryTabs = [
  {
    value: "all",
    label: "Semua",
  },
  {
    value: "pickup",
    label: "Pickup",
  },
  {
    value: "delivery",
    label: "Delivery",
  },
];

export const statusTabs = [
  {
    value: "all",
    label: "Semua",
  },
  {
    value: "Menunggu Pembayaran",
    label: "Menunggu",
  },
  {
    value: "Lunas",
    label: "Berhasil",
  },
  {
    value: "Dibatalkan",
    label: "Dibatalkan",
  },
];

export const cancelReasons = [
  "Ingin mengubah alamat",
  "Salah memilih produk",
  "Menemukan harga lebih murah",
  "Metode pembayaran tidak sesuai",
  "Pesanan dibuat tidak sengaja",
  "Lainnya",
];

export const getFilteredTransaksi = (
  transaksi,
  filterType,
  filterStatus
) => {
  const sortedTransaksi =
    [...transaksi].sort(
      (a, b) => b.id - a.id
    );

  return sortedTransaksi.filter(
    (item) => {
      const deliveryMatch =
        filterType === "all" ||
        item.delivery_type ===
        filterType;

      const status =
        item.status_pembayaran ||
        item.status;

      const statusMatch =
        filterStatus === "all" ||
        status === filterStatus;

      return (
        deliveryMatch &&
        statusMatch
      );
    }
  );
};

export const getRemainingTime = (deadline) => {
  if (!deadline)
    return null;

  const diff =
    new Date(deadline) -
    new Date();

  if (diff <= 0)
    return "00:00";

  const totalSeconds =
    Math.floor(diff / 1000);

  const minutes =
    Math.floor(
      totalSeconds / 60
    );

  const seconds =
    totalSeconds % 60;

  return `${minutes
    .toString()
    .padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
};

export const getStatusColor = (status) => {
  switch (status) {
    case "Lunas":
      return "#16a34a";

    case "Menunggu Pembayaran":
      return "#f59e0b";

    case "Dibatalkan":
      return "#dc2626";

    default:
      return "#2563eb";
  }
};
