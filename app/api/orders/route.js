import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import Order from '@/models/Order'
import Cart from '@/models/Cart'
import Product from '@/models/Product'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const { searchParams } = request.nextUrl
    const page = parseInt(searchParams.get('page') || '1')
    const limit = 10
    const skip = (page - 1) * limit

    const query = user.role === 'admin' ? {} : { user: user.id }

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(query),
    ])

    return successResponse({
      orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const { shippingAddress, paymentMethod, notes } = await request.json()

    const cart = await Cart.findOne({ user: user.id }).populate('items.product')
    if (!cart || cart.items.length === 0) {
      return errorResponse('Cart is empty', 400)
    }

    for (const item of cart.items) {
      const variant = item.product.variants.find(
        (v) => v.size === item.size && v.color === item.color
      )
      if (!variant || variant.stock < item.quantity) {
        return errorResponse(
          `Insufficient stock for ${item.product.name} (${item.size}, ${item.color})`,
          400
        )
      }
    }

    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )
    const shippingCost = subtotal >= 3000 ? 0 : 200
    const total = subtotal + shippingCost

    const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.images[0] || '',
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      price: item.price,
    }))

    const order = await Order.create({
      user: user.id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      shippingCost,
      total,
      notes: notes || '',
    })

    for (const item of cart.items) {
      await Product.updateOne(
        {
          _id: item.product._id,
          'variants.size': item.size,
          'variants.color': item.color,
        },
        {
          $inc: {
            'variants.$.stock': -item.quantity,
            totalSold: item.quantity,
          },
        }
      )
    }

    cart.items = []
    await cart.save()

    return successResponse({ order }, 201)
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
