import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import cloudinary from '@/lib/cloudinary'

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return errorResponse('Unauthorized', 403)
    }

    const formData = await request.formData()
    const file = formData.get('file')

    if (!file) return errorResponse('No file provided', 400)
    if (!file.type.startsWith('image/')) {
      return errorResponse('Only image files are allowed', 400)
    }
    if (file.size > 10 * 1024 * 1024) {
      return errorResponse('File exceeds 10MB limit', 400)
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: 'qasaf/products',
            resource_type: 'image',
            transformation: [{ quality: 'auto', fetch_format: 'auto' }],
          },
          (error, result) => {
            if (error) reject(error)
            else resolve(result)
          }
        )
        .end(buffer)
    })

    return successResponse({ url: result.secure_url, publicId: result.public_id }, 201)
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function DELETE(request) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return errorResponse('Unauthorized', 403)
    }

    const { searchParams } = new URL(request.url)
    const publicId = searchParams.get('publicId')

    if (!publicId) return errorResponse('publicId is required', 400)

    await cloudinary.uploader.destroy(publicId)
    return successResponse({ deleted: true })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
