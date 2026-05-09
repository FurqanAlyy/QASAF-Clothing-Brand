import { connectDB } from '@/lib/db'
import { signAccessToken, signRefreshToken, setRefreshTokenCookie } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import User from '@/models/User'

export async function POST(request) {
  try {
    await connectDB()
    const { email, password } = await request.json()

    if (!email || !password) {
      return errorResponse('Email and password are required')
    }

    const user = await User.findOne({ email })
    if (!user || !user.isActive) {
      return errorResponse('Invalid credentials', 401)
    }

    const valid = await user.comparePassword(password)
    if (!valid) return errorResponse('Invalid credentials', 401)

    const payload = { id: user._id.toString(), role: user.role }
    const accessToken = signAccessToken(payload)
    const refreshToken = signRefreshToken(payload)

    user.refreshTokens.push(refreshToken)
    if (user.refreshTokens.length > 5) {
      user.refreshTokens = user.refreshTokens.slice(-5)
    }
    await user.save()

    await setRefreshTokenCookie(refreshToken)

    return successResponse({ user: user.toPublic(), accessToken })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
