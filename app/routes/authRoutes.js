const express = require("express");
const bcrypt = require("bcryptjs");

const router = express.Router();
const db = require("../config/db");

// ================= REGISTER =================
router.post("/register", async (req, res) => {
  try {
    let { username, email, password } =
      req.body;

    username = username?.trim();
    email = email?.trim().toLowerCase();

    // Validasi kosong
    if (
      !username ||
      !email ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Semua field wajib diisi",
      });
    }

    // Validasi email
    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message:
          "Format email tidak valid",
      });
    }

    // Username minimal 3 karakter
    if (username.length < 3) {
      return res.status(400).json({
        success: false,
        message:
          "Username minimal 3 karakter",
      });
    }

    // Password minimal 6 karakter
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          "Password minimal 6 karakter",
      });
    }

    // Cek username
    const [checkUsername] =
      await db.query(
        "SELECT id FROM users WHERE username = ?",
        [username]
      );

    if (checkUsername.length > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Username sudah digunakan",
      });
    }

    // Cek email
    const [checkEmail] =
      await db.query(
        "SELECT id FROM users WHERE email = ?",
        [email]
      );

    if (checkEmail.length > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Email sudah terdaftar",
      });
    }

    // Hash password
    const hashedPassword =
      await bcrypt.hash(password, 10);

    // Simpan user
    await db.query(
      `
      INSERT INTO users
      (username, email, password)
      VALUES (?, ?, ?)
      `,
      [
        username,
        email,
        hashedPassword,
      ]
    );

    return res.json({
      success: true,
      message:
        "Akun berhasil dibuat",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// ================= LOGIN =================
router.post("/login", async (req, res) => {
  try {
    const { username, password } =
      req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Username dan password wajib diisi",
      });
    }

    const [users] = await db.query(
      "SELECT * FROM users WHERE username = ?",
      [username]
    );

    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "Username tidak ditemukan",
      });
    }

    const user = users[0];

    const match =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Password salah",
      });
    }

    return res.json({
      success: true,
      message:
        "Login berhasil",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

module.exports = router;