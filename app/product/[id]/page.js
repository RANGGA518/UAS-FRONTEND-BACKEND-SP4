"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";

export default function Detail() {
  const params = useParams();
  const id = params.id;

  const router = useRouter();

  const [produk, setProduk] = useState(null);
  const [qty, setQty] = useState(1);
  const [query, setQuery] = useState("");

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  // Search Navbar
  const search = (keyword) => {
    if (!keyword.trim()) return;

    router.push(
      `/?search=${encodeURIComponent(
        keyword
      )}`
    );
  };

  // Load Produk
  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await fetch(
          "/api/produk"
        );

        const data =
          await res.json();

        const found = data.find(
          (p) =>
            String(
              p.kode_barang
            ) === String(id)
        );

        setProduk(found || null);
      } catch (err) {
        console.log(err);
      }
    };

    if (id) {
      loadProduct();
    }
  }, [id]);

  // Toast
  const showToast = (
    message,
    type = "success"
  ) => {
    setToast({
      show: true,
      message,
      type,
    });

    setTimeout(() => {
      setToast({
        show: false,
        message: "",
        type: "success",
      });
    }, 3000);
  };

  // Tambah ke Keranjang
  const addToCart = () => {
  const user =
    localStorage.getItem("user");

  if (!user) {
    showToast(
      "Silakan login terlebih dahulu",
      "error"
    );
    return;
  }

  const cart =
    JSON.parse(
      localStorage.getItem("cart")
    ) || [];

  const existingProduct =
    cart.find(
      (item) =>
        item.kode_barang ===
        produk.kode_barang
    );

  if (existingProduct) {
    // Produk sudah ada
    existingProduct.qty += qty;
    // update stok value in cart in case it changed
    existingProduct.stok = produk.stok;
  } else {
    // Produk baru
    cart.push({
      kode_barang:
        produk.kode_barang,
      nama_barang:
        produk.nama_barang,
      harga: produk.harga,
      stok: produk.stok,
      gambar: produk.gambar,
      qty,
    });
  }

  localStorage.setItem(
    "cart",
    JSON.stringify(cart)
  );

  // Update badge navbar
  window.dispatchEvent(
    new Event("cartUpdated")
  );

  showToast(
    "Produk berhasil ditambahkan ke keranjang",
    "success"
  );

  // Kembali ke halaman utama
  setTimeout(() => {
    router.push("/");
  }, 2000);
};

  if (!produk) {
    return (
      <div style={styles.page}>
        <Navbar
          query={query}
          setQuery={setQuery}
          onSearch={search}
        />

        <div style={styles.loading}>
          Loading produk...
        </div>
      </div>
    );
  }

  return (
  <div style={styles.page}>
    <Navbar
      query={query}
      setQuery={setQuery}
      onSearch={search}
    />

    <div style={styles.breadcrumb}>
      Home / Produk / {produk.nama_barang}
    </div>

    <div style={styles.contentWrapper}>
      {/* GAMBAR PRODUK */}
      <div style={styles.imageCard}>
        <img
          src={`/uploads/${produk.gambar}`}
          alt={produk.nama_barang}
          style={styles.image}
        />
      </div>

      {/* DETAIL PRODUK */}
      <div style={styles.infoCard}>
        <h1 style={styles.title}>
          {produk.nama_barang}
        </h1>

        <div style={styles.price}>
          Rp{" "}
          {Number(
            produk.harga || 0
          ).toLocaleString("id-ID")}
        </div>

        <div
          style={{
            display: "inline-block",
            marginBottom: 24,
            padding: "8px 14px",
            borderRadius: 999,
            background:
              produk.stok > 0
                ? "#dcfce7"
                : "#fee2e2",
            color:
              produk.stok > 0
                ? "#166534"
                : "#991b1b",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          {produk.stok > 0
            ? `Stok tersedia (${produk.stok})`
            : "Stok habis"}
        </div>

        {/* QTY */}
        <div
          style={{
            marginBottom: 24,
          }}
        >
          <div
            style={{
              marginBottom: 10,
              fontWeight: 600,
              color: "#374151",
            }}
          >
            Jumlah
          </div>

          <div style={styles.qtySection}>
            <button
              style={styles.qtyBtn}
              onClick={() =>
                setQty(
                  Math.max(
                    1,
                    qty - 1
                  )
                )
              }
              disabled={qty <= 1}
            >
              −
            </button>

            <span
              style={styles.qtyValue}
            >
              {qty}
            </span>

            <button
              style={{
                ...styles.qtyBtn,
                opacity: qty >= produk.stok ? 0.5 : 1,
                cursor: qty >= produk.stok ? "not-allowed" : "pointer",
              }}
              onClick={() =>
                setQty(qty + 1)
              }
              disabled={qty >= produk.stok}
            >
              +
            </button>
          </div>
        </div>

        {/* TOMBOL KERANJANG */}
        <button
  style={{
    ...styles.cartBtn,
    opacity:
      produk.stok > 0 ? 1 : 0.6,
    cursor:
      produk.stok > 0
        ? "pointer"
        : "not-allowed",
  }}
  disabled={produk.stok <= 0}
  onClick={addToCart}
>
  Tambah ke Keranjang
</button>

        {produk.stok <= 0 && (
          <div style={{
            color: "#ef4444",
            fontWeight: 700,
            marginTop: 12,
            fontSize: 14,
          }}>
            Maaf, produk ini sedang habis. Silahkan cek kembali nanti atau hubungi admin untuk informasi lebih lanjut.
          </div>
        )}

        {/* DESKRIPSI */}
        <div
          style={{
            marginTop: 32,
            paddingTop: 24,
            borderTop:
              "1px solid #e5e7eb",
          }}
        >
          <h3
            style={{
              color: "#111827",
              marginBottom: 12,
            }}
          >
            Deskripsi Produk
          </h3>

          <p
            style={{
              color: "#6b7280",
              lineHeight: 1.8,
            }}
          >
            {produk.deskripsi}
          </p>
        </div>
      </div>
    </div>

    <Footer />

    {/* TOAST */}
    {toast.show && (
      <div
        style={{
          position: "fixed",
          top: 25,
          left: "50%",
          transform:
            "translateX(-50%)",
          minWidth: 500,
          padding:
            "20px 26px",
          borderRadius: 20,
          background:
            toast.type ===
            "success"
              ? "#16a34a"
              : "#ef4444",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          gap: 14,
          zIndex: 99999,
          boxShadow:
            "0 20px 40px rgba(0,0,0,.25)",
          animation:
            "slideDown 1s cubic-bezier(0.22,1,0.36,1)",
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background:
              "rgba(255,255,255,.2)",
            display: "flex",
            alignItems: "center",
            justifyContent:
              "center",
            fontWeight: 700,
            fontSize: 18,
          }}
        >
          {toast.type ===
          "success"
            ? "✓"
            : "✕"}
        </div>

        <div>
          <div
            style={{
              fontWeight: 700,
              fontSize: 17,
            }}
          >
            {toast.type ===
            "success"
              ? "Berhasil"
              : "Gagal"}
          </div>

          <div
            style={{
              fontSize: 14,
              opacity: 0.95,
            }}
          >
            {toast.message}
          </div>
        </div>
      </div>
    )}
  </div>
);
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f7fb",
    padding: 20,
    fontFamily: "Arial, sans-serif",
  },

  breadcrumb: {
    marginBottom: 20,
    color: "#777",
    fontSize: 14,
  },

  contentWrapper: {
    display: "grid",
    gridTemplateColumns: "450px 1fr",
    gap: 25,
    alignItems: "start",
  },

  imageCard: {
    background: "#fff",
    borderRadius: 16,
    padding: 20,
    boxShadow:
      "0 2px 12px rgba(0,0,0,0.06)",
  },

  image: {
    width: "100%",
    height: 420,
    objectFit: "contain",
  },

  infoCard: {
    background: "#fff",
    borderRadius: 16,
    padding: 30,
    boxShadow:
      "0 2px 12px rgba(0,0,0,0.06)",
  },

  title: {
    fontSize: 38,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 10,
  },

  price: {
    fontSize: 34,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 15,
  },

  stock: {
    color: "#16a34a",
    fontWeight: "600",
    marginBottom: 25,
  },

  qtySection: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },

  qtyBtn: {
    width: 40,
    height: 40,
    border: "none",
    borderRadius: 8,
    background: "#2563eb",
    color: "#fff",
    fontSize: 18,
    cursor: "pointer",
  },

  qtyValue: {
    minWidth: 40,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
    color: "#111",
  },

  cartBtn: {
    background: "#1976d2",
    color: "#fff",
    border: "none",
    borderRadius: 999,
    padding: "14px 24px",
    fontSize: 16,
    fontWeight: "600",
    cursor: "pointer",
    marginBottom: 30,
  },

  descriptionBox: {
    borderTop: "1px solid #e5e7eb",
    paddingTop: 20,
    color: "#555",
    lineHeight: 1.8,
  },

  loading: {
    textAlign: "center",
    padding: 50,
    color: "#555",
  },

};
