import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const getAllTransaksi = async (req, res) => {
  try {
    const { startDate, endDate } = req.query
    
    const whereClause = {}
    
    if (startDate && endDate) {
      whereClause.orderDate = {
        gte: startDate,
        lte: endDate
      }
    }
    
    const transaksi = await prisma.orderList.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        orderDetails: {
          include: {
            coffee: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    
    const transaksiWithTotals = transaksi.map(t => {
      const total = t.orderDetails.reduce((sum, detail) => sum + detail.price, 0)
      return {
        ...t,
        total
      }
    })
    
    res.json({
      success: true,
      message: 'Transaksi berhasil diambil',
      data: transaksiWithTotals
    })
  } catch (error) {
    console.error('Get all transaksi error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data transaksi'
    })
  }
}

export const getAllTransaksiById = async (req, res) => {
  try {
    const { id } = req.params
    
    const transaksi = await prisma.orderList.findUnique({
      where: { id: parseInt(id) },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        orderDetails: {
          include: {
            coffee: true
          }
        }
      }
    })
    
    if (!transaksi) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi tidak ditemukan'
      })
    }
    
    const total = transaksi.orderDetails.reduce((sum, detail) => sum + detail.price, 0)
    
    res.json({
      success: true,
      message: 'Transaksi berhasil diambil',
      data: {
        ...transaksi,
        total
      }
    })
  } catch (error) {
    console.error('Get all transaksi by id error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data transaksi'
    })
  }
}

export const createTransaksi = async (req, res) => {
  try {
    const { customerName, orderType, orderDate, items } = req.body
    
    if (!customerName || !orderType || !orderDate || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Customer name, order type, order date, and items wajib diisi'
      })
    }
    
    let total = 0
    const orderDetails = []
    
    for (const item of items) {
      const coffee = await prisma.coffee.findUnique({
        where: { id: item.coffeeId }
      })
      
      if (!coffee) {
        return res.status(404).json({
          success: false,
          message: `Coffee dengan id ${item.coffeeId} tidak ditemukan`
        })
      }
      
      const itemTotal = coffee.price * item.quantity
      total += itemTotal
      
      orderDetails.push({
        coffeeId: item.coffeeId,
        quantity: item.quantity,
        price: itemTotal
      })
    }
    
    const transaksi = await prisma.orderList.create({
      data: {
        customerName,
        orderType,
        orderDate,
        userId: req.user?.id || null,
        orderDetails: {
          create: orderDetails
        }
      },
      include: {
        orderDetails: {
          include: {
            coffee: true
          }
        }
      }
    })
    
    res.status(201).json({
      success: true,
      message: 'Transaksi berhasil dibuat',
      data: {
        ...transaksi,
        total
      }
    })
  } catch (error) {
    console.error('Create transaksi error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal membuat transaksi'
    })
  }
}

export const updateTransaksi = async (req, res) => {
  try {
    const { id } = req.params
    const { customerName, orderType, orderDate } = req.body
    
    const transaksi = await prisma.orderList.findUnique({
      where: { id: parseInt(id) }
    })
    
    if (!transaksi) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi tidak ditemukan'
      })
    }
    
    if (req.user.role !== 'admin' && transaksi.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki izin untuk mengubah transaksi ini'
      })
    }
    
    const updatedTransaksi = await prisma.orderList.update({
      where: { id: parseInt(id) },
      data: {
        customerName: customerName || transaksi.customerName,
        orderType: orderType || transaksi.orderType,
        orderDate: orderDate || transaksi.orderDate
      },
      include: {
        orderDetails: {
          include: {
            coffee: true
          }
        }
      }
    })
    
    res.json({
      success: true,
      message: 'Transaksi berhasil diperbarui',
      data: updatedTransaksi
    })
  } catch (error) {
    console.error('Update transaksi error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal memperbarui transaksi'
    })
  }
}

export const deleteTransaksi = async (req, res) => {
  try {
    const { id } = req.params
    
    const transaksi = await prisma.orderList.findUnique({
      where: { id: parseInt(id) }
    })
    
    if (!transaksi) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi tidak ditemukan'
      })
    }
    
    await prisma.orderList.delete({
      where: { id: parseInt(id) }
    })
    
    res.json({
      success: true,
      message: 'Transaksi berhasil dihapus',
      data: null
    })
  } catch (error) {
    console.error('Delete transaksi error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal menghapus transaksi'
    })
  }
}