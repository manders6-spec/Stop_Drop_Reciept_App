const express = require("express");
const router = express.Router();
const pool = require("../db");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

// -------------------------
// Multer setup
// Saves uploaded receipt images
// into the uploads folder.
// -------------------------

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

// -------------------------
// Upload a new receipt
// -------------------------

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

// -------------------------
// Get receipts for one employee
// -------------------------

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

// -------------------------
// Get all receipts
// Used by the admin dashboard
// -------------------------

router.get("/receipts", async (req, res) => {
  const { business_id } = req.query;
  try {
    const result = await pool.query(
      `
      SELECT
        receipts.*,
        users.username,
        users.first_name,
        users.last_name
      FROM receipts
      JOIN users ON receipts.user_id = users.id
      WHERE users.business_id = $1
      ORDER BY users.id, receipts.date_uploaded DESC
    `,
      [business_id],
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

// -------------------------
// Delete a receipt
// -------------------------

router.delete("/receipts/:id", async (req, res) => {
  const { id } = req.params;
  const { user_id } = req.body;

  if (!id || !user_id) {
    return res.status(400).json({
      success: false,
      error: "Receipt ID and user ID are required",
    });
  }

  try {
    const result = await pool.query(
      `DELETE FROM receipts
       WHERE id = $1 AND user_id = $2
       RETURNING id, filepath`,
      [id, user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: "Receipt not found",
      });
    }

    const deletedReceipt = result.rows[0];

    const filePath = path.join(
      __dirname,
      "..",
      "uploads",
      path.basename(deletedReceipt.filepath),
    );

    fs.unlink(filePath, (err) => {
      if (err && err.code !== "ENOENT") {
        console.error("Could not delete receipt image:", err);
      }
    });

    res.json({
      success: true,
      deletedReceiptId: deletedReceipt.id,
    });
  } catch (err) {
    console.error("DELETE ERROR:", err);

    res.status(500).json({
      success: false,
      error: "Could not delete receipt",
    });
  }
});

// -------------------------
// Edit a receipt
// -------------------------

router.put("/receipts/:id", async (req, res) => {
  const { id } = req.params;

  const {
    user_id,
    company,
    total_amount,
    date_of_sale,
    category,
    description,
  } = req.body;

  if (!id || !user_id) {
    return res.status(400).json({
      success: false,
      error: "Receipt ID and user ID are required",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE receipts
       SET company = $1,
           total_amount = $2,
           date_of_sale = $3,
           category = $4,
           description = $5
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
      [company, total_amount, date_of_sale, category, description, id, user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: "Receipt not found",
      });
    }

    res.json({
      success: true,
      receipt: result.rows[0],
    });
  } catch (err) {
    console.error("EDIT RECEIPT ERROR:", err);

    res.status(500).json({
      success: false,
      error: "Could not update receipt",
    });
  }
});

module.exports = router;
