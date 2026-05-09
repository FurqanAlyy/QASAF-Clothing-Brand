import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import User from '@/models/User'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const dbUser = await User.findById(user.id).select('-password -refreshTokens')
    if (!dbUser) return errorResponse('User not found', 404)

    return successResponse({ user: dbUser })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function PUT(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const { name, phone, avatar } = await request.json()

    const dbUser = await User.findByIdAndUpdate(
      user.id,
      { name, phone, avatar },
      { new: true, runValidators: true }
    ).select('-password -refreshTokens')

    return successResponse({ user: dbUser })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
