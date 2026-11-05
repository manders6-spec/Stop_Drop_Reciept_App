const express = require("express");
const router = express.Router();
const pool = require("../db");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// Require a valid login session for receipt requests
router.use((req, res, next) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      success: false,
      error: "You must be logged in.",
    });
  }

  next();
});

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
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png"];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG and PNG images are allowed."));
    }
  },
});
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

    const currentUser = req.session.user;

    // Employees can only upload receipts for themselves.
    // Administrators can upload for employees in their business.
    if (currentUser.role === "employee") {
      if (Number(user_id) !== Number(currentUser.id)) {
        return res.status(403).json({
          success: false,
          error: "Cannot upload receipts for another user.",
        });
      }
    } else if (currentUser.role === "admin") {
      const userResult = await pool.query(
        "SELECT id FROM users WHERE id = $1 AND business_id = $2",
        [user_id, currentUser.business_id],
      );

      if (userResult.rowCount === 0) {
        return res.status(403).json({
          success: false,
          error: "User does not belong to your business.",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        error: "Access denied.",
      });
    }

    if (!file) {
      return res
        .status(400)
        .json({ success: false, error: "No file uploaded" });
    }

    // Generate a SHA-256 fingerprint of the uploaded receipt image
    const fileBuffer = await fs.promises.readFile(file.path);

    const fileHash = crypto
      .createHash("sha256")
      .update(fileBuffer)
      .digest("hex");

    console.log("RECEIPT HASH:", fileHash);

    // Check whether this receipt image already exists in the business
    const duplicateResult = await pool.query(
      `SELECT receipts.id
       FROM receipts
       JOIN users ON receipts.user_id = users.id
       WHERE receipts.file_hash = $1
       AND users.business_id = $2
       LIMIT 1`,
      [fileHash, currentUser.business_id],
    );

    if (duplicateResult.rowCount > 0) {
      await fs.promises.unlink(file.path);

      return res.status(409).json({
        success: false,
        error: "This receipt image has already been uploaded.",
      });
    }

    await pool.query(
      `INSERT INTO receipts
      (user_id, filename, original_filename, filepath, date_of_sale, total_amount, company, category, description, file_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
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
        fileHash,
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
  const currentUser = req.session.user;
  try {
    if (currentUser.role === "employee") {
      if (Number(user_id) !== Number(currentUser.id)) {
        return res.status(403).json({
          success: false,
          error: "Access denied.",
        });
      }
    } else if (currentUser.role === "admin") {
      const result = await pool.query(
        "SELECT id FROM users WHERE id = $1 AND business_id = $2",
        [user_id, currentUser.business_id],
      );

      if (result.rowCount === 0) {
        return res.status(403).json({
          success: false,
          error: "Access denied.",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        error: "Access denied.",
      });
    }
    const result = await pool.query(
      `SELECT
        receipts.*,
        editor.first_name AS last_edited_by_name
        FROM receipts
        LEFT JOIN users AS editor
        ON receipts.last_edited_by = editor.id
        WHERE receipts.user_id = $1
        ORDER BY receipts.date_uploaded DESC`,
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
  // Only administrators can view all business receipts
  if (req.session.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      error: "Access denied.",
    });
  }

  // Get the business ID from the authenticated session
  const business_id = req.session.user.business_id;
  try {
    const result = await pool.query(
      `
      SELECT
        receipts.*,
        users.username,
        users.first_name,
        users.last_name,
        editor.first_name AS last_edited_by_name
      FROM receipts
      JOIN users ON receipts.user_id = users.id
      LEFT JOIN users AS editor
         ON receipts.last_edited_by = editor.id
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
  const currentUser = req.session.user;

  if (!id) {
    return res.status(400).json({
      success: false,
      error: "Receipt ID is required",
    });
  }

  try {
    const result = await pool.query(
      `DELETE FROM receipts
   WHERE id = $1
     AND (
       user_id = $2
       OR (
         $3 = 'admin'
         AND user_id IN (
           SELECT id FROM users WHERE business_id = $4
         )
       )
     )
   RETURNING id, filepath`,
      [id, currentUser.id, currentUser.role, currentUser.business_id],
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
  const currentUser = req.session.user;

  const { company, total_amount, date_of_sale, category, description } =
    req.body;

  if (!id) {
    return res.status(400).json({
      success: false,
      error: "Receipt ID is required",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE receipts
   SET company = $1,
       total_amount = $2,
       date_of_sale = $3,
       category = $4,
       description = $5,
       last_edited_by =$7,
       last_edited_at = CURRENT_TIMESTAMP
   WHERE id = $6
     AND (
       user_id = $7
       OR (
         $8 = 'admin'
         AND user_id IN (
           SELECT id FROM users WHERE business_id = $9
         )
       )
     )
   RETURNING *`,
      [
        company,
        total_amount,
        date_of_sale,
        category,
        description,
        id,
        currentUser.id,
        currentUser.role,
        currentUser.business_id,
      ],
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
