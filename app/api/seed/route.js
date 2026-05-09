import { connectDB } from '@/lib/db'
import { successResponse, errorResponse } from '@/lib/utils'
import User from '@/models/User'
import Product from '@/models/Product'
import Order from '@/models/Order'
import Cart from '@/models/Cart'
import Review from '@/models/Review'

const COLORS = [
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Black', hex: '#000000' },
  { name: 'Navy', hex: '#1B2A4A' },
  { name: 'Olive', hex: '#6B6B47' },
  { name: 'Charcoal', hex: '#36454F' },
  { name: 'Beige', hex: '#D8C9A3' },
  { name: 'Stone', hex: '#B2A99A' },
  { name: 'Slate', hex: '#708090' },
]

const SIZES = ['S', 'M', 'L', 'XL']

function makeVariants(colors, sizes = SIZES, stockPerVariant = 15) {
  const variants = []
  for (const color of colors) {
    for (const size of sizes) {
      variants.push({
        size,
        color: color.name,
        colorHex: color.hex,
        stock: stockPerVariant,
      })
    }
  }
  return variants
}

const products = [
  {
    name: 'QASAF Classic Oxford Shirt',
    slug: 'qasaf-classic-oxford-shirt',
    description:
      'A timeless Oxford shirt crafted from 100% premium cotton. Perfect for both formal meetings and casual weekends. Features a button-down collar and chest pocket.',
    price: 2800,
    comparePrice: 3500,
    category: 'shirts',
    subcategory: 'Dress Shirts',
    images: [
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600',
      'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600',
    ],
    variants: makeVariants([COLORS[0], COLORS[1], COLORS[2]]),
    isFeatured: true,
    tags: ['oxford', 'formal', 'classic', 'cotton'],
  },
  {
    name: 'QASAF Linen Summer Shirt',
    slug: 'qasaf-linen-summer-shirt',
    description:
      'Breathable linen construction for warm weather comfort. Relaxed fit with a casual collar. Available in neutral tones that pair with everything.',
    price: 3200,
    comparePrice: 4000,
    category: 'shirts',
    subcategory: 'Linen Shirts',
    images: [
      'https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=600',
      'https://images.unsplash.com/photo-1602810316498-ab67cf68c8e1?w=600',
    ],
    variants: makeVariants([COLORS[0], COLORS[5], COLORS[6]]),
    isFeatured: true,
    tags: ['linen', 'summer', 'casual', 'breathable'],
  },
  {
    name: 'QASAF Casual Flannel Shirt',
    slug: 'qasaf-casual-flannel-shirt',
    description:
      'Soft flannel fabric with a brushed finish for a cozy feel. Features a relaxed fit and patch pockets. Perfect for layering in cooler weather.',
    price: 2400,
    comparePrice: 3000,
    category: 'shirts',
    subcategory: 'Casual Shirts',
    images: [
      'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600',
    ],
    variants: makeVariants([COLORS[1], COLORS[4], COLORS[3]]),
    isFeatured: false,
    tags: ['flannel', 'casual', 'cozy', 'winter'],
  },
  {
    name: 'QASAF Essential Crew Tee',
    slug: 'qasaf-essential-crew-tee',
    description:
      'Our signature essential tee made from 180gsm combed cotton. Perfectly weighted — not too thin, not too heavy. A wardrobe staple you\'ll reach for daily.',
    price: 1200,
    comparePrice: 1500,
    category: 't-shirts',
    subcategory: '',
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
      'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600',
    ],
    variants: makeVariants(COLORS.slice(0, 5), SIZES, 25),
    isFeatured: true,
    tags: ['essential', 'basic', 'cotton', 'everyday'],
  },
  {
    name: 'QASAF Graphic Print Tee',
    slug: 'qasaf-graphic-print-tee',
    description:
      'Bold minimalist graphic on premium cotton. Screen printed with water-based inks for durability and softness. Express yourself without saying a word.',
    price: 1500,
    comparePrice: 1800,
    category: 't-shirts',
    subcategory: '',
    images: [
      'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600',
    ],
    variants: makeVariants([COLORS[0], COLORS[1]], SIZES, 20),
    isFeatured: false,
    tags: ['graphic', 'print', 'streetwear', 'cotton'],
  },
  {
    name: 'QASAF Pique Polo',
    slug: 'qasaf-pique-polo',
    description:
      'Classic pique polo in a refined silhouette. Three-button placket, ribbed collar and cuffs. Versatile enough for smart-casual settings.',
    price: 2200,
    comparePrice: 2800,
    category: 'polo-shirts',
    subcategory: '',
    images: [
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600',
      'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=600',
    ],
    variants: makeVariants([COLORS[0], COLORS[1], COLORS[2], COLORS[7]], SIZES, 20),
    isFeatured: true,
    tags: ['polo', 'pique', 'smart-casual', 'classic'],
  },
  {
    name: 'QASAF Oversized Hoodie',
    slug: 'qasaf-oversized-hoodie',
    description:
      'Heavyweight 380gsm fleece hoodie with a relaxed oversized fit. Kangaroo pocket, adjustable drawstring, and ribbed cuffs. Built for all-day comfort.',
    price: 4500,
    comparePrice: 5500,
    category: 'outerwear',
    subcategory: 'Hoodies',
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600',
      'https://images.unsplash.com/photo-1509942774463-acf339cf87d5?w=600',
    ],
    variants: makeVariants([COLORS[1], COLORS[4], COLORS[2]], SIZES, 15),
    isFeatured: true,
    tags: ['hoodie', 'oversized', 'fleece', 'streetwear'],
  },
  {
    name: 'QASAF Classic Crewneck Sweatshirt',
    slug: 'qasaf-classic-crewneck-sweatshirt',
    description:
      'A clean, minimal crewneck sweatshirt in midweight fleece. No logos, no fuss — just quality construction and a great fit.',
    price: 3500,
    comparePrice: 4200,
    category: 'outerwear',
    subcategory: 'Sweatshirts',
    images: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600',
    ],
    variants: makeVariants([COLORS[0], COLORS[1], COLORS[4], COLORS[5]], SIZES, 18),
    isFeatured: false,
    tags: ['sweatshirt', 'crewneck', 'minimal', 'fleece'],
  },
  {
    name: 'QASAF Slim Cotton Trousers',
    slug: 'qasaf-slim-cotton-trousers',
    description:
      'Tailored slim-fit trousers in a cotton-stretch blend. Clean, flat-front design with a mid-rise waist. Versatile for both office and casual settings.',
    price: 3800,
    comparePrice: 4500,
    category: 'trousers',
    subcategory: 'Cotton Trousers',
    images: [
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600',
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600',
    ],
    variants: makeVariants([COLORS[1], COLORS[4], COLORS[7]], ['S', 'M', 'L', 'XL'], 12),
    isFeatured: true,
    tags: ['trousers', 'slim', 'cotton', 'formal'],
  },
  {
    name: 'QASAF Fleece Joggers',
    slug: 'qasaf-fleece-joggers',
    description:
      'Cozy fleece joggers with an elastic waistband and tapered leg. Side pockets and back pocket. The perfect off-duty pant.',
    price: 2800,
    comparePrice: 3500,
    category: 'trousers',
    subcategory: 'Fleece Trousers',
    images: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600',
    ],
    variants: makeVariants([COLORS[1], COLORS[4], COLORS[0]], SIZES, 20),
    isFeatured: false,
    tags: ['joggers', 'fleece', 'casual', 'comfort'],
  },
  {
    name: 'QASAF Relaxed Linen Trousers',
    slug: 'qasaf-relaxed-linen-trousers',
    description:
      'Wide-leg linen trousers for an effortlessly stylish summer look. Drawstring waist, side pockets. Light, breathable and incredibly comfortable.',
    price: 3200,
    comparePrice: 4000,
    category: 'trousers',
    subcategory: 'Cotton Trousers',
    images: [
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600',
    ],
    variants: makeVariants([COLORS[0], COLORS[5], COLORS[6]], SIZES, 10),
    isFeatured: false,
    tags: ['linen', 'relaxed', 'summer', 'wide-leg'],
  },
  {
    name: 'QASAF Slim Fit Dress Shirt',
    slug: 'qasaf-slim-fit-dress-shirt',
    description:
      'A sharp slim-fit dress shirt in premium poplin cotton. Perfect for formal occasions or paired with dark trousers for a polished look.',
    price: 3000,
    comparePrice: 3800,
    category: 'shirts',
    subcategory: 'Dress Shirts',
    images: [
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600',
    ],
    variants: makeVariants([COLORS[0], COLORS[1], COLORS[2]], SIZES, 15),
    isFeatured: false,
    tags: ['dress shirt', 'slim fit', 'formal', 'poplin'],
  },
]

export async function POST() {
  try {
    if (process.env.NODE_ENV === 'production') {
      return errorResponse('Seed not allowed in production', 403)
    }

    await connectDB()

    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Cart.deleteMany({}),
      Review.deleteMany({}),
    ])

    const admin = await User.create({
      name: 'QASAF Admin',
      email: process.env.ADMIN_EMAIL || 'admin@qasaf.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123456',
      role: 'admin',
    })

    const [user1, user2] = await User.create([
      {
        name: 'Ahmed Khan',
        email: 'ahmed@example.com',
        password: 'password123',
        phone: '03001234567',
      },
      {
        name: 'Fatima Malik',
        email: 'fatima@example.com',
        password: 'password123',
        phone: '03121234567',
      },
    ])

    const createdProducts = await Product.create(products)

    const reviews = []
    for (const product of createdProducts.slice(0, 6)) {
      reviews.push(
        {
          product: product._id,
          user: user1._id,
          rating: 5,
          title: 'Excellent quality!',
          body: 'The fabric quality is outstanding. Fits perfectly and looks even better in person.',
          verified: true,
        },
        {
          product: product._id,
          user: user2._id,
          rating: 4,
          title: 'Very good',
          body: 'Great product, comfortable to wear. Would definitely buy again.',
          verified: true,
        }
      )
    }

    await Review.create(reviews)

    for (const product of createdProducts.slice(0, 6)) {
      await Product.findByIdAndUpdate(product._id, {
        'ratings.average': 4.5,
        'ratings.count': 2,
        totalSold: Math.floor(Math.random() * 80) + 20,
      })
    }

    return Response.json({
      success: true,
      message: 'Database seeded successfully',
      counts: {
        users: 3,
        products: createdProducts.length,
        reviews: reviews.length,
      },
      credentials: {
        admin: { email: 'admin@qasaf.com', password: 'Admin@123456' },
        user: { email: 'ahmed@example.com', password: 'password123' },
      },
    })
  } catch (error) {
    return errorResponse(error.message, 500)
  }
}
