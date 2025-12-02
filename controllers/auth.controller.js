import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const secretKey = process.env.JWT_SECRET || "ukl_1";

export const register = async (req, res) => {
  try {
    const { name, password, role, email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        status: "error",
        message: "Email wajib diisi"
      });
    }
    
    if (!password) {
      return res.status(400).json({
        status: "error",
        message: "Password wajib diisi"
      });
    }
    
    if (!role) {
      return res.status(400).json({
        status: "error",
        message: "Role wajib diisi"
      });
    }

    if (!name) {
      return res.status(400).json({
        status: "error",
        message: "Name wajib diisi"
      });
    }


    const existingUser = await prisma.user.findUnique({
      where: { email }
    });
    
    if (existingUser) {
      return res.status(400).json({
        status: "error",
        message: "Email sudah terdaftar"
      });
    }


    const hashedPassword = await bcrypt.hash(password, 10);
    

    const result = await prisma.user.create({
      data: {
        name,
        password: hashedPassword,
        role,
        email: email,
      },
    });
    
   
    const { password: _, ...userWithoutPassword } = result;
    
    res.status(200).json({
      status: "success",
      message: "Registrasi berhasil",
      data: userWithoutPassword
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error",
      msg: error.message 
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Email dan password wajib diisi",
      });
    }

    
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({
        status: "error",
        message: "Email atau password salah",
      });
    }

   
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        status: "error",
        message: "Email atau password salah",
      });
    }

    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    const token = jwt.sign(payload, secretKey, { expiresIn: "1h" });

    return res.status(200).json({
      status: "success",
      message: "Login berhasil",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan saat login",
    });
  }
};