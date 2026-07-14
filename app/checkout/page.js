"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import EmptyCart from "./components/EmptyCart";
import SelectionSummary from "./components/SelectionSummary";
import {
  getOngkir,
  getSelectedProducts,
  getSubtotal,
  getTotal,
  pickupTimes,
  stores,
} from "../utils/checkout";

export default function Checkout() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const [cart, setCart] = useState([]);

  const [selectedItems, setSelectedItems] =
    useState([]);

  const [deliveryMethod, setDeliveryMethod] =
    useState("");

  const [deliveryCost, setDeliveryCost] =
    useState(0);

  const [deliveryTime, setDeliveryTime] =
    useState("");

  const [
    selectedDeliveryType,
    setSelectedDeliveryType,
  ] = useState("");

  const [deliveryAddress, setDeliveryAddress] =
    useState("");

  const [recipientName, setRecipientName] =
  useState("");

const [recipientPhone, setRecipientPhone] =
  useState("");

  const [showStoreModal, setShowStoreModal] =
    useState(false);

  const [showTimeModal, setShowTimeModal] =
    useState(false);

  const [selectedStore, setSelectedStore] =
    useState(null);

  const [selectedTime, setSelectedTime] =
    useState("");

  const [paymentMethod, setPaymentMethod] =
    useState("");

  // State sementara untuk modal
  const [tempStore, setTempStore] =
    useState(null);

  const [tempTime, setTempTime] =
    useState("");

  const [isCheckingOut, setIsCheckingOut] =
    useState(false);

  // Load keranjang dari localStorage
  useEffect(() => {
    const loadCartFromStorage = () => {
      const savedCart = localStorage.getItem("cart");

      if (savedCart) {
        try {
          const parsed = JSON.parse(savedCart) || [];

          // remove any selected ids that no longer exist in the cart
          setSelectedItems((prev) =>
            prev.filter((id) =>
              parsed.some((p) => p.kode_barang === id)
            )
          );

          setCart(parsed);
        } catch (error) {
          console.error("Gagal membaca data cart:", error);
          setCart([]);
          setSelectedItems([]);
        }
      } else {
        setCart([]);
        setSelectedItems([]);
      }
    };

    // initial load
    loadCartFromStorage();

    // listen for cart updates from other pages/components
    const onCartUpdated = () => loadCartFromStorage();

    window.addEventListener("cartUpdated", onCartUpdated);

    // also listen to storage events (in case another tab changed the cart)
    const onStorage = (e) => {
      if (e.key === "cart") loadCartFromStorage();
    };

    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("cartUpdated", onCartUpdated);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // Keranjang kosong
  if (cart.length === 0) {
    return (
      <EmptyCart
        query={query}
        setQuery={setQuery}
        pageStyle={styles.page}
      />
    );
  }

  // Produk yang dipilih
  const selectedProducts =
    getSelectedProducts(
      cart,
      selectedItems
    );

  // Subtotal
  const subtotal = getSubtotal(
    selectedProducts
  );

  // Ongkir
  const ongkir = getOngkir(
    selectedDeliveryType,
    deliveryCost
  );

  // Total
  const total = getTotal(
    subtotal,
    ongkir
  );

  const updateQty = (
    kodeBarang,
    action
  ) => {
    const updatedCart = cart.map(
      (item) => {
        if (
          item.kode_barang ===
          kodeBarang
        ) {
          const newQty =
            action === "plus"
              ? Math.min(Number(item.stok), item.qty + 1)
              : Math.max(
                1,
                item.qty - 1
              );

          return {
            ...item,
            qty: newQty,
          };
        }

        return item;
      }
    );

    setCart(updatedCart);

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );
  };

  const removeItem = (
    kodeBarang
  ) => {
    const updatedCart =
      cart.filter(
        (item) =>
          item.kode_barang !==
          kodeBarang
      );

    setCart(updatedCart);

    // hapus juga dari item yang dicentang
    setSelectedItems(
      selectedItems.filter(
        (id) => id !== kodeBarang
      )
    );

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );
  };

  const removeSelectedItems = () => {
    const updatedCart = cart.filter(
      (item) =>
        !selectedItems.includes(
          item.kode_barang
        )
    );

    setCart(updatedCart);

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );

    setSelectedItems([]);
  };

  const isCheckoutDisabled =
    selectedProducts.length === 0 ||
    !paymentMethod ||
    !selectedDeliveryType ||

    (
      selectedDeliveryType ===
      "pickup" &&
      (
        !selectedStore ||
        !selectedTime
      )
    ) ||

    (
  selectedDeliveryType ===
  "delivery" &&
  (
    !recipientName.trim() ||
    !recipientPhone.trim() ||
    !deliveryAddress.trim()
  )
)

    // disable checkout if any selected product has insufficient stock
    selectedProducts.some(
      (p) => Number(p.stok) < Number(p.qty)
    );
    

  return (
    <div style={styles.page}>
      <Navbar
        query={query}
        setQuery={setQuery}
        onSearch={() => { }}
      />

      <h1 style={styles.heading}>
        Keranjang Belanja
      </h1>

      <div style={styles.wrapper}>
        {/* LIST PRODUK */}
        <div style={styles.left}>

          {/* TIPE PEMESANAN */}
          <div style={styles.deliveryCard}>
            <div style={styles.sectionTitle}>
              Tipe Pemesanan
            </div>

            {/* AMBIL TOKO */}
            <div
              style={{
                ...styles.deliveryOption,
                border:
                  selectedDeliveryType === "pickup"
                    ? "2px solid #2563eb"
                    : "1px solid #e5e7eb",
              }}
              onClick={() => {
                setSelectedDeliveryType("pickup");
                setDeliveryAddress("");
                setRecipientName("");
setRecipientPhone("");
                setDeliveryCost(0);
                setShowStoreModal(true);
              }}
            >
              <div>
                <div style={styles.optionTitle}>
                  🏪 Ambil di Toko
                </div>

                <div style={styles.optionSub}>
                  Gratis Ongkir
                </div>
              </div>
            </div>

            {/* PESAN ANTAR */}
            <div
              style={{
                ...styles.deliveryOption,
                marginTop: 12,
                border:
                  selectedDeliveryType === "delivery"
                    ? "2px solid #2563eb"
                    : "1px solid #e5e7eb",
              }}
              onClick={() => {
                setSelectedDeliveryType("delivery");
                // clear any pickup-specific selection
                setSelectedStore(null);
                setSelectedTime("");
              }}
            >
              <div>
                <div style={styles.optionTitle}>
                  🚚 Pesan Antar
                </div>

                <div style={styles.optionSub}>
                  Barang dikirim ke alamat tujuan
                </div>
              </div>
            </div>

            {/* FORM PESAN ANTAR */}
            {selectedDeliveryType ===
              "delivery" && (
                <>
                <div
  style={{
    marginTop: 16,
    fontSize: 16,
    fontWeight: "700",
    color: "#4b5563",
  }}
>
  Nama Penerima
</div>

<input
  type="text"
  value={recipientName}
  onChange={(e) =>
    setRecipientName(e.target.value)
  }
  placeholder="Masukkan nama penerima"
  style={styles.textInput}
/>

<div
  style={{
    marginTop: 16,
    fontSize: 16,
    fontWeight: "700",
    color: "#4b5563",
  }}
>
  Nomor Telepon
</div>

<input
  type="tel"
  value={recipientPhone}
  onChange={(e) =>
    setRecipientPhone(e.target.value)
  }
  placeholder="Contoh: 081234567890"
  style={styles.textInput}
/>
                  <div
                    style={{
                      marginTop: 20,
                      fontSize: 16,
                      fontWeight: "700",
                      color: "#4b5563",
                    }}
                  >
                    Pilih Ongkir
                  </div>

                  <select
                    value={deliveryCost}
                    onChange={(e) =>
                      setDeliveryCost(
                        Number(e.target.value)
                      )
                    }
                    style={styles.selectInput}
                  >
                    <option value={2500}>
                      Reguler - Rp 2.500
                    </option>

                    <option value={3000}>
                      Express - Rp 3.000
                    </option>

                    <option value={3500}>
                      Same Day - Rp 3.500
                    </option>
                  </select>

                  <div
                    style={{
                      marginTop: 16,
                      fontSize: 16,
                      fontWeight: "700",
                      color: "#4b5563",
                    }}
                  >
                    Alamat Pengiriman
                  </div>

                  <textarea
                    value={deliveryAddress}
                    onChange={(e) =>
                      setDeliveryAddress(
                        e.target.value
                      )
                    }
                    placeholder="Masukkan alamat lengkap"
                    style={styles.addressInput}
                  />
                </>
              )}

            {/* INFO PICKUP */}
            {selectedDeliveryType ===
              "pickup" &&
              selectedStore && (
                <div style={styles.storeInfo}>
                  <div
                    style={{
                      fontWeight: 700,
                    }}
                  >
                    {selectedStore.nama}
                  </div>

                  <div>
                    {selectedStore.alamat}
                  </div>

                  <div
                    style={{
                      marginTop: 8,
                      color: "#2563eb",
                    }}
                  >
                    {selectedTime}
                  </div>
                </div>
              )}
          </div>

          {/* HEADER KERANJANG */}
          <div style={styles.cartHeader}></div>
          <div style={styles.cartHeader}>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontWeight: 600,
                color: "#374151",
              }}
            >
              <input
                type="checkbox"
                checked={
                  cart.length > 0 &&
                  selectedItems.length ===
                  cart.length
                }
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedItems(
                      cart.map(
                        (item) =>
                          item.kode_barang
                      )
                    );
                  } else {
                    setSelectedItems([]);
                  }
                }}
              />

              Pilih Semua ({cart.length})
            </label>

            {selectedItems.length > 0 && (
              <span
                onClick={removeSelectedItems}
                style={{
                  color: "#ef4444",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Hapus ({selectedItems.length})
              </span>
            )}
          </div>

          {cart.map((item) => (
            <div
              key={item.kode_barang}
              style={styles.productCard}
            >
              <input
                type="checkbox"
                checked={selectedItems.includes(
                  item.kode_barang
                )}
                disabled={Number(item.stok) <= 0}
                onChange={() => {
                  if (
                    selectedItems.includes(
                      item.kode_barang
                    )
                  ) {
                    setSelectedItems(
                      selectedItems.filter(
                        (id) =>
                          id !==
                          item.kode_barang
                      )
                    );
                  } else {
                    setSelectedItems([
                      ...selectedItems,
                      item.kode_barang,
                    ]);
                  }
                }}
                style={{
                  width: 18,
                  height: 18,
                  cursor: Number(item.stok) <= 0 ? "not-allowed" : "pointer",
                  opacity: Number(item.stok) <= 0 ? 0.5 : 1,
                }}
              />

              <img
                src={`/uploads/${item.gambar}`}
                alt={item.nama_barang}
                style={styles.image}
              />

              <div style={styles.info}>
                <h3
                  style={styles.productName}
                >
                  {item.nama_barang}
                </h3>

                <div style={styles.price}>
                  Rp{" "}
                  {Number(
                    item.harga
                  ).toLocaleString("id-ID")}
                </div>

                {Number(item.stok) <= 0 && (
                  <div style={{
                    color: "#ef4444",
                    fontWeight: 700,
                    marginTop: 6,
                  }}>
                    Stok Kosong
                  </div>
                )}

                <div
                  style={{
                    color: "#6b7280",
                    marginTop: 6,
                    fontSize: 14,
                  }}
                >
                  Subtotal: Rp{" "}
                  {(
                    Number(item.harga) *
                    Number(item.qty)
                  ).toLocaleString("id-ID")}
                </div>

                <button
                  onClick={() =>
                    removeItem(
                      item.kode_barang
                    )
                  }
                  style={{
                    marginTop: 12,
                    background: "none",
                    border: "none",
                    color: "#ef4444",
                    cursor: "pointer",
                    fontWeight: 600,
                    padding: 0,
                  }}
                >
                  Hapus
                </button>
              </div>

              <div style={styles.qtyWrapper}>
                <button
                  style={{
                    ...styles.qtyBtn,
                    opacity: item.qty <= 1 ? 0.5 : 1,
                    cursor: item.qty <= 1 ? "not-allowed" : "pointer",
                  }}
                  disabled={item.qty <= 1}
                  onClick={() =>
                    updateQty(
                      item.kode_barang,
                      "minus"
                    )
                  }
                >
                  −
                </button>

                <span
                  style={styles.qtyValue}
                >
                  {item.qty}
                </span>

                <button
                  style={{
                    ...styles.qtyBtn,
                    opacity: item.qty >= Number(item.stok) ? 0.5 : 1,
                    cursor: item.qty >= Number(item.stok) ? "not-allowed" : "pointer",
                  }}
                  disabled={item.qty >= Number(item.stok)}
                  onClick={() =>
                    updateQty(
                      item.kode_barang,
                      "plus"
                    )
                  }
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* RINGKASAN */}
        <div style={styles.right}>
          <div style={styles.summaryCard}>
            <h2 style={styles.summaryTitle}>
              Ringkasan Belanja
            </h2>

            <div style={styles.row}>
              <span>
                Produk ({selectedProducts.length})
              </span>

              <span>
                Rp{" "}
                {subtotal.toLocaleString(
                  "id-ID"
                )}
              </span>
            </div>

            <div style={styles.row}>
              <span>Ongkir</span>

              <span>
                {selectedDeliveryType ===
                  "delivery"
                  ? `Rp ${ongkir.toLocaleString(
                    "id-ID"
                  )}`
                  : "-"}
              </span>
            </div>

            <div style={styles.row}>
              <span>Diskon</span>
              <span>Rp 0</span>
            </div>

            <div
              style={{
                marginTop: 20,
                marginBottom: 20,
              }}
            >
              {selectedProducts.some(p => Number(p.stok) < Number(p.qty)) && (
                <div style={{
                  background: '#fee2e2',
                  color: '#991b1b',
                  padding: 10,
                  borderRadius: 8,
                  marginBottom: 12,
                  fontWeight: 700,
                  fontSize: 13,
                  border: '1px solid #dc2626',
                }}>
                  ⚠️ Beberapa produk stok tidak mencukupi. Harap kurangi kuantitas.
                </div>
              )}

              <div
                style={{
                  marginBottom: 8,
                  fontWeight: 700,
                  color: "#111827",
                }}
              >
                Metode Pembayaran
              </div>

              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value
                  )
                }
                style={styles.paymentSelect}
              >
                <option value="">
                  Pilih Metode Pembayaran
                </option>

                <option value="BCA">
                  Transfer BCA
                </option>

                <option value="BRI">
                  Transfer BRI
                </option>

                <option value="Mandiri">
                  Transfer Mandiri
                </option>

                <option value="Dana">
                  Dana
                </option>

                <option value="OVO">
                  OVO
                </option>

                <option value="Gopay">
                  Gopay
                </option>

                {selectedDeliveryType ===
                  "delivery" && (
                    <option value="COD">
                      COD (Bayar di Tempat)
                    </option>
                  )}
              </select>
            </div>

            <hr
              style={styles.divider}
            />

            <div style={styles.totalRow}>
              <span>
                Total Pembayaran
              </span>

              <span>
                Rp{" "}
                {total.toLocaleString(
                  "id-ID"
                )}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 12,
                marginTop: 24,
              }}
            >
              <button
                style={styles.cancelBtn}
                onClick={() => {
                  setSelectedItems([]);
                  setPaymentMethod("");

                  setSelectedDeliveryType("");

                  setSelectedStore(null);
                  setSelectedTime("");

                  setRecipientName("");
setRecipientPhone("");

                  setDeliveryAddress("");

                  setDeliveryCost(0);
                }}
              >
                Batal
              </button>

              <button
                disabled={isCheckoutDisabled}
                style={{
                  ...styles.checkoutBtn,
                  ...(isCheckoutDisabled ? styles.checkoutBtnDisabled : {}),
                  opacity: isCheckoutDisabled ? 0.6 : 1,
                }}
                onClick={async () => {
                  setIsCheckingOut(true);
                  try {
                    const response =
                      await fetch(
                        "http://localhost:5000/api/transaksi/checkout",
                        {
                          method: "POST",
                          headers: {
                            "Content-Type":
                              "application/json",
                          },
                          body: JSON.stringify({
                            items: selectedProducts,

                            delivery_type:
                              selectedDeliveryType,

                            recipient_name:
  recipientName,

recipient_phone:
  recipientPhone,

                            alamat:
                              deliveryAddress,

                            pickup_store:
                              selectedStore?.nama,

                            pickup_time:
                              selectedTime,

                            payment_method:
                              paymentMethod,

                            subtotal,
                            ongkir,
                            total,
                          }),
                        }
                      );

                    const data =
                      await response.json();

                    if (data.success) {
  alert("Pesanan berhasil dibuat");

  // Ambil isi cart sekarang
  const cart =
    JSON.parse(localStorage.getItem("cart")) || [];

  // Sisakan barang yang TIDAK di-checkout
  const updatedCart = cart.filter(
    (cartItem) =>
      !selectedProducts.some(
        (selected) =>
          selected.kode_barang ===
          cartItem.kode_barang
      )
  );

  // Simpan kembali
  localStorage.setItem(
    "cart",
    JSON.stringify(updatedCart)
  );

  // Update state agar icon cart langsung berubah
  setCart(updatedCart);

  router.push("/riwayat-transaksi");
}
                    
                    else {
                      alert(
                        data.message || "Terjadi kesalahan saat membuat pesanan"
                      );
                    }
                  } catch (error) {
                    console.error(error);

                    alert(
                      "Terjadi kesalahan saat membuat pesanan"
                    );
                  } finally {
                    setIsCheckingOut(false);
                  }
                }}
              >
                {isCheckingOut ? "Memproses..." : "Beli Sekarang"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showStoreModal && (
        <div style={styles.modalOverlay}>
          <div
            style={{
              ...styles.modalBox,
              maxWidth: 700,
            }}
          >
            {/* HEADER */}
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                Tipe Pemesanan
              </h2>
            </div>

            {/* PILIH TIPE */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 24,
              }}
            >
              {/* PESAN ANTAR */}
              <div
                onClick={() => {
                  setSelectedDeliveryType(
                    "delivery"
                  );
                  setShowStoreModal(false);
                }}
                style={{
                  border:
                    selectedDeliveryType ===
                      "delivery"
                      ? "2px solid #2563eb"
                      : "1px solid #d1d5db",
                  borderRadius: 16,
                  padding: 20,
                  cursor: "pointer",
                  background:
                    selectedDeliveryType ===
                      "delivery"
                      ? "#eff6ff"
                      : "#fff",
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 18,
                    color: "#111827",
                  }}
                >
                  🚚 Pesan Antar
                </div>

                <div
                  style={{
                    marginTop: 10,
                    color: "#6b7280",
                  }}
                >
                  Ongkir mulai Rp 10.000
                </div>

                <div
                  style={{
                    marginTop: 6,
                    color: "#6b7280",
                  }}
                >
                  Barang dikirim ke alamat
                  tujuan
                </div>
              </div>

              {/* AMBIL TOKO */}
              <div
                style={{
                  border: "2px solid #2563eb",
                  borderRadius: 16,
                  padding: 20,
                  background: "#eff6ff",
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 18,
                    color: "#111827",
                  }}
                >
                  🏪 Ambil di Toko
                </div>

                <div
                  style={{
                    marginTop: 10,
                    color: "#6b7280",
                  }}
                >
                  Gratis Ongkir
                </div>

                <div
                  style={{
                    marginTop: 6,
                    color: "#6b7280",
                  }}
                >
                  Ambil pesanan di toko
                  terdekat
                </div>
              </div>
            </div>

            <div
              style={{
                fontWeight: 700,
                fontSize: 18,
                marginBottom: 16,
                color: "#111827",
              }}
            >
              Pilih Toko Pengambilan
            </div>

            {/* LIST TOKO */}
            {stores.map((store) => (
              <div
                key={store.id}
                style={{
                  ...styles.storeCard,
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: 10,
                }}
                onClick={() => {
                  setTempStore(store);
                  setShowTimeModal(true);
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    color: "#111827",
                    fontSize: 15,
                  }}
                >
                  {store.nama}
                </div>

                <div
                  style={{
                    fontSize: 14,
                    color: "#6b7280",
                    lineHeight: 1.5,
                  }}
                >
                  {store.alamat}
                </div>

                <div
                  style={{
                    color: "#2563eb",
                    fontWeight: 600,
                    fontSize: 14,
                    background: "#eff6ff",
                    padding: "6px 12px",
                    borderRadius: 999,
                  }}
                >
                  📍 {store.jarak}
                </div>
              </div>
            ))}

            {/* FOOTER BUTTON */}
            <div
              style={{
                display: "flex",
                gap: 12,
                marginTop: 24,
              }}
            >
              <button
                style={{
                  flex: 1,
                  height: 50,
                  borderRadius: 14,
                  border: "1px solid #d1d5db",
                  background: "#fff",
                  cursor: "pointer",
                  fontWeight: 600,
                  color: "black",
                }}
                onClick={() => {
                  setShowStoreModal(false);
                  setTempStore(null);
                  setTempTime("");
                }}
              >
                Batal
              </button>

              <button
                disabled={
                  !tempStore || !tempTime
                }
                style={{
                  flex: 1,
                  height: 50,
                  borderRadius: 14,
                  border: "none",
                  background:
                    !tempStore || !tempTime
                      ? "#cbd5e1"
                      : "#2563eb",
                  color: "#fff",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
                onClick={() => {
                  setSelectedStore(tempStore);
                  setSelectedTime(tempTime);

                  setDeliveryMethod("pickup");
                  setDeliveryCost(0);

                  setShowStoreModal(false);
                }}
              >
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}

      {showTimeModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalBox}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                Pilih Waktu Pengambilan
              </h2>

              <button
                style={styles.closeModalBtn}
                onClick={() =>
                  setShowTimeModal(false)
                }
              >
                ✕
              </button>
            </div>

            {pickupTimes.map((time) => (
              <div
                key={time}
                style={styles.timeCard}
                onClick={() => {
                  setTempTime(time);

                  setShowTimeModal(false);

                  setShowStoreModal(true);
                }}
              >
                {time}
              </div>
            ))}
          </div>
        </div>
      )}

      <SelectionSummary
        tempStore={tempStore}
        tempTime={tempTime}
      />
      <Footer />
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f4f6",
    padding: "24px 40px",
    fontFamily:
      "Inter, Arial, sans-serif",
  },

  heading: {
    color: "#111827",
    marginBottom: 24,
    fontSize: 32,
    fontWeight: 700,
  },

  wrapper: {
    display: "grid",
    gridTemplateColumns: "1fr 400px",
    gap: 24,
    alignItems: "start",
  },

  left: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },

  deliveryCard: {
    background: "#fff",
    borderRadius: 18,
    padding: 22,
    marginBottom: 20,
    border: "1px solid #e5e7eb",
    boxShadow:
      "0 4px 16px rgba(0,0,0,.05)",
  },

  deliveryTypeWrapper: {
    display: "grid",
    gridTemplateColumns:
      "1fr 1fr",
    gap: 16,
    marginBottom: 24,
  },

  deliveryTypeBtn: {
    height: 62,
    borderRadius: 14,
    border:
      "1px solid #dbe3f0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 18,
  },

  deliveryOption: {
    background: "#fff",
    borderRadius: 16,
    padding: 18,
    cursor: "pointer",
    transition: "all .2s ease",
  },

  optionTitle: {
    fontSize: 17,
    fontWeight: 700,
    color: "#111827",
  },

  optionSub: {
    marginTop: 4,
    color: "#6b7280",
    fontSize: 14,
    color: "black",
  },

  selectInput: {
    width: "100%",
    marginTop: 10,
    padding: 14,
    borderRadius: 12,
    border: "1px solid #d1d5db",
    fontSize: 14,
    color: "black",
  },

  addressInput: {
    width: "100%",
    minHeight: 120,
    marginTop: 10,
    padding: 14,
    borderRadius: 12,
    border: "1px solid #d1d5db",
    resize: "vertical",
    fontSize: 14,
    color: "black",
  },

  storeInfo: {
    marginTop: 16,
    padding: 14,
    background: "#eff6ff",
    borderRadius: 12,
    color: "#1e3a8a",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#4b5563",
    marginBottom: 12,
  },

  pickupBox: {
    border: "1px solid #d1d5db",
    borderRadius: 14,
    padding: 20,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    cursor: "pointer",
  },

  pickupLeft: {
    display: "flex",
    alignItems: "center",
    gap: 14,
  },

  pickupIcon: {
    fontSize: 30,
  },

  pickupTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },

  pickupSub: {
    fontSize: 15,
    color: "#6b7280",
    marginTop: 4,
  },

  arrow: {
    fontSize: 40,
    color: "#6b7280",
  },

  storeBox: {
    background: "#eaf3fb",
    borderRadius: 14,
    padding: 18,
    display: "flex",
    gap: 14,
    alignItems: "flex-start",
  },

  storeName: {
    fontWeight: "700",
    fontSize: 18,
    color: "#111827",
    marginBottom: 6,
  },

  storeAddress: {
    color: "#374151",
    fontSize: 15,
    lineHeight: 1.5,
  },

  infoBox: {
    marginTop: 18,
    border: "1px solid #fb923c",
    background: "#fff7ed",
    borderRadius: 14,
    padding: 18,
  },

  infoText: {
    color: "#374151",
    fontSize: 15,
    marginBottom: 6,
  },

  infoLink: {
    color: "#ea580c",
    fontWeight: "700",
    cursor: "pointer",
  },

  cartHeader: {
    background: "#fff",
    borderRadius: 18,
    padding: "18px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "1px solid #e5e7eb",
    boxShadow:
      "0 2px 12px rgba(15,23,42,.04)",
  },

  productCard: {
    background: "#fff",
    borderRadius: 20,
    padding: 20,
    display: "flex",
    alignItems: "center",
    gap: 20,
    border: "1px solid #e5e7eb",
    boxShadow:
      "0 4px 20px rgba(15,23,42,.05)",
    transition: "all .2s ease",
  },

  image: {
    width: 110,
    height: 110,
    objectFit: "contain",
    background: "#fafafa",
    borderRadius: 14,
    padding: 8,
    border: "1px solid #f1f5f9",
  },

  info: {
    flex: 1,
  },

  textInput: {
  width: "100%",
  marginTop: 10,
  padding: 14,
  borderRadius: 12,
  border: "1px solid #d1d5db",
  fontSize: 14,
  color: "#111827",
  background: "#fff",
},

  productName: {
    color: "#111827",
    fontSize: 18,
    fontWeight: 600,
    marginBottom: 8,
    lineHeight: 1.4,
  },

  price: {
    color: "#2563eb",
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 6,
  },

  qty: {
    color: "#6b7280",
    fontSize: 14,
  },

  qtyWrapper: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    background: "#f8fafc",
    padding: "8px 12px",
    borderRadius: 999,
  },

  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: "50%",
    border: "1px solid #dbeafe",
    background: "#fff",
    color: "#2563eb",
    fontSize: 20,
    fontWeight: 700,
    cursor: "pointer",
  },

  qtyValue: {
    minWidth: 24,
    textAlign: "center",
    fontSize: 16,
    fontWeight: 600,
    color: "#111827",
  },

  right: {
    position: "sticky",
    top: 24,
  },

  summaryCard: {
    background: "#fff",
    borderRadius: 20,
    padding: 24,
    border: "1px solid #e5e7eb",
    boxShadow:
      "0 4px 20px rgba(15,23,42,.05)",
  },

  summaryTitle: {
    fontSize: 22,
    fontWeight: 700,
    color: "#111827",
    marginBottom: 24,
  },

  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    fontSize: 15,
    color: "#4b5563",
  },

  divider: {
    border: "none",
    borderTop: "1px solid #e5e7eb",
    margin: "20px 0",
  },

  totalRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 20,
    fontWeight: 700,
    color: "#111827",
  },

  checkoutBtn: {
    width: 140,
    height: 42,
    border: "none",
    borderRadius: 10,
    background: "#2563eb",
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    transition: "all .2s ease",
  },

  checkoutBtnDisabled: {
    background: "#cbd5e1",
    cursor: "not-allowed",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    background:
      "rgba(15,23,42,.45)",
    backdropFilter: "blur(10px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 99999,
  },

  modalBox: {
    width: "90%",
    maxWidth: 650,
    background: "#fff",
    borderRadius: 24,
    padding: 28,
    boxShadow:
      "0 20px 60px rgba(0,0,0,.2)",
    maxHeight: "80vh",
    overflowY: "auto",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  modalTitle: {
    margin: 0,
    color: "#111827",
    fontSize: 24,
    fontWeight: 700,
  },

  closeModalBtn: {
    border: "none",
    background: "#f3f4f6",
    width: 40,
    height: 40,
    borderRadius: "50%",
    cursor: "pointer",
    fontSize: 18,
  },

  storeCard: {
    padding: 18,
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    marginBottom: 12,
    cursor: "pointer",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    transition: ".2s",
  },

  timeCard: {
    padding: 18,
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    marginBottom: 10,
    cursor: "pointer",
    fontWeight: 600,
    color: "#111827",
    transition: ".2s",
  },

  paymentSelect: {
    width: "100%",
    height: 48,
    borderRadius: 12,
    border: "1px solid #d1d5db",
    padding: "0 14px",
    fontSize: 14,
    color: "#111827",
    background: "#fff",
  },

  cancelBtn: {
    width: 140,
    height: 42,
    borderRadius: 10,
    border: "1px solid #d1d5db",
    background: "#fff",
    color: "#111827",
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
  },
};

  
