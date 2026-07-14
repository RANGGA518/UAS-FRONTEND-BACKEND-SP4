"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";

export default function CategoryProducts() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryId = Number(params.id);
  const categoryName = searchParams.get("nama") || "Kategori";

  const [query, setQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  function search(keyword) {
    setQuery(keyword);

    if (!keyword.trim()) {
      setFilteredProducts(products);
      return;
    }

    setFilteredProducts(
      products.filter((product) =>
        product.nama_barang
          .toLowerCase()
          .includes(keyword.toLowerCase())
      )
    );
  }

  useEffect(() => {
    let isActive = true;

    async function fetchProducts() {
      try {
        const res = await fetch("/api/produk");
        const data = await res.json();
        const categoryProducts = data.filter(
          (product) => product.kategori_id === categoryId
        );

        if (!isActive) return;

        setProducts(categoryProducts);
        setFilteredProducts(categoryProducts);
      } catch (err) {
        console.log(err);

        if (!isActive) return;

        setProducts([]);
        setFilteredProducts([]);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      isActive = false;
    };
  }, [categoryId]);

  return (
    <div style={styles.page}>
      <Navbar
        query={query}
        setQuery={setQuery}
        onSearch={search}
      />

      <div style={styles.header}>
        <div>
          <div style={styles.eyebrow}>Kategori Produk</div>
          <h1 style={styles.title}>{categoryName}</h1>
          <p style={styles.subtitle}>
            Semua produk yang tersedia dalam kategori ini.
          </p>
        </div>

        <button
          type="button"
          style={styles.backButton}
          onClick={() => router.push("/")}
        >
          Kembali
        </button>
      </div>

      {loading ? (
        <p>Loading produk...</p>
      ) : filteredProducts.length === 0 ? (
        <p>Tidak ada produk pada kategori ini</p>
      ) : (
        <div style={styles.grid}>
          {filteredProducts.map((p) => (
            <div
              key={p.kode_barang}
              style={styles.card}
              onClick={() => router.push(`/product/${p.kode_barang}`)}
            >
              <div style={styles.imageWrapper}>
                <img
                  src={`/uploads/${p.gambar}`}
                  alt={p.nama_barang}
                  style={styles.image}
                />

                <div style={styles.badge}>
                  {p.nama_kategori || "Produk"}
                </div>
              </div>

              <div style={styles.cardBody}>
                <h3 style={styles.productTitle} title={p.nama_barang}>
                  {p.nama_barang}
                </h3>

                <p style={styles.price}>
                  Rp {Math.round(p.harga).toLocaleString("id-ID")}
                </p>

                <p style={styles.desc}>{p.deskripsi}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <Footer />
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    fontFamily: "Arial",
    padding: 20,
    background:
      "linear-gradient(180deg, #eaf3ff 0%, #ffffff 42%, #f5f8ff 100%)",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    margin: "28px 0",
    padding: 24,
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    boxShadow: "0 10px 24px rgba(15,23,42,0.05)",
  },

  eyebrow: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 6,
  },

  title: {
    margin: 0,
    color: "#111827",
    fontSize: 30,
    fontWeight: 800,
  },

  subtitle: {
    margin: "8px 0 0",
    color: "#64748b",
  },

  backButton: {
    border: "1px solid #2563eb",
    background: "#fff",
    color: "#2563eb",
    padding: "10px 16px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: 700,
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))",
    gap: 20,
    marginBottom: 30,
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
  },

  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    background: "rgba(0,0,0,0.7)",
    color: "white",
    padding: "4px 10px",
    fontSize: 11,
    borderRadius: 999,
  },

  cardBody: {
    padding: 14,
  },

  productTitle: {
    fontSize: 15,
    fontWeight: 600,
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
};
