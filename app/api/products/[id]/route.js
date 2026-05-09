import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import Product from '@/models/Product'
import Review from '@/models/Review'

export async function GET(request, { params }) {
  try {
    const { id } = await params
    await connectDB()

    const isSlug = !id.match(/^[0-9a-fA-F]{24}$/)
    const query = isSlug ? { slug: id, isActive: true } : { _id: id }

    const product = await Product.findOne(query).lean()
    if (!product) return errorResponse('Product not found', 404)

    const reviews = await Review.find({ product: product._id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean()

    return successResponse({ product, reviews })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return errorResponse('Unauthorized', 403)
    }

    const { id } = await params
    await connectDB()

    const body = await request.json()
    const product = await Product.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    })

    if (!product) return errorResponse('Product not found', 404)
    return successResponse({ product })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return errorResponse('Unauthorized', 403)
    }

    const { id } = await params
    await connectDB()

    await Product.findByIdAndUpdate(id, { isActive: false })
    return successResponse({ message: 'Product deactivated' })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
