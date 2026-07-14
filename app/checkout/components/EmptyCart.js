import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";

export default function EmptyCart({
  query,
  setQuery,
  pageStyle,
}) {
  return (
    <div style={pageStyle}>
      <Navbar
        query={query}
        setQuery={setQuery}
        onSearch={() => { }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          minHeight: "60vh",
          color: "#374151",
        }}
      >
        <h2>
          Keranjang Belanja Kosong
        </h2>

        <p>
          Belum ada produk yang
          ditambahkan ke keranjang.
        </p>
      </div>

      <Footer />
    </div>
  );
}
