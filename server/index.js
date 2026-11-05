require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./db");

const authRoutes = require("./routes/auth");
const receiptRoutes = require("./routes/receipts");
const ocrRoutes = require("./routes/ocr");
const session = require("express-session");
const app = express();
//middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    },
  }),
);

// Block archived users from accessing protected resources
app.use(async (req, res, next) => {
  if (!req.session?.user) {
    return next();
  }

  try {
    const result = await pool.query(
      "SELECT is_archived FROM users WHERE id = $1",
      [req.session.user.id],
    );

    if (result.rows.length === 0 || result.rows[0].is_archived) {
      return req.session.destroy((err) => {
        if (err) {
          console.error("SESSION DESTROY ERROR:", err);
          return res.status(500).json({
            success: false,
            error: "Could not end session.",
          });
        }

        res.status(403).json({
          success: false,
          error: "Your account has been archived or disabled.",
        });
      });
    }

    next();
  } catch (err) {
    console.error("ACCOUNT STATUS ERROR:", err);
    res.status(500).json({
      success: false,
      error: "Could not verify account status.",
    });
  }
});

// Require login before accessing uploaded receipt images
app.use("/uploads", (req, res, next) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      success: false,
      error: "You must be logged in to view receipts.",
    });
  }

  next();
});

app.use("/uploads", express.static("uploads"));
//test route
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

app.use("/", authRoutes);
app.use("/", receiptRoutes);
app.use("/", ocrRoutes);
// start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
