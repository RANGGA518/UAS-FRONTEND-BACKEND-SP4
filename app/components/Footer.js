"use client";

export default function Footer() {
  return (
    <div style={styles.footer}>
      <div style={styles.footerContainer}>
        <div>
          <h3 style={styles.footerTitle}>
            {"\u{1F6D2}"} Mini Market
          </h3>
          <p style={styles.footerText}>
            Menyediakan kebutuhan harian dengan harga terbaik.
          </p>
        </div>

        <div>
          <h4 style={styles.footerSubtitle}>Menu</h4>
          <p style={styles.footerLink}>Home</p>
          <p style={styles.footerLink}>Kategori</p>
          <p style={styles.footerLink}>Produk</p>
        </div>

        <div>
          <h4 style={styles.footerSubtitle}>Kontak</h4>
          <p style={styles.footerText}>Email: minimarket@email.com</p>
          <p style={styles.footerText}>Telp: 0812-3456-7890</p>
        </div>
      </div>

      <div style={styles.footerBottom}>
        {"\u00A9"} {new Date().getFullYear()} Mini Market. All rights reserved.
      </div>
    </div>
  );
}

const styles = {
  footer: {
    marginTop: 50,
    background: "#111",
    color: "white",
    padding: "40px 20px 20px",
    borderRadius: 12,
  },

  footerContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
    gap: 30,
  },

  footerTitle: {
    marginBottom: 10,
  },

  footerSubtitle: {
    marginBottom: 10,
    fontSize: 16,
  },

  footerText: {
    fontSize: 14,
    color: "#ccc",
  },

  footerLink: {
    fontSize: 14,
    color: "#ccc",
    cursor: "pointer",
    marginBottom: 5,
  },

  footerBottom: {
    marginTop: 30,
    borderTop: "1px solid #333",
    paddingTop: 15,
    textAlign: "center",
    fontSize: 13,
    color: "#aaa",
  },
};
