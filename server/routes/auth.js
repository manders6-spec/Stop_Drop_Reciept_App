const express = require("express");
const router = express.Router();
const pool = require("../db");

// login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const result = await pool.query(
      `SELECT u.id, u.username, u.first_name, u.role,
          u.business_id, u.is_archived,
          b.name AS business_name
          FROM users u
          JOIN businesses b ON u.business_id = b.id
          WHERE u.username = $1
          AND u.password = crypt($2, u.password)`,
      [username, password],
    );

    if (result.rows.length > 0 && result.rows[0].is_archived) {
      return res.status(403).json({
        success: false,
        error:
          "Your employee account is no longer authorized to access this application. Please contact your administrator.",
      });
    }

    if (result.rows.length > 0) {
      req.session.user = result.rows[0];
      res.json({
        success: true,
        user_id: result.rows[0].id,
        username: result.rows[0].username,
        first_name: result.rows[0].first_name,
        role: result.rows[0].role,
        business_id: result.rows[0].business_id,
        business_name: result.rows[0].business_name,
      });
    } else {
      res.json({ success: false });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

// logout
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("LOGOUT ERROR:", err);
      return res.status(500).json({
        success: false,
        error: "Could not log out",
      });
    }

    res.clearCookie("connect.sid");

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  });
});

const generateSignupCode = (businessName) => {
  const letters = businessName
    .replace(/[^a-zA-Z]/g, "")
    .substring(0, 4)
    .toUpperCase();

  const numbers = Math.floor(1000 + Math.random() * 9000);

  return `${letters}-${numbers}`;
};

// admin-signup
router.post("/admin-signup", async (req, res) => {
  const { business_name, first_name, last_name, username, password } = req.body;

  if (!business_name || !first_name || !last_name || !username || !password) {
    return res.status(400).json({
      success: false,
      error: "All fields are required.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let signupCode;
    let codeExists = true;

    while (codeExists) {
      signupCode = generateSignupCode(business_name);

      const codeResult = await client.query(
        `SELECT id
         FROM businesses
         WHERE signup_code = $1`,
        [signupCode],
      );

      codeExists = codeResult.rows.length > 0;
    }

    const businessResult = await client.query(
      `INSERT INTO businesses (name, signup_code)
       VALUES ($1, $2)
       RETURNING id`,
      [business_name, signupCode],
    );

    const businessId = businessResult.rows[0].id;

    const userResult = await client.query(
      `INSERT INTO users
       (first_name, last_name, username, password, role, business_id)
       VALUES ($1, $2, $3, crypt($4, gen_salt('bf')), 'admin', $5)
       RETURNING id, username, role, business_id`,
      [first_name, last_name, username, password, businessId],
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      user: userResult.rows[0],
      signup_code: signupCode,
    });
  } catch (err) {
    await client.query("ROLLBACK");

    console.error("ADMIN SIGNUP ERROR:", err);

    res.status(500).json({
      success: false,
      error: "Could not create admin account.",
    });
  } finally {
    client.release();
  }
});

//employee-signup
router.post("/employee-signup", async (req, res) => {
  const { signup_code, first_name, last_name, username, password } = req.body;

  if (!signup_code || !first_name || !last_name || !username || !password) {
    return res.status(400).json({
      success: false,
      error: "All fields are required.",
    });
  }

  try {
    const businessResult = await pool.query(
      `SELECT id, name
       FROM businesses
       WHERE signup_code = $1`,
      [signup_code],
    );

    if (businessResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid company code.",
      });
    }

    const business = businessResult.rows[0];

    const userResult = await pool.query(
      `INSERT INTO users
       (first_name, last_name, username, password, role, business_id)
       VALUES ($1, $2, $3, crypt($4, gen_salt('bf')), 'employee', $5)
       RETURNING id, username, role, business_id`,
      [first_name, last_name, username, password, business.id],
    );

    res.json({
      success: true,
      user: userResult.rows[0],
      business_name: business.name,
    });
  } catch (err) {
    console.error("EMPLOYEE SIGNUP ERROR:", err);

    res.status(500).json({
      success: false,
      error: "Could not create employee account.",
    });
  }
});
// Archive an employee without deleting their account or receipts
router.patch("/employees/:id/archive", async (req, res) => {
  const currentUser = req.session?.user;

  if (!currentUser || currentUser.role !== "admin") {
    return res.status(403).json({
      success: false,
      error: "Admin access required.",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET is_archived = TRUE
       WHERE id = $1
         AND business_id = $2
         AND role = 'employee'
       RETURNING id, first_name, last_name, is_archived`,
      [req.params.id, currentUser.business_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: "Employee not found.",
      });
    }

    res.json({
      success: true,
      employee: result.rows[0],
    });
  } catch (err) {
    console.error("ARCHIVE EMPLOYEE ERROR:", err);
    res.status(500).json({
      success: false,
      error: "Could not archive employee.",
    });
  }
});

// Restore an archived employee
router.patch("/employees/:id/restore", async (req, res) => {
  const currentUser = req.session?.user;

  if (!currentUser || currentUser.role !== "admin") {
    return res.status(403).json({
      success: false,
      error: "Admin access required.",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET is_archived = FALSE
       WHERE id = $1
         AND business_id = $2
         AND role = 'employee'
       RETURNING id, first_name, last_name, is_archived`,
      [req.params.id, currentUser.business_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: "Employee not found.",
      });
    }

    res.json({
      success: true,
      employee: result.rows[0],
    });
  } catch (err) {
    console.error("RESTORE EMPLOYEE ERROR:", err);
    res.status(500).json({
      success: false,
      error: "Could not restore employee.",
    });
  }
});

// Get all employees for the logged-in administrator's business
router.get("/employees", async (req, res) => {
  const currentUser = req.session?.user;

  if (!currentUser || currentUser.role !== "admin") {
    return res.status(403).json({
      success: false,
      error: "Admin access required.",
    });
  }

  try {
    const result = await pool.query(
      `SELECT id, first_name, last_name, username, is_archived
       FROM users
       WHERE business_id = $1
         AND role = 'employee'
       ORDER BY last_name, first_name`,
      [currentUser.business_id],
    );

    res.json(result.rows);
  } catch (err) {
    console.error("GET EMPLOYEES ERROR:", err);
    res.status(500).json({
      success: false,
      error: "Could not retrieve employees.",
    });
  }
});
module.exports = router;
