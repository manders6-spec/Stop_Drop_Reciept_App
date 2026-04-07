const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "stop_drop_reciept",
  password: "Oliver1487!",
  port: 5432,
});

module.exports = pool;
