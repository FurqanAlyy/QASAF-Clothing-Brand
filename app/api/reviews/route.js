import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import Review from '@/models/Review'
import Product from '@/models/Product'
import Order from '@/models/Order'

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const { productId, rating, title, body } = await request.json()

    const purchased = await Order.findOne({
      user: user.id,
      'items.product': productId,
      orderStatus: 'delivered',
    })

    const existing = await Review.findOne({ product: productId, user: user.id })
    if (existing) return errorResponse('You have already reviewed this product', 409)

    const review = await Review.create({
      product: productId,
      user: user.id,
      rating,
      title,
      body,
      verified: !!purchased,
    })

    const reviews = await Review.find({ product: productId })
    const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    await Product.findByIdAndUpdate(productId, {
      'ratings.average': Math.round(avg * 10) / 10,
      'ratings.count': reviews.length,
    })

    await review.populate('user', 'name avatar')
    return successResponse({ review }, 201)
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
    const reviewId = searchParams.get('id')

    const review = await Review.findById(reviewId)
    if (!review) return errorResponse('Review not found', 404)

    if (review.user.toString() !== user.id && user.role !== 'admin') {
      return errorResponse('Unauthorized', 403)
    }

    const productId = review.product
    await review.deleteOne()

    const reviews = await Review.find({ product: productId })
    const avg = reviews.length
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0
    await Product.findByIdAndUpdate(productId, {
      'ratings.average': Math.round(avg * 10) / 10,
      'ratings.count': reviews.length,
    })

    return successResponse({ message: 'Review deleted' })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
