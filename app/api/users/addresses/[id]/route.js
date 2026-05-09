import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import User from '@/models/User'

export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    const { id } = await params
    await connectDB()

    const updates = await request.json()
    const dbUser = await User.findById(user.id)

    if (updates.isDefault) {
      dbUser.addresses.forEach((a) => (a.isDefault = false))
    }

    const address = dbUser.addresses.id(id)
    if (!address) return errorResponse('Address not found', 404)

    Object.assign(address, updates)
    await dbUser.save()

    return successResponse({ addresses: dbUser.addresses })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request)
    if (!user) return errorResponse('Unauthorized', 401)

    const { id } = await params
    await connectDB()

    const dbUser = await User.findById(user.id)
    dbUser.addresses.pull(id)
    await dbUser.save()

    return successResponse({ addresses: dbUser.addresses })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
