"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function Navbar({
  query,
  setQuery,
  onSearch,
}) {

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] =
  useState(0);

  const [showLogin, setShowLogin] =
    useState(false);

  const [showRegister, setShowRegister] =
    useState(false);

  const [usernameInput, setUsernameInput] =
    useState("");

  const [emailInput, setEmailInput] =
    useState("");

  const [passwordInput, setPasswordInput] =
    useState("");

 useEffect(() => {
  const loadData = () => {
    const userData =
      localStorage.getItem("user");

    if (userData) {
      setUser(JSON.parse(userData));

      const cart =
        JSON.parse(
          localStorage.getItem("cart")
        ) || [];

      setCartCount(cart.length);
    } else {
      setUser(null);
      setCartCount(0);
    }
  };

  loadData();

  window.addEventListener(
    "cartUpdated",
    loadData
  );

  return () => {
    window.removeEventListener(
      "cartUpdated",
      loadData
    );
  };
}, []);

  const handleSearch = () => {
    onSearch(query);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      onSearch(query);
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setUser(null);
  };

  const login = async () => {
    try {
      const res = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: usernameInput,
            password: passwordInput,
          }),
        }
      );

      const data = await res.json();

      if (data.success) {
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        if (data.token) {
          localStorage.setItem(
            "token",
            data.token
          );
        }

        setUser(data.user);
        showToast(
          "Anda berhasil login",
          "success"
        );

        setTimeout(() => {
          setShowLogin(false);

          setUsernameInput("");
          setPasswordInput("");
        }, 2500);
      } else {
        showToast(
          data.message || "Login gagal",
          "error"
        );
      }
    } catch (err) {
      console.error(err);

      showToast(
        data.message || "Username atau password salah",
        "error"
      );
    }
  };


  console.log("REGISTER DIKLIK");
  const register = async () => {
  try {
    // Validasi frontend
    if (
      !usernameInput ||
      !emailInput ||
      !passwordInput
    ) {
      showToast(
        "Semua field wajib diisi",
        "error"
      );
      return;
    }

    if (passwordInput.length < 6) {
      showToast(
        "Password minimal 6 karakter",
        "error"
      );
      return;
    }

    const res = await fetch(
      "http://localhost:5000/api/auth/register",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          username: usernameInput,
          email: emailInput,
          password: passwordInput,
        }),
      }
    );

    const data = await res.json();

    if (data.success) {
      showToast(
        "Akun berhasil dibuat",
        "success"
      );

      setTimeout(() => {
        setShowRegister(false);
        setShowLogin(true);

        setUsernameInput("");
        setEmailInput("");
        setPasswordInput("");
      }, 2500);
    } else {
      showToast(
        data.message ||
          "Register gagal",
        "error"
      );
    }
  } catch (err) {
    console.error(err);

    showToast(
      "Terjadi kesalahan pada server",
      "error"
    );
  }
};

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
      setToast((prev) => ({
        ...prev,
        show: false,
      }));
    }, 2500);
  };
  const handleCartClick = () => {
  if (!user) {
    showToast(
      "Silakan login terlebih dahulu",
      "error"
    );
    return;
  }

  router.push("/checkout");
};

return (
  <>
    <div style={styles.navbar}>
      {/* LOGO */}
      <div
        style={styles.logo}
        onClick={() => router.push("/")}
      >
        Mini Market
      </div>

      {/* SEARCH */}
      <div style={styles.searchWrapper}>
        <input
          style={styles.navSearch}
          placeholder="Cari produk..."
          value={query}
          onChange={(e) =>
            setQuery(e.target.value)
          }
          onKeyDown={handleKeyDown}
        />

        <button
          style={styles.searchBtn}
          onClick={handleSearch}
        >
          Cari
        </button>
      </div>

      {/* MENU KANAN */}
      <div style={styles.actions}>
        {/* KERANJANG */}
        <div
          style={{
            position: "relative",
          }}
        >
          <button
            style={styles.cartBtn}
            onClick={handleCartClick}
          >
            🛒
          </button>

          {user && cartCount > 0 && (
            <div
              style={{
                position: "absolute",
                top: -8,
                right: -8,
                minWidth: 22,
                height: 22,
                borderRadius: "50%",
                background: "#ef4444",
                color: "#fff",
                fontSize: 12,
                fontWeight: "700",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 5px",
                boxShadow:
                  "0 2px 8px rgba(0,0,0,.2)",
              }}
            >
              {cartCount}
            </div>
          )}
        </div>

        {user ? (
          <>
            <span style={styles.username}>
              Hi, {user.username}
            </span>

            <button
              style={styles.logoutBtn}
              onClick={logout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <button
              style={styles.loginBtn}
              onClick={() =>
                setShowLogin(true)
              }
            >
              Login
            </button>

            <button
              style={styles.registerBtn}
              onClick={() =>
                setShowRegister(true)
              }
            >
              Register
            </button>
          </>
        )}
      </div>
    </div>

    {/* LOGIN MODAL */}
    {showLogin && (
      <div style={styles.overlay}>
        <div style={styles.modal}>
          <h2 style={styles.modalTitle}>
            Selamat Datang
          </h2>

          <p style={styles.modalSubtitle}>
            Login untuk melanjutkan belanja
          </p>

          <button
            style={styles.closeBtn}
            onClick={() =>
              setShowLogin(false)
            }
          >
            ✕
          </button>

          <input
            style={styles.modalInput}
            placeholder="Masukkan username"
            value={usernameInput}
            onChange={(e) =>
              setUsernameInput(
                e.target.value
              )
            }
          />

          <input
            type="password"
            style={styles.modalInput}
            placeholder="Masukkan password"
            value={passwordInput}
            onChange={(e) =>
              setPasswordInput(
                e.target.value
              )
            }
          />

          <button
            style={styles.modalPrimaryBtn}
            onClick={login}
          >
            Login
          </button>

          <div style={styles.switchText}>
            Belum punya akun?{" "}
            <span
              style={styles.switchLink}
              onClick={() => {
                setShowLogin(false);
                setShowRegister(true);
              }}
            >
              Register
            </span>
          </div>
        </div>
      </div>
    )}

    {/* REGISTER MODAL */}
    {showRegister && (
      <div style={styles.overlay}>
        <div style={styles.modal}>
          <h2 style={styles.modalTitle}>
            Buat Akun Baru
          </h2>

          <p style={styles.modalSubtitle}>
            Daftar untuk mulai berbelanja
          </p>

          <button
            style={styles.closeBtn}
            onClick={() =>
              setShowRegister(false)
            }
          >
            ✕
          </button>

          <input
            style={styles.modalInput}
            placeholder="Masukkan username"
            value={usernameInput}
            onChange={(e) =>
              setUsernameInput(
                e.target.value
              )
            }
          />

          <input
            style={styles.modalInput}
            placeholder="Masukkan email"
            value={emailInput}
            onChange={(e) =>
              setEmailInput(
                e.target.value
              )
            }
          />

          <input
            type="password"
            style={styles.modalInput}
            placeholder="Masukkan password"
            value={passwordInput}
            onChange={(e) =>
              setPasswordInput(
                e.target.value
              )
            }
          />

          <button
            style={styles.modalPrimaryBtn}
            onClick={register}
          >
            Register
          </button>

          <div style={styles.switchText}>
            Sudah punya akun?{" "}
            <span
              style={styles.switchLink}
              onClick={() => {
                setShowRegister(false);
                setShowLogin(true);
              }}
            >
              Login
            </span>
          </div>
        </div>
      </div>
    )}

    {/* TOAST */}
    {toast.show && (
      <div
        style={{
          ...styles.toast,
          background:
            toast.type === "success"
              ? "#16a34a"
              : "#dc2626",
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background:
              "rgba(255,255,255,.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold",
            fontSize: 18,
          }}
        >
          {toast.type === "success"
            ? "✓"
            : "✕"}
        </div>

        <div>
          <div
            style={{
              fontWeight: 700,
            }}
          >
            {toast.type === "success"
              ? "Berhasil"
              : "Gagal"}
          </div>

          <div
            style={{
              fontSize: 13,
              opacity: 0.95,
            }}
          >
            {toast.message}
          </div>
        </div>
      </div>
    )}
  </>
);

}

const styles = {
  navbar: {
    display: "flex",
    alignItems: "center",
    gap: 20,
    background: "#fff",
    padding: "15px 20px",
    borderRadius: 14,
    marginBottom: 20,
    boxShadow:
      "0 2px 10px rgba(0,0,0,0.06)",
  },

  logo: {
    fontWeight: "bold",
    fontSize: 22,
    color: "#2563eb",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },

  searchWrapper: {
    flex: 1,
    display: "flex",
    gap: 10,
  },

  navSearch: {
    flex: 1,
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #ddd",
    color: "#111",
    outline: "none",
    fontSize: 14,
  },

  searchBtn: {
    padding: "0 16px",
    border: "1px solid #ddd",
    borderRadius: 10,
    color: "#111",
    cursor: "pointer",
    fontSize: 13,
    background: "#fff",
  },

  actions: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },

  cartBtn: {
    width: 40,
    height: 40,
    border: "1px solid #e5e7eb",
    background: "#fff",
    borderRadius: 10,
    cursor: "pointer",
    fontSize: 18,
  },

  loginBtn: {
    border: "1px solid #2563eb",
    background: "#fff",
    color: "#2563eb",
    padding: "8px 14px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: "600",
  },

  registerBtn: {
    border: "none",
    background: "#2563eb",
    color: "#fff",
    padding: "8px 14px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: "600",
  },

  username: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },

  logoutBtn: {
    border: "none",
    background: "#ef4444",
    color: "#fff",
    padding: "8px 14px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: "600",
  },

  overlay: {
    position: "fixed",
    inset: 0,
    background:
      "rgba(0,0,0,0.25)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter:
      "blur(10px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
  },

  modal: {
    width: 520,
    background: "#fff",
    borderRadius: 20,
    padding: 30,
    boxShadow:
      "0 25px 70px rgba(0,0,0,0.15)",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    color: "#111827",
    position: "relative",
    animation: "popup 0.25s ease",
  },

  closeBtn: {
    position: "absolute",
    top: 15,
    right: 15,
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "none",
    background: "#e5e7eb",
    cursor: "pointer",
    fontSize: 18,
    color: "#111"
  },

  modalSubtitle: {
    margin: 0,
    color: "#6b7280",
    fontSize: 14,
    marginBottom: 10,
  },

  modalInput: {
    padding: "14px 16px",
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    outline: "none",
    fontSize: 14,
  },

  switchText: {
    textAlign: "center",
    fontSize: 14,
    color: "#6b7280",
  },

  switchLink: {
    color: "#2563eb",
    cursor: "pointer",
    fontWeight: "600",
  },

  modalTitle: {
    margin: 0,
    marginBottom: 10,
    color: "#111827",
  },

  modalPrimaryBtn: {
    border: "none",
    background: "#2563eb",
    color: "#fff",
    padding: "12px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: "600",
  },

  modalSecondaryBtn: {
    border: "1px solid #e5e7eb",
    background: "#fff",
    color: "#111",
    padding: "12px",
    borderRadius: 10,
    cursor: "pointer",
  },

  toast: {
  position: "fixed",
  left: "50%",
  bottom: 30,
  transform: "translateX(-50%)",
  minWidth: 340,
  padding: "16px 22px",
  borderRadius: 14,
  color: "#fff",
  display: "flex",
  alignItems: "center",
  gap: 12,
  zIndex: 10001,
  boxShadow:
    "0 15px 35px rgba(0,0,0,0.25)",
  animation:
    "slideUp 0.35s ease-out",
},
};