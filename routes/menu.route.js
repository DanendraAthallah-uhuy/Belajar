import express from "express";
import upload from "../middlewares/upload.middleware.js";
import { getAllMenu, getAllMenuById, createMenu, updateMenu, deleteMenu } from "../controllers/menu.controller.js";
import { isAdmin,verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(upload.single('image'));

router.get("/", verifyToken, isAdmin, getAllMenu);
router.get("/:id", verifyToken, isAdmin, getAllMenuById);
router.post("/", verifyToken, isAdmin, createMenu);
router.put("/:id", verifyToken, isAdmin, updateMenu);
router.delete("/:id", verifyToken, isAdmin, deleteMenu);

export default router;