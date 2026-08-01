# 🗃️ EcomStore — Database Schema

MongoDB database: `ecommerce`

---

## 👤 Users Collection

```js
{
  _id:                    ObjectId,
  name:                   String (required, 2–50 chars),
  email:                  String (required, unique, lowercase),
  password:               String (required, hashed, select: false),
  role:                   String (enum: ['customer', 'admin'], default: 'customer'),
  avatar: {
    url:                  String,
    publicId:             String,
  },
  phone:                  String,
  addresses: [{
    label:                String,     // 'Home', 'Work', etc.
    street:               String,
    city:                 String,
    state:                String,
    country:              String,
    zipCode:              String,
    isDefault:            Boolean,
  }],
  wishlist:               [ObjectId → Product],
  isActive:               Boolean (default: true),
  isEmailVerified:        Boolean (default: false),
  emailVerificationToken: String,
  emailVerificationExpire:Date,
  resetPasswordToken:     String,
  resetPasswordExpire:    Date,
  lastLogin:              Date,
  createdAt:              Date,
  updatedAt:              Date,
}
```

**Indexes:** `email` (unique)

---

## 📦 Products Collection

```js
{
  _id:              ObjectId,
  name:             String (required, max 200),
  slug:             String (unique, auto-generated),
  description:      String (required),
  shortDescription: String (max 300),
  price:            Number (required, min 0),
  discountPrice:    Number (default 0),
  category:         ObjectId → Category (required),
  brand:            String,
  images: [{
    url:            String,
    publicId:       String,
    alt:            String,
  }],
  stock:            Number (default 0, min 0),
  sku:              String (unique, sparse),
  tags:             [String],
  variants: [{
    name:           String,   // 'Color', 'Size'
    value:          String,   // 'Red', 'XL'
    stock:          Number,
    price:          Number,   // extra charge
  }],
  ratings: {
    average:        Number (0–5, computed),
    count:          Number (computed),
  },
  isFeatured:       Boolean,
  isActive:         Boolean (default: true),
  weight:           Number,   // grams
  dimensions: {
    length:         Number,
    width:          Number,
    height:         Number,
  },
  soldCount:        Number (default 0),
  createdAt:        Date,
  updatedAt:        Date,
}
```

**Indexes:**
- Text index: `name`, `description`, `brand`, `tags`
- Compound: `category + price`
- `slug`, `isFeatured + isActive`

**Virtuals:** `sellingPrice`, `discountPercent`, `inStock`

---

## 📂 Categories Collection

```js
{
  _id:         ObjectId,
  name:        String (required, unique, max 50),
  slug:        String (unique, auto-generated),
  description: String (max 500),
  image: {
    url:       String,
    publicId:  String,
  },
  parent:      ObjectId → Category (null = top-level),
  isActive:    Boolean (default: true),
  sortOrder:   Number (default 0),
  createdAt:   Date,
  updatedAt:   Date,
}
```

---

## 🛒 Orders Collection

```js
{
  _id:         ObjectId,
  orderNumber: String (unique, auto: 'ORD-{timestamp}-{count}'),
  user:        ObjectId → User (required),
  items: [{
    product:   ObjectId → Product,
    name:      String,
    image:     String,
    price:     Number,
    quantity:  Number (min 1),
    variant:   String,
  }],
  shippingAddress: {
    fullName:  String,
    street:    String,
    city:      String,
    state:     String,
    country:   String,
    zipCode:   String,
    phone:     String,
  },
  itemsPrice:    Number,
  shippingPrice: Number,
  taxPrice:      Number,
  totalPrice:    Number,
  discountAmount:Number,
  couponCode:    String,
  paymentMethod: String (enum: ['stripe','paypal','cod']),
  paymentResult: {
    id:          String,
    status:      String,
    updateTime:  String,
    email:       String,
  },
  isPaid:        Boolean,
  paidAt:        Date,
  status:        String (enum: ['pending','confirmed','processing','shipped','delivered','cancelled','refunded']),
  statusHistory: [{
    status:      String,
    message:     String,
    updatedAt:   Date,
    updatedBy:   ObjectId → User,
  }],
  trackingNumber:String,
  carrier:       String,
  isDelivered:   Boolean,
  deliveredAt:   Date,
  cancelReason:  String,
  refundAmount:  Number,
  notes:         String,
  createdAt:     Date,
  updatedAt:     Date,
}
```

**Indexes:** `user + createdAt`, `status`, `orderNumber`

---

## ⭐ Reviews Collection

```js
{
  _id:                ObjectId,
  product:            ObjectId → Product (required),
  user:               ObjectId → User (required),
  rating:             Number (1–5, required),
  title:              String (max 100),
  comment:            String (required, max 1000),
  images: [{
    url:              String,
    publicId:         String,
  }],
  isVerifiedPurchase: Boolean,
  helpful:            [ObjectId → User],
  isApproved:         Boolean (default: true),
  createdAt:          Date,
  updatedAt:          Date,
}
```

**Indexes:** `product + user` (unique compound — one review per user per product)

**Post-save hook:** Recalculates `product.ratings.average` and `product.ratings.count`.

**Virtuals:** `helpfulCount`
