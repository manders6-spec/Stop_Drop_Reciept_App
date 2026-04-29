const express = require("express");
const router = express.Router();
const pool = require("../db");

// POST /login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    // Use PostgreSQL crypt() to check hashed password
    const result = await pool.query(
      `SELECT id,username, role
       FROM users
       WHERE username = $1
         AND password = crypt($2, password)`,
      [username, password],
    );

    if (result.rows.length > 0) {
      res.json({
        success: true,
        user_id: result.rows[0].id,
        username: result.rows[0].username,
        role: result.rows[0].role,
      });
    } else {
      res.json({ success: false });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

module.exports = router;
