import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import Order from '@/models/Order'

export async function GET(request, { params }) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    const { id } = await params
    await connectDB()

    const order = await Order.findById(id)
      .populate('user', 'name email')
      .lean()

    if (!order) return errorResponse('Order not found', 404)

    if (user.role !== 'admin' && order.user._id.toString() !== user.id) {
      return errorResponse('Unauthorized', 403)
    }

    return successResponse({ order })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    const { id } = await params
    await connectDB()

    const order = await Order.findById(id)
    if (!order) return errorResponse('Order not found', 404)

    const body = await request.json()

    if (user.role === 'admin') {
      const allowedFields = [
        'orderStatus',
        'paymentStatus',
        'trackingNumber',
        'notes',
      ]
      allowedFields.forEach((field) => {
        if (body[field] !== undefined) order[field] = body[field]
      })

      if (body.orderStatus === 'delivered') order.deliveredAt = new Date()
      if (body.orderStatus === 'cancelled') {
        order.cancelledAt = new Date()
        order.cancelReason = body.cancelReason || ''
      }
    } else {
      if (order.user.toString() !== user.id) {
        return errorResponse('Unauthorized', 403)
      }
      if (
        body.orderStatus === 'cancelled' &&
        order.orderStatus === 'pending'
      ) {
        order.orderStatus = 'cancelled'
        order.cancelledAt = new Date()
        order.cancelReason = body.cancelReason || 'Cancelled by customer'
      } else {
        return errorResponse('You can only cancel pending orders', 400)
      }
    }

    await order.save()
    return successResponse({ order })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
