import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export const getLaporanHarian = async (req, res) => {
  try {
    const { date } = req.query
    
    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Tanggal harus diisi'
      })
    }
    
    const transaksi = await prisma.orderList.findMany({
      where: {
        orderDate: date
      },
      include: {
        orderDetails: {
          include: {
            coffee: true
          }
        }
      }
    })
    
    let totalPenjualan = 0
    let totalItem = 0
    
    transaksi.forEach(t => {
      t.orderDetails.forEach(detail => {
        totalPenjualan += detail.price
        totalItem += detail.quantity
      })
    })
    
    res.json({
      success: true,
      message: 'Laporan harian berhasil diambil',
      data: {
        date,
        totalTransaksi: transaksi.length,
        totalPenjualan,
        totalItem,
        transaksi
      }
    })
  } catch (error) {
    console.error('Get laporan harian error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil laporan harian'
    })
  }
}

export const getLaporanBulanan = async (req, res) => {
  try {
    const { year, month } = req.query
    
    if (!year || !month) {
      return res.status(400).json({
        success: false,
        message: 'Tahun dan bulan harus diisi'
      })
    }
    
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`
    const endDate = `${year}-${String(month).padStart(2, '0')}-31`
    
    const transaksi = await prisma.orderList.findMany({
      where: {
        orderDate: {
          gte: startDate,
          lte: endDate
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
    
    const dailyData = {}
    
    transaksi.forEach(t => {
      const day = t.orderDate
      if (!dailyData[day]) {
        dailyData[day] = {
          date: day,
          totalTransaksi: 0,
          totalPenjualan: 0,
          totalItem: 0
        }
      }
      
      dailyData[day].totalTransaksi++
      
      t.orderDetails.forEach(detail => {
        dailyData[day].totalPenjualan += detail.price
        dailyData[day].totalItem += detail.quantity
      })
    })
    
    const summary = Object.values(dailyData)
    
    const totalPenjualan = summary.reduce((sum, day) => sum + day.totalPenjualan, 0)
    const totalTransaksi = summary.reduce((sum, day) => sum + day.totalTransaksi, 0)
    const totalItem = summary.reduce((sum, day) => sum + day.totalItem, 0)
    
    res.json({
      success: true,
      message: 'Laporan bulanan berhasil diambil',
      data: {
        year,
        month,
        totalTransaksi,
        totalPenjualan,
        totalItem,
        dailySummary: summary
      }
    })
  } catch (error) {
    console.error('Get laporan bulanan error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil laporan bulanan'
    })
  }
}

export const getStatistik = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0]
    
    const todayTransaksi = await prisma.orderList.findMany({
      where: { orderDate: today },
      include: { orderDetails: true }
    })
    
    const currentMonth = new Date().getMonth() + 1
    const currentYear = new Date().getFullYear()
    const monthStart = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`
    
    const monthlyTransaksi = await prisma.orderList.findMany({
      where: {
        orderDate: {
          gte: monthStart
        }
      }
    })
    
    const totalUsers = await prisma.user.count()
    const totalKasir = await prisma.user.count({ where: { role: 'kasir' } })
    const totalAdmin = await prisma.user.count({ where: { role: 'admin' } })
    
    const totalCoffee = await prisma.coffee.count()
    
    let todayRevenue = 0
    todayTransaksi.forEach(t => {
      t.orderDetails.forEach(detail => {
        todayRevenue += detail.price
      })
    })
    
    const monthlyOrderDetails = await prisma.orderDetail.findMany({
      where: {
        order: {
          orderDate: {
            gte: monthStart
          }
        }
      }
    })
    
    let monthlyRevenue = 0
    monthlyOrderDetails.forEach(detail => {
      monthlyRevenue += detail.price
    })
    
    res.json({
      success: true,
      message: 'Statistik berhasil diambil',
      data: {
        today: {
          date: today,
          transactions: todayTransaksi.length,
          revenue: todayRevenue
        },
        thisMonth: {
          month: currentMonth,
          year: currentYear,
          transactions: monthlyTransaksi.length,
          revenue: monthlyRevenue
        },
        users: {
          total: totalUsers,
          admin: totalAdmin,
          kasir: totalKasir
        },
        menu: {
          totalItems: totalCoffee
        }
      }
    })
  } catch (error) {
    console.error('Get statistik error:', error)
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil statistik'
    })
  }
}