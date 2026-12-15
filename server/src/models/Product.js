import mongoose from 'mongoose'

const CATEGORIES = ['Home', 'Fashion', 'Tech', 'Beauty']

const productSchema = new mongoose.Schema(
  {
    productId: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, enum: CATEGORIES, index: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    badge: { type: String, default: '' },
    image: { type: String, required: true },
    images: { type: [String], default: [] },
    stock: { type: Number, default: 0, min: 0 },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    features: { type: [String], default: [] },
  },
  { timestamps: true },
)

productSchema.index({ name: 'text', description: 'text', category: 'text' })

productSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret.productId
    delete ret._id
    delete ret.productId
    return ret
  },
})

export { CATEGORIES }
export const Product = mongoose.model('Product', productSchema)
