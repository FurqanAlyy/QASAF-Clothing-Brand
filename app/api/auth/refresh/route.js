import { connectDB } from '@/lib/db'
import {
  verifyRefreshToken,
  signAccessToken,
  signRefreshToken,
  getRefreshTokenFromCookie,
  setRefreshTokenCookie,
} from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import User from '@/models/User'

export async function POST() {
  try {
    const oldToken = await getRefreshTokenFromCookie()
    if (!oldToken) return errorResponse('No refresh token', 401)

    const decoded = verifyRefreshToken(oldToken)
    if (!decoded) return errorResponse('Invalid refresh token', 401)

    await connectDB()
    const user = await User.findById(decoded.id)
    if (!user || !user.refreshTokens.includes(oldToken)) {
      return errorResponse('Refresh token revoked', 401)
    }

    const payload = { id: user._id.toString(), role: user.role }
    const accessToken = signAccessToken(payload)
    const newRefreshToken = signRefreshToken(payload)

    user.refreshTokens = user.refreshTokens.filter((t) => t !== oldToken)
    user.refreshTokens.push(newRefreshToken)
    await user.save()

    await setRefreshTokenCookie(newRefreshToken)

    return successResponse({ accessToken })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
