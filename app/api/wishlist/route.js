import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import User from '@/models/User'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const dbUser = await User.findById(user.id)
      .populate('wishlist', 'name images price slug ratings')
      .lean()

    return successResponse({ wishlist: dbUser?.wishlist || [] })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const { productId } = await request.json()

    const dbUser = await User.findById(user.id)
    const exists = dbUser.wishlist.includes(productId)

    if (exists) {
      dbUser.wishlist = dbUser.wishlist.filter(
        (id) => id.toString() !== productId
      )
    } else {
      dbUser.wishlist.push(productId)
    }

    await dbUser.save()
    return successResponse({
      wishlisted: !exists,
      message: !exists ? 'Added to wishlist' : 'Removed from wishlist',
    })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
