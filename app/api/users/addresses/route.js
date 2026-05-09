import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import User from '@/models/User'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const dbUser = await User.findById(user.id).select('addresses')
    return successResponse({ addresses: dbUser.addresses })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    await connectDB()
    const address = await request.json()

    const dbUser = await User.findById(user.id)

    if (address.isDefault) {
      dbUser.addresses.forEach((a) => (a.isDefault = false))
    }

    dbUser.addresses.push(address)
    await dbUser.save()

    return successResponse({ addresses: dbUser.addresses }, 201)
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
