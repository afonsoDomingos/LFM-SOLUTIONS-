import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    subCategory: { type: String, default: 'Geral' },
    image: { type: String, required: true },
    gallery: [String],
    minPriceMzn: { type: Number, required: true },
    maxPriceMzn: { type: Number, required: true },
    priceTiers: [
      {
        minQty: Number,
        maxQty: Number,
        priceMzn: Number,
      },
    ],
    moq: { type: Number, default: 1 },
    moqUnit: { type: String, default: 'Unidade' },
    soldCount: { type: Number, default: 0 },
    repurchaseRate: { type: Number, default: 20 },
    verified: { type: Boolean, default: true },
    supplierName: { type: String, required: true },
    supplierYears: { type: Number, default: 3 },
    originCountry: { type: String, default: 'CN' },
    originCity: { type: String, default: 'Guangzhou' },
    responseRate: { type: Number, default: 98 },
    rating: { type: Number, default: 4.8 },
    isSale: Boolean,
    hasCeBadge: Boolean,
    hasEcoBadge: Boolean,
    isDropshipping: Boolean,
    readyToShipMz: Boolean,
    variants: [String],
    specs: { type: Map, of: String },
    weightKg: { type: Number, default: 1 },
    cbmPerUnit: { type: Number, default: 0.01 },
    tags: [String],
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    userEmail: { type: String, default: '', lowercase: true, trim: true },
    date: { type: String, required: true },
    items: [
      {
        title: String,
        qty: Number,
        priceMzn: Number,
        image: String,
      },
    ],
    totalMzn: { type: Number, required: true },
    status: { type: String, default: 'Em Trânsito Marítimo' },
    paymentMethod: String,
    paymentStatus: { type: String, default: 'Aguardando Confirmação' },
    stripeSessionId: String,
    trackingCode: String,
    port: String,
    eta: String,
  },
  { timestamps: true }
);

const rfqSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    userEmail: { type: String, default: '', lowercase: true, trim: true },
    productName: { type: String, required: true },
    category: String,
    quantity: Number,
    unit: String,
    targetPriceMzn: String,
    destinationCity: String,
    details: String,
    status: { type: String, default: 'Aguardando Cotações' },
    createdAtLabel: String,
    quotesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const chatSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    supplierName: String,
    originCountry: String,
    verified: Boolean,
    productTitle: String,
    productImage: String,
    unread: { type: Number, default: 0 },
    messages: [
      {
        id: String,
        sender: String,
        text: String,
        time: String,
      },
    ],
  },
  { timestamps: true }
);

export const ProductModel = mongoose.model('Product', productSchema);
export const OrderModel = mongoose.model('Order', orderSchema);
export const RfqModel = mongoose.model('Rfq', rfqSchema);
export const ChatModel = mongoose.model('Chat', chatSchema);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'buyer'], default: 'buyer' },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model('User', userSchema);
