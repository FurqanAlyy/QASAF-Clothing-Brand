import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const MONGODB_URI = process.env.MONGODB_URI

const addressSchema = new mongoose.Schema({ label: String, fullName: String, phone: String, street: String, city: String, state: String, postalCode: String, isDefault: Boolean })
const userSchema = new mongoose.Schema({ name: String, email: { type: String, unique: true }, password: String, role: { type: String, default: 'user' }, phone: { type: String, default: '' }, addresses: [addressSchema], wishlist: [], refreshTokens: [], isActive: { type: Boolean, default: true } }, { timestamps: true })
const variantSchema = new mongoose.Schema({ size: String, color: String, colorHex: String, stock: Number })
const productSchema = new mongoose.Schema({ name: String, slug: { type: String, unique: true }, description: String, price: Number, comparePrice: Number, category: String, subcategory: String, images: [String], variants: [variantSchema], tags: [String], isFeatured: Boolean, isActive: { type: Boolean, default: true }, ratings: { average: { type: Number, default: 0 }, count: { type: Number, default: 0 } }, totalSold: { type: Number, default: 0 } }, { timestamps: true })
const reviewSchema = new mongoose.Schema({ product: mongoose.Schema.Types.ObjectId, user: mongoose.Schema.Types.ObjectId, rating: Number, title: String, body: String, verified: Boolean }, { timestamps: true })
const cartSchema = new mongoose.Schema({ user: mongoose.Schema.Types.ObjectId, items: [] }, { timestamps: true })
const orderSchema = new mongoose.Schema({ orderNumber: String, user: mongoose.Schema.Types.ObjectId, items: [], shippingAddress: {}, paymentMethod: String, paymentStatus: { type: String, default: 'pending' }, orderStatus: { type: String, default: 'pending' }, subtotal: Number, shippingCost: Number, total: Number }, { timestamps: true })

const User = mongoose.model('User', userSchema)
const Product = mongoose.model('Product', productSchema)
const Review = mongoose.model('Review', reviewSchema)
const Cart = mongoose.model('Cart', cartSchema)
const Order = mongoose.model('Order', orderSchema)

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

function makeVariants(colors, sizes = SIZES, stock = 15) {
  const variants = []
  for (const color of colors) {
    for (const size of sizes) {
      variants.push({ size, color: color.name, colorHex: color.hex, stock })
    }
  }
  return variants
}

const products = [
  { name: 'QASAF Classic Oxford Shirt', slug: 'qasaf-classic-oxford-shirt', description: 'A timeless Oxford shirt crafted from 100% premium cotton. Perfect for both formal meetings and casual weekends.', price: 2800, comparePrice: 3500, category: 'shirts', subcategory: 'Dress Shirts', images: ['https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600', 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600'], variants: makeVariants([COLORS[0], COLORS[1], COLORS[2]]), isFeatured: true, tags: ['oxford', 'formal', 'classic', 'cotton'] },
  { name: 'QASAF Linen Summer Shirt', slug: 'qasaf-linen-summer-shirt', description: 'Breathable linen construction for warm weather comfort. Relaxed fit with a casual collar.', price: 3200, comparePrice: 4000, category: 'shirts', subcategory: 'Linen Shirts', images: ['https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=600'], variants: makeVariants([COLORS[0], COLORS[5], COLORS[6]]), isFeatured: true, tags: ['linen', 'summer', 'casual'] },
  { name: 'QASAF Casual Flannel Shirt', slug: 'qasaf-casual-flannel-shirt', description: 'Soft flannel fabric with a brushed finish for a cozy feel. Features a relaxed fit and patch pockets.', price: 2400, comparePrice: 3000, category: 'shirts', subcategory: 'Casual Shirts', images: ['https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600'], variants: makeVariants([COLORS[1], COLORS[4], COLORS[3]]), isFeatured: false, tags: ['flannel', 'casual', 'cozy'] },
  { name: 'QASAF Essential Crew Tee', slug: 'qasaf-essential-crew-tee', description: 'Our signature essential tee made from 180gsm combed cotton. A wardrobe staple.', price: 1200, comparePrice: 1500, category: 't-shirts', subcategory: '', images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600', 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600'], variants: makeVariants(COLORS.slice(0, 5), SIZES, 25), isFeatured: true, tags: ['essential', 'basic', 'cotton'] },
  { name: 'QASAF Graphic Print Tee', slug: 'qasaf-graphic-print-tee', description: 'Bold minimalist graphic on premium cotton. Screen printed with water-based inks.', price: 1500, comparePrice: 1800, category: 't-shirts', subcategory: '', images: ['https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600'], variants: makeVariants([COLORS[0], COLORS[1]], SIZES, 20), isFeatured: false, tags: ['graphic', 'print', 'streetwear'] },
  { name: 'QASAF Pique Polo', slug: 'qasaf-pique-polo', description: 'Classic pique polo in a refined silhouette. Three-button placket, ribbed collar and cuffs.', price: 2200, comparePrice: 2800, category: 'polo-shirts', subcategory: '', images: ['https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600'], variants: makeVariants([COLORS[0], COLORS[1], COLORS[2], COLORS[7]], SIZES, 20), isFeatured: true, tags: ['polo', 'pique', 'smart-casual'] },
  { name: 'QASAF Oversized Hoodie', slug: 'qasaf-oversized-hoodie', description: 'Heavyweight 380gsm fleece hoodie with a relaxed oversized fit. Kangaroo pocket, adjustable drawstring.', price: 4500, comparePrice: 5500, category: 'outerwear', subcategory: 'Hoodies', images: ['https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600', 'https://images.unsplash.com/photo-1509942774463-acf339cf87d5?w=600'], variants: makeVariants([COLORS[1], COLORS[4], COLORS[2]], SIZES, 15), isFeatured: true, tags: ['hoodie', 'oversized', 'fleece'] },
  { name: 'QASAF Classic Crewneck Sweatshirt', slug: 'qasaf-classic-crewneck-sweatshirt', description: 'A clean, minimal crewneck sweatshirt in midweight fleece. No logos, no fuss.', price: 3500, comparePrice: 4200, category: 'outerwear', subcategory: 'Sweatshirts', images: ['https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600'], variants: makeVariants([COLORS[0], COLORS[1], COLORS[4], COLORS[5]], SIZES, 18), isFeatured: false, tags: ['sweatshirt', 'crewneck', 'minimal'] },
  { name: 'QASAF Slim Cotton Trousers', slug: 'qasaf-slim-cotton-trousers', description: 'Tailored slim-fit trousers in a cotton-stretch blend. Clean, flat-front design.', price: 3800, comparePrice: 4500, category: 'trousers', subcategory: 'Cotton Trousers', images: ['https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600'], variants: makeVariants([COLORS[1], COLORS[4], COLORS[7]], SIZES, 12), isFeatured: true, tags: ['trousers', 'slim', 'cotton'] },
  { name: 'QASAF Fleece Joggers', slug: 'qasaf-fleece-joggers', description: 'Cozy fleece joggers with an elastic waistband and tapered leg.', price: 2800, comparePrice: 3500, category: 'trousers', subcategory: 'Fleece Trousers', images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600'], variants: makeVariants([COLORS[1], COLORS[4], COLORS[0]], SIZES, 20), isFeatured: false, tags: ['joggers', 'fleece', 'casual'] },
  { name: 'QASAF Relaxed Linen Trousers', slug: 'qasaf-relaxed-linen-trousers', description: 'Wide-leg linen trousers for an effortlessly stylish summer look.', price: 3200, comparePrice: 4000, category: 'trousers', subcategory: 'Cotton Trousers', images: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600'], variants: makeVariants([COLORS[0], COLORS[5], COLORS[6]], SIZES, 10), isFeatured: false, tags: ['linen', 'relaxed', 'summer'] },
  { name: 'QASAF Slim Fit Dress Shirt', slug: 'qasaf-slim-fit-dress-shirt', description: 'A sharp slim-fit dress shirt in premium poplin cotton.', price: 3000, comparePrice: 3800, category: 'shirts', subcategory: 'Dress Shirts', images: ['https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600'], variants: makeVariants([COLORS[0], COLORS[1], COLORS[2]], SIZES, 15), isFeatured: false, tags: ['dress shirt', 'slim fit', 'formal'] },
]

async function seed() {
  console.log('Connecting to MongoDB...')
  await mongoose.connect(MONGODB_URI)
  console.log('Connected.')

  console.log('Clearing existing data...')
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Review.deleteMany({}),
    Cart.deleteMany({}),
    Order.deleteMany({}),
  ])

  console.log('Creating users...')
  const adminHash = await bcrypt.hash('Admin@123456', 12)
  const userHash = await bcrypt.hash('password123', 12)

  const [admin, user1, user2] = await User.insertMany([
    { name: 'QASAF Admin', email: 'admin@qasaf.com', password: adminHash, role: 'admin' },
    { name: 'Ahmed Khan', email: 'ahmed@example.com', password: userHash, phone: '03001234567' },
    { name: 'Fatima Malik', email: 'fatima@example.com', password: userHash, phone: '03121234567' },
  ])

  console.log('Creating products...')
  const createdProducts = await Product.insertMany(products)

  console.log('Creating reviews...')
  const reviews = []
  for (const product of createdProducts.slice(0, 6)) {
    reviews.push(
      { product: product._id, user: user1._id, rating: 5, title: 'Excellent quality!', body: 'The fabric quality is outstanding. Fits perfectly and looks even better in person.', verified: true },
      { product: product._id, user: user2._id, rating: 4, title: 'Very good', body: 'Great product, comfortable to wear. Would definitely buy again.', verified: true }
    )
  }
  await Review.insertMany(reviews)

  for (const product of createdProducts.slice(0, 6)) {
    await Product.findByIdAndUpdate(product._id, {
      'ratings.average': 4.5,
      'ratings.count': 2,
      totalSold: Math.floor(Math.random() * 80) + 20,
    })
  }

  await mongoose.disconnect()

  console.log('\n✅ Database seeded successfully!')
  console.log(`   Users:    3 (1 admin + 2 customers)`)
  console.log(`   Products: ${createdProducts.length}`)
  console.log(`   Reviews:  ${reviews.length}`)
  console.log('\n📋 Login credentials:')
  console.log('   Admin → admin@qasaf.com   / Admin@123456')
  console.log('   User  → ahmed@example.com / password123')
}

seed().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
