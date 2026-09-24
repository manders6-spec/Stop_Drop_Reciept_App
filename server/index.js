const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const receiptRoutes = require("./routes/receipts");
const ocrRoutes = require("./routes/ocr");
const app = express();
//middleware
app.use(cors());
app.use(express.json());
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
