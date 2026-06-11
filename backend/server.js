require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const siswaRoutes = require("./routes/siswaRoutes");
const bukuRoutes = require("./routes/bukuRoutes");
const rakRoutes = require("./routes/rakRoutes");
const kategoriRoutes = require("./routes/kategoriRoutes");
const adminRoutes = require("./routes/adminRoutes");
const transaksiRoutes = require("./routes/transaksiRoutes");
const bukuTamuRoutes = require("./routes/bukuTamuRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/siswa", siswaRoutes);
app.use("/api/buku", bukuRoutes);
app.use("/api/rak", rakRoutes);
app.use("/api/kategori", kategoriRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/transaksi", transaksiRoutes);
app.use("/api/buku-tamu", bukuTamuRoutes);

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});
