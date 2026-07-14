import mysql from "mysql2/promise";

const globalForDb = globalThis;

const db =
  globalForDb.mysqlPool ||
  mysql.createPool({
    host: "localhost",
    user: "root",
    password: "harfandi123",
    database: "uas_projek",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.mysqlPool = db;
}

export default db;
