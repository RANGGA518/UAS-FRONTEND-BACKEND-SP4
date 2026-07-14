"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [bestSellerProducts, setBestSellerProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    const keyword = searchParams.get("search");

    if (
      keyword &&
      allProducts.length > 0
    ) {
      search(keyword);
    }
  }, [searchParams, allProducts]);

  // ================= INITIAL LOAD =================
  async function loadInitialData() {
    setLoading(true);
    await Promise.all([loadProducts(), loadCategories(), loadBestSellerProducts()]);
    setLoading(false);
  }

  // ================= GET PRODUCTS =================
  async function loadProducts() {
    try {
      const res = await fetch("/api/produk");
      const data = await res.json();

      setAllProducts(data);
      setProducts(data);
    } catch (err) {
      console.log(err);
      setProducts([]);
    }
  }

  // ================= GET CATEGORIES =================
  async function loadCategories() {
    try {
      const res = await fetch("/api/kategori");
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.log(err);
      setCategories([]);
    }
  }

  // ================= GET BEST SELLERS =================
  async function loadBestSellerProducts() {
    try {
      const res = await fetch("/api/produk-terlaris");
      const data = await res.json();

      setBestSellerProducts(data);
    } catch (err) {
      console.log(err);
      setBestSellerProducts([]);
    }
  }

  // ================= FILTER CATEGORY =================
  const filterCategory = (id, nama) => {
    setSelectedCategory(nama);

    const filtered = allProducts.filter(
      (p) => p.kategori_id === id
    );

    setProducts(filtered);
  };

  // ================= SEARCH =================
  function search(keyword) {
    setQuery(keyword);

    // jika input kosong
    if (!keyword.trim()) {
      setProducts(allProducts);
      setSelectedCategory("Semua");
      return;
    }

    const filtered = allProducts.filter((p) =>
      p.nama_barang
        .toLowerCase()
        .includes(keyword.toLowerCase())
    );

    setProducts(filtered);

    // cek kategori hasil pencarian
    const categoriesFound = [
      ...new Set(
        filtered.map((p) => p.nama_kategori)
      ),
    ];

    if (categoriesFound.length === 1) {
      setSelectedCategory(categoriesFound[0]);
    } else if (categoriesFound.length > 1) {
      setSelectedCategory("Multi Kategori");
    } else {
      setSelectedCategory("Tidak Ditemukan");
    }
  }

  // ================= RESET =================
  const resetAll = () => {
    setProducts(allProducts);
    setSelectedCategory("Semua");
    setQuery("");
  };

  const selectedCategoryData = categories.find(
    (cat) => cat.nama_kategori === selectedCategory
  );

  return (
    <div style={styles.page}>

      <Navbar
        query={query}
        setQuery={setQuery}
        onSearch={search}
      />

      {/* HERO */}
      <div style={styles.banner}>
        <div style={styles.bannerContent}>
          <h1 style={styles.bannerTitle}>Mini Market</h1>
          <p>Semua kebutuhan harian Anda</p>
          <button
            style={styles.linkButton}
            onClick={() => router.push("/riwayat-transaksi")}
          >
            Lihat Riwayat Transaksi
          </button>
        </div>

      </div>

      {/* CATEGORY */}
      <h2 style={styles.sectionTitle}>
        Kategori : <span style={{ color: "#1e3a8a" }}>{selectedCategory}</span>
      </h2>

      <div style={styles.categoryGrid}>
        <div
          style={{
            ...styles.categoryCard,
            ...(selectedCategory === "Semua" && styles.activeCategory),
          }}
          onClick={resetAll}
        >
          Semua
        </div>

        {categories.map((cat) => (
          <div
            key={cat.id}
            style={{
              ...styles.categoryCard,
              ...(selectedCategory === cat.nama_kategori &&
                styles.activeCategory),
            }}
            onClick={() => filterCategory(cat.id, cat.nama_kategori)}
          >
            {cat.nama_kategori}
          </div>
        ))}
      </div>

      {/* BEST SELLER */}
      <h2 style={styles.sectionTitle}>Produk Terlaris</h2>

      {loading ? (
        <p>Loading produk terlaris...</p>
      ) : bestSellerProducts.length === 0 ? (
        <p>Belum ada produk terlaris</p>
      ) : (
        <div style={styles.bestSellerGrid}>
          {bestSellerProducts.map((p) => (
            <div
              key={p.kode_barang}
              style={styles.bestSellerCard}
              onClick={() => router.push(`/product/${p.kode_barang}`)}
            >
              <img
                src={`/uploads/${p.gambar}`}
                alt={p.nama_barang}
                style={styles.bestSellerImage}
              />

              <div style={styles.bestSellerBody}>
                <div style={styles.bestSellerMeta}>
                  {p.nama_kategori || "Produk"}
                </div>

                <h3 style={styles.bestSellerTitle}>
                  <span title={p.nama_barang}>{p.nama_barang}</span>
                </h3>

                <p style={styles.price}>
                  Rp {Math.round(p.harga).toLocaleString("id-ID")}
                </p>

                <div style={styles.bestSellerStats}>
                  Terjual {Number(p.total_terjual || 0).toLocaleString("id-ID")}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PRODUCTS */}
      <div style={styles.productTitleRow}>
        <h2 style={styles.sectionTitle}>Daftar Produk</h2>

        {selectedCategoryData && (
          <button
            type="button"
            style={styles.viewAllButton}
            onClick={() =>
              router.push(
                `/kategori/${selectedCategoryData.id}?nama=${encodeURIComponent(selectedCategoryData.nama_kategori)}`
              )
            }
          >
            Lihat Semua
          </button>
        )}
      </div>

      {loading ? (
        <p>Loading produk...</p>
      ) : products.length === 0 ? (
        <p>Tidak ada produk</p>
      ) : (
        <div style={styles.grid}>
          {products.map((p) => (
            <div
              key={p.kode_barang}
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-6px)";
                e.currentTarget.style.boxShadow = "0 12px 25px rgba(0,0,0,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 6px 15px rgba(0,0,0,0.06)";
              }}
              onClick={() => router.push(`/product/${p.kode_barang}`)}
            >
              {/* IMAGE */}
              <div style={styles.imageWrapper}>
                <img
                  src={`/uploads/${p.gambar}`}
                  alt={p.nama_barang}
                  style={styles.image}
                />

                {/* BADGE KATEGORI */}
                <div style={styles.badge}>
                  <img
                    src={`/uploads/${p.gambar}`}
                    alt=""
                    style={styles.badgeImage}
                  />
                  <span>{p.nama_kategori || "Produk"}</span>
                </div>
              </div>

              {/* CONTENT */}
              <div style={styles.cardBody}>
                <h3 style={styles.title} title={p.nama_barang}>{p.nama_barang}</h3>

                <p style={styles.price}>
                  Rp {Math.round(p.harga).toLocaleString("id-ID")}
                </p>

                <p style={styles.desc}>
                  {p.deskripsi}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
      <Footer />
    </div>
  );
}

// ================= STYLE =================
const styles = {
  page: {
    fontFamily: "Arial",
    padding: 20,
    background:
      "linear-gradient(180deg, #eaf3ff 0%, #ffffff 42%, #f5f8ff 100%)",
  },

  banner: {
    background: "linear-gradient(135deg, #1e3a8a, #2563eb)",
    color: "white",
    padding: 30,
    borderRadius: 15,
    marginBottom: 30,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 24,
    overflow: "hidden",
  },

  bannerContent: {
    minWidth: 0,
    flex: 1,
  },

  bannerTitle: {
    fontSize: 32,
    fontWeight: "bold",
  },

  sectionTitle: {
    margin: "25px 0",
    fontWeight: "bold",
    color: "#111",
  },

  categoryGrid: {
    display: "flex",
    gap: 10,
    overflowX: "auto",
    paddingBottom: 10,
  },

  categoryCard: {
    padding: "10px 18px",
    borderRadius: 999,
    background: "#fff",
    cursor: "pointer",
    border: "1px solid #ddd",
    whiteSpace: "nowrap",
    transition: "0.2s",
    fontSize: 14,
    color: "#111"
  },

  activeCategory: {
    background: "#2563eb",
    color: "white",
    border: "1px solid #2563eb",
    fontWeight: "bold",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))",
    gap: 20,
  },

  productTitleRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
  },

  viewAllButton: {
    border: "1px solid #2563eb",
    background: "#fff",
    color: "#2563eb",
    padding: "9px 14px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: 700,
  },

  bestSellerGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",
    gap: 16,
    marginBottom: 30,
  },

  bestSellerCard: {
    display: "flex",
    gap: 12,
    alignItems: "center",
    background: "white",
    borderRadius: 14,
    padding: 12,
    cursor: "pointer",
    border: "1px solid #e5e7eb",
    boxShadow: "0 6px 15px rgba(0,0,0,0.05)",
  },

  bestSellerImage: {
    width: 76,
    height: 76,
    borderRadius: 12,
    objectFit: "cover",
    background: "#f8fafc",
  },

  bestSellerBody: {
    minWidth: 0,
    flex: 1,
  },

  bestSellerMeta: {
    fontSize: 11,
    color: "#64748b",
    marginBottom: 4,
  },

  bestSellerTitle: {
    margin: 0,
    color: "#111827",
    fontSize: 14,
    fontWeight: 700,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },

  bestSellerStats: {
    marginTop: 6,
    color: "grey",
    fontSize: 12,
    fontWeight: 700,
  },

  card: {
    background: "white",
    borderRadius: 16,
    overflow: "hidden",
    cursor: "pointer",
    transition: "all 0.25s ease",
    boxShadow: "0 6px 15px rgba(0,0,0,0.06)",
  },

  imageWrapper: {
    position: "relative",
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: 160,
    objectFit: "cover",
    transition: "0.4s",
  },

  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    background: "rgba(0,0,0,0.7)",
    color: "white",
    padding: "4px 9px 4px 4px",
    fontSize: 11,
    borderRadius: 999,
    display: "flex",
    alignItems: "center",
    gap: 6,
    maxWidth: "calc(100% - 20px)",
    overflow: "hidden",
    whiteSpace: "nowrap",
  },

  badgeImage: {
    width: 22,
    height: 22,
    borderRadius: "50%",
    objectFit: "cover",
    background: "#fff",
    flexShrink: 0,
  },

  cardBody: {
    padding: 14,
  },

  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
    marginBottom: 6,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },

  price: {
    color: "#f97316",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 6,
  },

  desc: {
    fontSize: 13,
    color: "#666",

    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  linkButton: {
    marginTop: 20,
    border: "none",
    background: "#2563eb",
    color: "#fff",
    padding: "12px 18px",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 700,
    boxShadow: "0 12px 24px rgba(37,99,235,0.22)",
  },
};
