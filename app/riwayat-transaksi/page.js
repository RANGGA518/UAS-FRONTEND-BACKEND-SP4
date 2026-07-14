"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import {
  cancelReasons,
  deliveryTabs,
  getFilteredTransaksi,
  getRemainingTime,
  getStatusColor,
  statusTabs,
} from "../utils/riwayatTransaksi";

export default function RiwayatTransaksi() {
  const router = useRouter();

  const [transaksi, setTransaksi] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [query, setQuery] =
    useState("");

  const [filterType, setFilterType] =
    useState("all");

  const [filterStatus, setFilterStatus] =
    useState("all");

  const [expandedOrder, setExpandedOrder] = useState(null);

  const [, setTick] =
    useState(0);

  const search = (keyword) => {
    if (!keyword.trim()) return;

    router.push(
      `/?search=${encodeURIComponent(
        keyword
      )}`
    );
  };

  const openDetailModal =
    (order) => {
      setSelectedOrder(order);
      setShowDetailModal(true);
    };

  const openCancelModal =
    (order) => {
      setSelectedOrder(order);
      setShowCancelModal(true);
    };

  const [showDetailModal,
    setShowDetailModal] =
    useState(false);

  const [showCancelModal,
    setShowCancelModal] =
    useState(false);

  const [selectedOrder,
    setSelectedOrder] =
    useState(null);

  const [cancelReason,
    setCancelReason] =
    useState("");

  const cancelOrder =
    async () => {

      if (!cancelReason) {
        alert(
          "Pilih alasan pembatalan"
        );
        return;
      }

      try {

        const res =
          await fetch(
            `http://localhost:5000/api/transaksi/${selectedOrder.id}/cancel`,
            {
              method: "PUT",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                reason:
                  cancelReason,
              }),
            }
          );

        const data =
          await res.json();

        if (
          data.success
        ) {

          alert(
            "Pesanan dibatalkan"
          );

          location.reload();
        }

      } catch (err) {

        console.log(err);
      }
    };

  useEffect(() => {
    fetch("http://localhost:5000/api/transaksi")
      .then((res) => res.json())
      .then((data) => {
        console.log("DATA API:", data); // <-- tambahkan ini
        setTransaksi(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const interval =
      setInterval(() => {
        setTick((prev) => prev + 1);
      }, 1000);

    return () =>
      clearInterval(interval);
  }, []);

  const filteredTransaksi =
    getFilteredTransaksi(
      transaksi,
      filterType,
      filterStatus
    );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f6f8",
        fontFamily: "Arial",
        padding: 20,
      }}
    >
      <Navbar
        query={query}
        setQuery={setQuery}
        onSearch={search}
      />

      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "30px 0",
        }}
      >
        <div
          style={{
            marginBottom: 30,
          }}
        >
          <h1
            style={{
              fontSize: 34,
              fontWeight: 700,
              color: "#111827",
              marginBottom: 8,
            }}
          >
            Riwayat Transaksi
          </h1>

          <p
            style={{
              color: "#6b7280",
            }}
          >
            Daftar seluruh transaksi
            yang pernah dibuat.
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              marginTop: 25,
              flexWrap: "wrap",
            }}
          >

            {/* DELIVERY */}

            {deliveryTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() =>
                  setFilterType(tab.value)
                }
                style={{
                  border: "none",
                  cursor: "pointer",
                  padding: "10px 18px",
                  borderRadius: 999,
                  fontWeight: 600,

                  background:
                    filterType === tab.value
                      ? "#2563eb"
                      : "#fff",

                  color:
                    filterType === tab.value
                      ? "#fff"
                      : "#374151",

                  boxShadow:
                    filterType === tab.value
                      ? "0 6px 16px rgba(37,99,235,.3)"
                      : "0 2px 8px rgba(0,0,0,.08)",
                }}
              >
                {tab.label}
              </button>
            ))}

            <div
              style={{
                width: 2,
                height: 28,
                background: "#d1d5db",
              }}
            />

            {/* STATUS */}

            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() =>
                  setFilterStatus(tab.value)
                }
                style={{
                  border: "none",
                  cursor: "pointer",
                  padding: "10px 18px",
                  borderRadius: 999,
                  fontWeight: 600,

                  background:
                    filterStatus === tab.value
                      ? "#16a34a"
                      : "#fff",

                  color:
                    filterStatus === tab.value
                      ? "#fff"
                      : "#374151",

                  boxShadow:
                    filterStatus === tab.value
                      ? "0 6px 16px rgba(22,163,74,.25)"
                      : "0 2px 8px rgba(0,0,0,.08)",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div
            style={{
              background: "#fff",
              padding: 30,
              borderRadius: 16,
              textAlign: "center",
            }}
          >
            Memuat data...
          </div>
        )}

        {!loading &&
          filteredTransaksi.length === 0 && (
            <div
              style={{
                background:
                  "#fff",
                padding: 40,
                borderRadius: 16,
                textAlign:
                  "center",
                color:
                  "#6b7280",
              }}
            >
              Belum ada transaksi
            </div>
          )}

        {!loading &&
          filteredTransaksi.map(
            (item) => {
              const status =
                item.status_pembayaran ||
                item.status ||
                "Menunggu Pembayaran";

              return (
                <div
                  key={item.id}
                  style={{
                    background:
                      "#fff",
                    borderRadius:
                      20,
                    padding: 24,
                    marginBottom: 18,
                    boxShadow:
                      "0 2px 12px rgba(0,0,0,.06)",
                    border:
                      "1px solid #e5e7eb",
                  }}
                >
                  <div
                    style={{
                      display:
                        "flex",
                      justifyContent:
                        "space-between",
                      alignItems:
                        "center",
                      marginBottom: 20,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          color: "#111827",
                          fontSize: 16,
                        }}
                      >
                        {new Date(
                          item.created_at
                        ).toLocaleDateString("id-ID", {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </div>

                      <div
                        style={{
                          color: "#6b7280",
                          marginTop: 4,
                          fontSize: 13,
                        }}
                      >
                        {new Date(
                          item.created_at
                        ).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {" • "}
                        {item.kode_transaksi}
                      </div>
                    </div>

                    <span
                      style={{
                        background:
                          getStatusColor(
                            status
                          ),
                        color:
                          "#fff",
                        padding:
                          "8px 14px",
                        borderRadius:
                          999,
                        fontWeight: 600,
                        fontSize: 13,
                      }}
                    >
                      {status}
                    </span>
                  </div>

                  <div
                    style={{
                      background: "#f8fafc",
                      borderRadius: 14,
                      padding: 18,
                      marginBottom: 18,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        color: "#64748b",
                        marginBottom: 6,
                      }}
                    >
                      {item.delivery_type === "pickup"
                        ? "🏪 Ambil di Toko"
                        : "🚚 Pesan Antar"}
                    </div>

                    <div
                      style={{
                        fontWeight: 700,
                        color: "#111827",
                        marginBottom: 5,
                      }}
                    >
                      {item.delivery_type === "pickup"
                        ? item.pickup_store
                        : item.alamat}
                    </div>

                    <div
                      style={{
                        fontSize: 13,
                        color: "#64748b",
                      }}
                    >
                      Pembayaran :
                      {" "}
                      <b>{item.payment_method}</b>
                    </div>

                    {item.delivery_type === "pickup" &&
                      item.pickup_deadline &&
                      status === "Menunggu Pembayaran" && (
                        <div
                          style={{
                            marginTop: 12,
                            display: "inline-block",
                            background: "#FEF3C7",
                            color: "#B45309",
                            padding: "8px 12px",
                            borderRadius: 10,
                            fontWeight: 600,
                            fontSize: 13,
                          }}
                        >
                          ⏳ Tenggat :{" "}
                          {getRemainingTime(
                            item.pickup_deadline
                          )}
                        </div>
                      )}
                  </div>

                  <div
                    style={{
                      borderTop: "1px solid #eee",
                      borderBottom: "1px solid #eee",
                      padding: "18px 0",
                    }}
                  >
                    {item.items.map((produk) => (
                      <div
                        key={produk.kode_barang}
                        style={{
                          display: "flex",
                          gap: 16,
                          marginBottom: 16,
                        }}
                      >
                        <img
                          src={`http://localhost:5000/uploads/${produk.gambar}`}
                          style={{
                            width: 80,
                            height: 80,
                            objectFit: "cover",
                            borderRadius: 12,
                            border: "1px solid #eee",
                          }}
                        />

                        <div
                          style={{
                            flex: 1,
                          }}
                        >
                          <div
                            style={{
                              fontWeight: 600,
                              color: "#111827",
                              marginBottom: 6,
                            }}
                          >
                            {produk.nama_barang}
                          </div>

                          <div
                            style={{
                              color: "#6b7280",
                              fontSize: 14,
                            }}
                          >
                            Rp{" "}
                            {Number(
                              produk.harga
                            ).toLocaleString("id-ID")}
                          </div>

                          <div
                            style={{
                              color: "#6b7280",
                              marginTop: 3,
                            }}
                          >
                            x {produk.qty}
                          </div>
                        </div>

                        <div
                          style={{
                            fontWeight: 700,
                            color: "#111827",
                          }}
                        >
                          Rp{" "}
                          {Number(
                            produk.subtotal
                          ).toLocaleString("id-ID")}
                        </div>
                      </div>
                    ))}
                  </div>

                  <hr
                    style={{
                      margin:
                        "20px 0",
                      border:
                        "1px solid #f1f5f9",
                    }}
                  />

                  <div
                    style={{
                      display:
                        "flex",
                      justifyContent:
                        "space-between",
                      alignItems:
                        "center",
                    }}
                  >
                    <span
                      style={{
                        color:
                          "#6b7280",
                      }}
                    >
                      Total
                      Pembayaran
                    </span>

                    <span
                      style={{
                        fontSize: 24,
                        fontWeight: 700,
                        color:
                          "#2563eb",
                      }}
                    >
                      Rp{" "}
                      {Number(
                        item.total
                      ).toLocaleString(
                        "id-ID"
                      )}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 10,
                      marginTop: 20,
                    }}
                  >
                    <button
                      onClick={() =>
                        openDetailModal(item)
                      }
                      style={{
                        flex: 1,
                        padding: "12px",
                        borderRadius: 12,
                        border:
                          "1px solid #2563eb",
                        background: "#fff",
                        color: "#2563eb",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Detail Transaksi
                    </button>

                    {status ===
                      "Menunggu Pembayaran" && (
                        <button
                          onClick={() =>
                            openCancelModal(item)
                          }
                          style={{
                            flex: 1,
                            padding: "12px",
                            borderRadius: 12,
                            border: "none",
                            background:
                              "#ef4444",
                            color: "#fff",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Batalkan Pesanan
                        </button>
                      )}
                  </div>
                </div>
              );
            }
          )}
      </div>
      {showDetailModal && selectedOrder && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.45)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
            backdropFilter: "blur(4px)",
          }}
        >
          <div
            style={{
              width: 650,
              maxHeight: "85vh",
              overflowY: "auto",
              background: "#fff",
              borderRadius: 20,
              padding: 25,
              boxShadow: "0 20px 60px rgba(0,0,0,.2)",
            }}
          >
            {/* HEADER */}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <div>
                <h2
                  style={{
                    margin: 0,
                    color: "#111827",
                  }}
                >
                  Detail Transaksi
                </h2>

                <div
                  style={{
                    color: "#6b7280",
                    marginTop: 5,
                  }}
                >
                  {selectedOrder.kode_transaksi}
                </div>
              </div>

              <span
                style={{
                  background: getStatusColor(
                    selectedOrder.status_pembayaran
                  ),
                  color: "#fff",
                  padding: "8px 14px",
                  borderRadius: 999,
                  fontWeight: 600,
                }}
              >
                {selectedOrder.status_pembayaran}
              </span>
            </div>

            {/* LIST PRODUK */}

            {selectedOrder.items?.map((p) => (
              <div
                key={p.kode_barang}
                style={{
                  display: "flex",
                  gap: 15,
                  alignItems: "center",
                  padding: "15px 0",
                  borderBottom: "1px solid #eee",
                }}
              >
                <img
                  src={`http://localhost:5000/uploads/${p.gambar}`}
                  style={{
                    width: 80,
                    height: 80,
                    objectFit: "cover",
                    borderRadius: 12,
                  }}
                />

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      color: "#111827",
                    }}
                  >
                    {p.nama_barang}
                  </div>

                  <div
                    style={{
                      color: "#6b7280",
                      marginTop: 4,
                    }}
                  >
                    Qty : {p.qty}
                  </div>

                  <div
                    style={{
                      marginTop: 6,
                      color: "#2563eb",
                      fontWeight: 700,
                    }}
                  >
                    Rp{" "}
                    {Number(
                      p.subtotal
                    ).toLocaleString("id-ID")}
                  </div>
                </div>
              </div>
            ))}

            {/* INFORMASI */}

            <div
              style={{
                marginTop: 25,
                background: "#f8fafc",
                padding: 18,
                borderRadius: 15,
                color: "black"
              }}
            >
              <h3
                style={{
                  marginTop: 0,
                  marginBottom: 15,
                }}
              >
                Informasi Pesanan
              </h3>

              <p>
                <b>Pengiriman :</b>{" "}
                {selectedOrder.delivery_type ===
                  "pickup"
                  ? "Ambil di Toko"
                  : "Pesan Antar"}
              </p>

              {selectedOrder.delivery_type ===
                "pickup" ? (
                <>
                  <p>
                    <b>Toko :</b>{" "}
                    {selectedOrder.pickup_store}
                  </p>

                  <p>
                    <b>Jam Ambil :</b>{" "}
                    {selectedOrder.pickup_time}
                  </p>
                </>
              ) : (
                <p>
                  <b>Alamat :</b>{" "}
                  {selectedOrder.alamat}
                </p>
              )}

              <p>
                <b>Pembayaran :</b>{" "}
                {selectedOrder.payment_method}
              </p>
            </div>

            {/* TOTAL */}

            <div
              style={{
                marginTop: 20,
                borderTop: "1px solid #eee",
                paddingTop: 20,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 8,
                  color: "black"
                }}
              >
                <span>Subtotal</span>

                <b>
                  Rp{" "}
                  {Number(
                    selectedOrder.subtotal
                  ).toLocaleString("id-ID")}
                </b>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 8,
                  color: "black"
                }}
              >
                <span>Ongkir</span>

                <b>
                  Rp{" "}
                  {Number(
                    selectedOrder.ongkir
                  ).toLocaleString("id-ID")}
                </b>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#2563eb",
                }}
              >
                <span>Total</span>

                <span>
                  Rp{" "}
                  {Number(
                    selectedOrder.total
                  ).toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <button
              onClick={() =>
                setShowDetailModal(false)
              }
              style={{
                marginTop: 25,
                width: "100%",
                padding: 14,
                border: "none",
                borderRadius: 12,
                background: "#2563eb",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {showCancelModal && selectedOrder && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.45)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            backdropFilter: "blur(4px)",
            zIndex: 9999,
          }}
        >
          <div
            style={{
              width: 500,
              background: "#fff",
              borderRadius: 20,
              padding: 25,
              boxShadow: "0 20px 60px rgba(0,0,0,.2)",
            }}
          >
            <h2
              style={{
                marginTop: 0,
                color: "#dc2626",
              }}
            >
              Batalkan Pesanan
            </h2>

            <p
              style={{
                color: "#6b7280",
                marginBottom: 25,
              }}
            >
              Pilih alasan pembatalan pesanan.
            </p>

            {cancelReasons.map((reason) => (
              <label
                key={reason}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  color: "black",
                  padding: 14,
                  marginBottom: 10,
                  border: "1px solid #e5e7eb",
                  borderRadius: 12,
                  cursor: "pointer",
                }}
              >
                <input
                  type="radio"
                  value={reason}
                  checked={
                    cancelReason === reason
                  }
                  onChange={(e) =>
                    setCancelReason(
                      e.target.value
                    )
                  }
                />

                {reason}
              </label>
            ))}

            <div
              style={{
                display: "flex",
                gap: 12,
                marginTop: 25,
              }}
            >
              <button
                onClick={() =>
                  setShowCancelModal(false)
                }
                style={{
                  flex: 1,
                  padding: 14,
                  borderRadius: 12,
                  border: "1px solid #d1d5db",
                  background: "#fff",
                  cursor: "pointer",
                  color: "black"
                }}
              >
                Kembali
              </button>

              <button
                onClick={cancelOrder}
                style={{
                  flex: 1,
                  padding: 14,
                  border: "none",
                  borderRadius: 12,
                  background: "#dc2626",
                  color: "#fff",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Batalkan Pesanan
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
