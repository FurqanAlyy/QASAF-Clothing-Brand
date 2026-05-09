import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import Order from '@/models/Order'
import Product from '@/models/Product'
import User from '@/models/User'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return errorResponse('Unauthorized', 403)
    }

    await connectDB()

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

    const [
      totalOrders,
      monthOrders,
      lastMonthOrders,
      totalUsers,
      totalProducts,
      revenueData,
      topProducts,
      recentOrders,
      ordersByStatus,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Order.countDocuments({
        createdAt: { $gte: startOfLastMonth, $lt: startOfMonth },
      }),
      User.countDocuments({ role: 'user' }),
      Product.countDocuments({ isActive: true }),
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        {
          $group: {
            _id: null,
            total: { $sum: '$total' },
            monthTotal: {
              $sum: {
                $cond: [{ $gte: ['$createdAt', startOfMonth] }, '$total', 0],
              },
            },
          },
        },
      ]),
      Product.find({ isActive: true })
        .sort({ totalSold: -1 })
        .limit(5)
        .select('name images totalSold price')
        .lean(),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
    ])

    const revenue = revenueData[0] || { total: 0, monthTotal: 0 }

    return successResponse({
      stats: {
        totalOrders,
        monthOrders,
        lastMonthOrders,
        totalUsers,
        totalProducts,
        totalRevenue: revenue.total,
        monthRevenue: revenue.monthTotal,
      },
      topProducts,
      recentOrders,
      ordersByStatus,
    })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
