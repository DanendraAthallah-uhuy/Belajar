import express from "express";
import path from "path";
import { fileURLToPath } from "url";

import authRoute from "./routes/auth.route.js";
import kasirRoute from "./routes/kasir.route.js";
import menuRoute from "./routes/menu.route.js";
import transaksiRoute from "./routes/transaksi.route.js";
import laporanRoute from "./routes/laporan.route.js";


const app = express();
const port = 1212;
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoute);
app.use("/api/kasir", kasirRoute);
app.use("/api/menu", menuRoute);
app.use("/api/transaksi", transaksiRoute);
app.use("/api/laporan", laporanRoute);

app.listen(port, () => console.log(`Server running on port ${port}`));