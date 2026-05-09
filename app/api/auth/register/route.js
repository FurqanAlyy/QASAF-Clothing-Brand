import { connectDB } from '@/lib/db'
import { signAccessToken, signRefreshToken, setRefreshTokenCookie } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import User from '@/models/User'

export async function POST(request) {
  try {
    await connectDB()
    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return errorResponse('Name, email, and password are required')
    }

    if (password.length < 6) {
      return errorResponse('Password must be at least 6 characters')
    }

    const exists = await User.findOne({ email })
    if (exists) return errorResponse('Email already registered', 409)

    const user = await User.create({ name, email, password })

    const payload = { id: user._id.toString(), role: user.role }
    const accessToken = signAccessToken(payload)
    const refreshToken = signRefreshToken(payload)

    user.refreshTokens.push(refreshToken)
    await user.save()

    await setRefreshTokenCookie(refreshToken)

    return successResponse({ user: user.toPublic(), accessToken }, 201)
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
