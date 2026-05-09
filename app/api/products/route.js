import { connectDB } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse, slugify } from '@/lib/utils'
import Product from '@/models/Product'

export async function GET(request) {
  try {
    await connectDB()
    const { searchParams } = request.nextUrl

    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const subcategory = searchParams.get('subcategory') || ''
    const minPrice = parseFloat(searchParams.get('minPrice') || '0')
    const maxPrice = parseFloat(searchParams.get('maxPrice') || '99999')
    const size = searchParams.get('size') || ''
    const color = searchParams.get('color') || ''
    const sort = searchParams.get('sort') || 'newest'
    const featured = searchParams.get('featured') === 'true'

    const query = { isActive: true }

    if (search) {
      query.$text = { $search: search }
    }
    if (category) query.category = category
    if (subcategory) query.subcategory = subcategory
    if (minPrice || maxPrice < 99999) {
      query.price = { $gte: minPrice, $lte: maxPrice }
    }
    if (size) query['variants.size'] = size
    if (color) query['variants.color'] = { $regex: color, $options: 'i' }
    if (featured) query.isFeatured = true

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      popular: { totalSold: -1 },
      rating: { 'ratings.average': -1 },
    }

    const skip = (page - 1) * limit
    const [products, total] = await Promise.all([
      Product.find(query)
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(query),
    ])

    return successResponse({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return errorResponse('Unauthorized', 403)
    }

    await connectDB()
    const body = await request.json()

    if (!body.slug) {
      body.slug = slugify(body.name)
    }

    const product = await Product.create(body)
    return successResponse({ product }, 201)
  } catch (error) {
    if (error.code === 11000) {
      return errorResponse('Product with this slug already exists', 409)
    }
    return errorResponse(error.message, 500)
  }
}
