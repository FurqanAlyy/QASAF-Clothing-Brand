import { connectDB } from '@/lib/db'
import { getAuthUser, getRefreshTokenFromCookie, clearRefreshTokenCookie } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import User from '@/models/User'

export async function POST(request) {
  try {
    const refreshToken = await getRefreshTokenFromCookie()

    if (refreshToken) {
      await connectDB()
      const user = await getAuthUser(request)
      if (user) {
        await User.findByIdAndUpdate(user.id, {
          $pull: { refreshTokens: refreshToken },
        })
      }
    }

    await clearRefreshTokenCookie()
    return successResponse({ message: 'Logged out successfully' })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
