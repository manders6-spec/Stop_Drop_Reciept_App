const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const app = express();
//middleware
app.use(cors());
app.use(express.json());
//test route
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

app.use("/", authRoutes);
// start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
