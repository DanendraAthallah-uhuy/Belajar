import express from "express";
import { getAllTransaksi, getAllTransaksiById, createTransaksi, updateTransaksi, deleteTransaksi } from "../controllers/transaksi.controller.js";
import { verifyToken, isAdmin, isKasir, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", verifyToken, authorize('admin','kasir'), getAllTransaksi);
router.get("/:id", verifyToken, authorize('admin','kasir'), getAllTransaksiById);
router.post("/",  createTransaksi);
router.put("/:id", verifyToken,authorize('admin','kasir'), updateTransaksi);
router.delete("/:id", verifyToken,authorize('admin','kasir'), deleteTransaksi);

export default router;