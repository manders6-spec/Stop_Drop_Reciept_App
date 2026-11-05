require("dotenv").config();

const express = require("express");
const cors = require("cors");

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
