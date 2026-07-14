export default function SelectionSummary({
  tempStore,
  tempTime,
}) {
  if (!tempStore) {
    return null;
  }

  return (
    <div
      style={{
        background: "#eff6ff",
        padding: 16,
        borderRadius: 14,
        marginTop: 20,
        marginBottom: 20,
      }}
    >
      <div
        style={{
          fontWeight: 700,
          marginBottom: 8,
        }}
      >
        Ringkasan Pilihan
      </div>

      <div>
        Toko:
        {" "}
        {tempStore.nama}
      </div>

      <div>
        Waktu:
        {" "}
        {tempTime ||
          "Belum dipilih"}
      </div>
    </div>
  );
}
