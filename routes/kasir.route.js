import express from "express";
import { getAllKasir, getAllKasirById, createKasir, updateKasir, deleteKasir } from "../controllers/kasir.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", verifyToken, isAdmin, getAllKasir);
router.get("/:id", verifyToken, isAdmin, getAllKasirById);
router.post("/",verifyToken,isAdmin, createKasir);
router.put("/:id",verifyToken,isAdmin ,updateKasir);
router.delete("/:id", verifyToken, isAdmin, deleteKasir);

export default router;