const express = require("express");
const router = express.Router();
const pool = require("../db");
const multer = require("multer");

// storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// POST /receipts
router.post("/receipts", upload.single("image"), async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

    const {
      user_id,
      company,
      total_amount,
      date_of_sale,
      category,
      description,
    } = req.body;

    const file = req.file;

    if (!file) {
      return res
        .status(400)
        .json({ success: false, error: "No file uploaded" });
    }

    await pool.query(
      `INSERT INTO receipts 
      (user_id, filename, original_filename, filepath, date_of_sale, total_amount, company, category, description)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        user_id,
        file.filename,
        file.originalname,
        file.path,
        date_of_sale,
        total_amount,
        company,
        category,
        description,
      ],
    );

    res.json({ success: true });
  } catch (err) {
    console.error("DATABASE ERROR:", err.message);
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/receipts/:user_id", async (req, res) => {
  const { user_id } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM receipts WHERE user_id = $1 ORDER BY date_uploaded DESC",
      [user_id],
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});
//Admin Dashboard Receipts
router.get("/receipts", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        receipts.*,
        users.username,
        users.first_name,
        users.last_name
      FROM receipts
      JOIN users ON receipts.user_id = users.id
      ORDER BY users.id, receipts.date_uploaded DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

module.exports = router;
