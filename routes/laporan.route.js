import express from "express";
import { getLaporanHarian, getLaporanBulanan, getStatistik } from "../controllers/laporan.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/harian", verifyToken, isAdmin, getLaporanHarian);
router.get("/bulanan", verifyToken, isAdmin, getLaporanBulanan);
router.get("/statistik", verifyToken, isAdmin, getStatistik);

export default router;