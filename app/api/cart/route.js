import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import Cart from '@/models/Cart'
import Product from '@/models/Product'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const cart = await Cart.findOne({ user: user.id })
      .populate('items.product', 'name images price slug isActive')
      .lean()

    return successResponse({ cart: cart || { items: [] } })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const { productId, quantity = 1, size, color } = await request.json()

    const product = await Product.findById(productId)
    if (!product || !product.isActive) {
      return errorResponse('Product not found', 404)
    }

    const variant = product.variants.find(
      (v) => v.size === size && v.color === color
    )
    if (!variant) return errorResponse('Variant not found', 404)
    if (variant.stock < quantity) return errorResponse('Insufficient stock', 400)

    let cart = await Cart.findOne({ user: user.id })
    if (!cart) {
      cart = new Cart({ user: user.id, items: [] })
    }

    const existingIdx = cart.items.findIndex(
      (i) =>
        i.product.toString() === productId &&
        i.size === size &&
        i.color === color
    )

    if (existingIdx > -1) {
      cart.items[existingIdx].quantity += quantity
    } else {
      cart.items.push({
        product: productId,
        quantity,
        size,
        color,
        price: product.price,
      })
    }

    await cart.save()
    await cart.populate('items.product', 'name images price slug isActive')

    return successResponse({ cart })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function PUT(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const { itemId, quantity } = await request.json()

    const cart = await Cart.findOne({ user: user.id })
    if (!cart) return errorResponse('Cart not found', 404)

    const item = cart.items.id(itemId)
    if (!item) return errorResponse('Item not found', 404)

    if (quantity <= 0) {
      cart.items.pull(itemId)
    } else {
      item.quantity = quantity
    }

    await cart.save()
    await cart.populate('items.product', 'name images price slug isActive')

    return successResponse({ cart })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function DELETE(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const { searchParams } = request.nextUrl
    const itemId = searchParams.get('itemId')

    const cart = await Cart.findOne({ user: user.id })
    if (!cart) return errorResponse('Cart not found', 404)

    if (itemId) {
      cart.items.pull(itemId)
    } else {
      cart.items = []
    }

    await cart.save()
    return successResponse({ cart })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
