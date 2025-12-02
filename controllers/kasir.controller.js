import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();


export const getAllKasir = async (req, res) => {
  try {
    const kasirs = await prisma.user.findMany({
      where: { role: 'kasir' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: { createdAt: 'desc' }
    })
    
    res.json({
      success: true,
      message: 'Data semua kasir',
      data: kasirs
    })
  } catch (error) {
    console.error('Get all kasir error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal melihat data semua kasir'
    })
  }
}

export const getAllKasirById = async (req, res) => {
  try {
    const { id } = req.params
    
    const kasir = await prisma.user.findFirst({
      where: { 
        id: parseInt(id),
        role: 'kasir' 
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    })
    
    if (!kasir) {
      return res.status(404).json({
        success: false,
        message: 'Kasir tidak ditemukan'
      })
    }
    
    res.json({
      success: true,
      message: 'Data kasir menurut Id',
      data: kasir
    })
  } catch (error) {
    console.error('Get kasir by id error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal melihat data kasir menurut Id'
    })
  }
}

export const createKasir = async (req, res) => {
  try {
    const { name, email, password } = req.body
    
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, dan password harus diisi'
      })
    }
    
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah digunakan'
      })
    }
    
    const hashedPassword = await bcrypt.hash(password, 10)
    
    const kasir = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'kasir'
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    })
    
    res.status(201).json({
      success: true,
      message: 'Kasir berhasil dibuat',
      data: kasir
    })
  } catch (error) {
    console.error('Create kasir error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal membuat kasir'
    })
  }
}

export const updateKasir = async (req, res) => {
  try {
    const { id } = req.params
    const { name, email, password } = req.body
    
    const kasir = await prisma.user.findFirst({
      where: { 
        id: parseInt(id),
        role: 'kasir' 
      }
    })
    
    if (!kasir) {
      return res.status(404).json({
        success: false,
        message: 'Kasir tidak ditemukan'
      })
    }
    
    const updateData = {}
    
    if (name) updateData.name = name
    if (email && email !== kasir.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email }
      })
      
      if (existingUser && existingUser.id !== kasir.id) {
        return res.status(400).json({
          success: false,
          message: 'Email sudah digunakan'
        })
      }
      updateData.email = email
    }
    if (password) {
      updateData.password = await bcrypt.hash(password, 10)
    }
    
    const updatedKasir = await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    })
    
    res.json({
      success: true,
      message: 'Kasir berhasil diperbarui',
      data: updatedKasir
    })
  } catch (error) {
    console.error('Update kasir error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal memperbarui kasir'
    })
  }
}

export const deleteKasir = async (req, res) => {
  try {
    const { id } = req.params
    
    const kasir = await prisma.user.findFirst({
      where: { 
        id: parseInt(id),
        role: 'kasir' 
      }
    })
    
    if (!kasir) {
      return res.status(404).json({
        success: false,
        message: 'Kasir tidak ditemukan'
      })
    }
    
    await prisma.user.delete({
      where: { id: parseInt(id) }
    })
    
    res.json({
      success: true,
      message: 'Kasir berhasil dihapus',
      data: null
    })
  } catch (error) {
    console.error('Delete kasir error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal menghapus kasir'
    })
  }
}