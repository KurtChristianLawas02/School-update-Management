require("dotenv").config();

module.exports = {
  migrationsDir: "migrations",
  direction: "up",
  log: console,
  databaseUrl: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || "capstone_db",
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },
};

