import express from "express";
import { getAllTransaksi, getAllTransaksiById, createTransaksi, updateTransaksi, deleteTransaksi } from "../controllers/transaksi.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { isAdmin, isKasir } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", verifyToken, isKasir, isAdmin, getAllTransaksi);
router.get("/:id", verifyToken, isKasir, isAdmin, getAllTransaksiById);
router.post("/",  createTransaksi);
router.put("/:id", verifyToken, isKasir, isAdmin, updateTransaksi);
router.delete("/:id", verifyToken, isKasir, isAdmin, deleteTransaksi);

export default router;