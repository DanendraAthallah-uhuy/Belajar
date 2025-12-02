import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const getAllMenu = async (req, res) => {
  try {
    const menu = await prisma.coffee.findMany()
    
    res.json({
      success: true,
      message: 'Menu berhasil diambil',
      data: menu
    })
  } catch (error) {
    console.error('Get all menu error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data menu'
    })
  }
}
export const getAllMenuById = async (req, res) => {
  try {
    const { id } = req.params
    
    const menu = await prisma.coffee.findUnique({
      where: { id: parseInt(id) }
    })
    
    if (!menu) {
      return res.status(404).json({
        success: false,
        message: 'Menu tidak ditemukan'
      })
    }
    
    res.json({
      success: true,
      message: 'Menu berhasil diambil',
      data: menu
    })
  } catch (error) {
    console.error('Get all menu error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data menu'
    })
  }
}

export const createMenu = async (req, res) => {
  try {
    const { name, size, price } = req.body;
    
    let image = null;
    if (req.file) {
      image = `/uploads/${req.file.filename}`; 
    }
    
    
    if (!name || !size || !price) {
      return res.status(400).json({
        success: false,
        message: 'Nama, ukuran, dan harga harus diisi'
      });
    }
    
    const menu = await prisma.coffee.create({
      data: {
        name,
        size,
        price: parseFloat(price),
        image: image || null
      }
    });
    
    res.status(201).json({
      success: true,
      message: 'Menu berhasil dibuat',
      data: menu
    });
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal membuat menu'
    });
  }
};

export const updateMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, size, price } = req.body;
    
    
    let image = req.body.image;
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }
    
    const menu = await prisma.coffee.findUnique({
      where: { id: parseInt(id) }
    });
    
    if (!menu) {
      return res.status(404).json({
        success: false,
        message: 'Menu tidak ditemukan'
      });
    }
    
    if (req.user.role !== 'admin' && menu.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki izin untuk mengubah menu ini'
      });
    }
    const updatedMenu = await prisma.coffee.update({
      where: { id: parseInt(id) },
      data: {
        name: name || undefined,
        size: size || undefined,
        price: price ? parseFloat(price) : undefined,
        image: image || undefined
      }
    });
    
    res.json({
      success: true,
      message: 'Menu berhasil diperbarui',
      data: updatedMenu
    });
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal memperbarui menu'
    });
  }
};

export const deleteMenu = async (req, res) => {
  try {
    const { id } = req.params
    
    const menu = await prisma.coffee.findUnique({
      where: { id: parseInt(id) }
    })
    
    if (!menu) {
      return res.status(404).json({
        success: false,
        message: 'Menu tidak ditemukan'
      })
    }
    
    await prisma.coffee.delete({
      where: { id: parseInt(id) }
    })
    
    res.json({
      success: true,
      message: 'Menu berhasil dihapus',
      data: null
    })
  } catch (error) {
    console.error('', error)
    res.status(500).json({
      success: false,
      message: 'Gagal menghapus menu'
    })
  }
}