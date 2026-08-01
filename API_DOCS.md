# 📡 EcomStore — REST API Documentation

Base URL: `http://localhost:5000/api`

All protected endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## 🔐 Authentication — `/api/auth`

### POST `/auth/register`
Create a new customer account.

**Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123"
}
```
**Response 201:**
```json
{
  "success": true,
  "token": "<jwt>",
  "user": { "_id": "...", "name": "Jane Doe", "email": "...", "role": "customer" }
}
```

---

### POST `/auth/login`
Sign in with email and password.

**Body:**
```json
{ "email": "jane@example.com", "password": "secret123" }
```
**Response 200:** Same shape as `/register`.

---

### GET `/auth/me` 🔒
Returns the currently authenticated user including populated wishlist.

---

### POST `/auth/forgot-password`
Sends a password-reset email.

**Body:** `{ "email": "jane@example.com" }`

---

### PUT `/auth/reset-password/:resetToken`
Resets password using the token from email.

**Body:** `{ "password": "newpassword123" }`

---

### PUT `/auth/change-password` 🔒
Changes password while logged in.

**Body:** `{ "currentPassword": "old", "newPassword": "new123" }`

---

## 👤 Users — `/api/users`

All endpoints require authentication (`🔒`).

### PUT `/users/profile`
Update name, phone, avatar image (multipart/form-data).

### GET `/users/addresses`
Returns the authenticated user's saved addresses.

### POST `/users/addresses`
Add a new address.
**Body:** `{ "label", "street", "city", "state", "country", "zipCode", "isDefault" }`

### PUT `/users/addresses/:id`
Update an existing address.

### DELETE `/users/addresses/:id`
Remove an address.

### GET `/users/wishlist`
Returns populated wishlist products.

### POST `/users/wishlist/:productId`
Toggle (add or remove) a product from wishlist.

---

## 📦 Products — `/api/products`

### GET `/products`
List products with filters, sorting, and pagination.

**Query params:**

| Param       | Type    | Description                              |
|-------------|---------|------------------------------------------|
| `page`      | number  | Page number (default: 1)                 |
| `limit`     | number  | Items per page (default: 12, max: 50)    |
| `search`    | string  | Full-text search                         |
| `category`  | string  | Category ObjectId                        |
| `minPrice`  | number  | Minimum price                            |
| `maxPrice`  | number  | Maximum price                            |
| `minRating` | number  | Minimum average rating                   |
| `sort`      | string  | `newest`, `oldest`, `price-asc`, `price-desc`, `popular`, `rating` |
| `featured`  | boolean | Filter featured only                     |
| `inStock`   | boolean | Filter in-stock only                     |

**Response:**
```json
{
  "success": true,
  "total": 100,
  "page": 1,
  "pages": 9,
  "limit": 12,
  "products": [...]
}
```

---

### GET `/products/featured`
Returns featured products.
**Query:** `limit` (default: 8)

---

### GET `/products/search?q=keyword`
Full-text search across name, description, brand, tags.

---

### GET `/products/:id`
Get single product by ID or slug. Also returns `related` array.

---

### POST `/products` 🔒👑
Create a product. Multipart/form-data with `images[]` files.

**Fields:** `name`, `description`, `shortDescription`, `price`, `discountPrice`, `category`, `brand`, `stock`, `sku`, `tags`, `isFeatured`, `variants` (JSON string), `weight`, `dimensions` (JSON string)

---

### PUT `/products/:id` 🔒👑
Update a product. Same fields as POST; new `images[]` appended.

---

### DELETE `/products/:id` 🔒👑`
Permanently delete a product and its Cloudinary images.

---

### DELETE `/products/:id/images/:imageId` 🔒👑
Remove a single image from a product.

---

## 📂 Categories — `/api/categories`

### GET `/categories`
All active categories with product counts.

### GET `/categories/:id`
Single category by ID or slug.

### POST `/categories` 🔒👑
Create category (multipart/form-data, optional `image` file).
**Fields:** `name`, `description`, `parent`, `sortOrder`

### PUT `/categories/:id` 🔒👑
Update category.

### DELETE `/categories/:id` 🔒👑
Delete (blocked if products assigned).

---

## 🛒 Orders — `/api/orders`

All endpoints require authentication.

### POST `/orders` 🔒
Place a new order.

**Body:**
```json
{
  "items": [
    { "product": "<id>", "quantity": 2, "variant": "Color: Red" }
  ],
  "shippingAddress": {
    "fullName": "John Doe",
    "street": "123 Main St",
    "city": "NYC",
    "state": "NY",
    "country": "US",
    "zipCode": "10001",
    "phone": "+1234567890"
  },
  "paymentMethod": "cod",
  "notes": "Leave at door"
}
```

**Response 201:**
```json
{ "success": true, "order": { "orderNumber": "ORD-...", "totalPrice": 45.99, ... } }
```

---

### GET `/orders/my` 🔒
List current user's orders. Supports `page` and `limit` params.

---

### GET `/orders/:id` 🔒
Get single order (own order or admin).

---

### PUT `/orders/:id/cancel` 🔒
Cancel an order (only `pending` or `confirmed` status).
**Body:** `{ "reason": "Changed my mind" }`

---

## ⭐ Reviews — `/api/reviews`

### GET `/reviews/product/:productId`
Paginated reviews for a product.

### POST `/reviews/product/:productId` 🔒
Write a review. One per user per product.
**Body:** `{ "rating": 5, "title": "Great!", "comment": "..." }`

### PUT `/reviews/:id` 🔒
Update own review.

### DELETE `/reviews/:id` 🔒
Delete own review (or any as admin).

### POST `/reviews/:id/helpful` 🔒
Toggle "helpful" vote on a review.

---

## ⚙️ Admin — `/api/admin` 🔒👑

All admin endpoints require `role: "admin"`.

### GET `/admin/dashboard`
Returns: `stats`, `recentOrders`, `lowStockProducts`, `topProducts`, `monthlySales`, `ordersByStatus`.

---

### GET `/admin/users`
Paginated user list. Params: `page`, `limit`, `search`, `role`, `isActive`.

### GET `/admin/users/:id`
Single user with order count.

### PUT `/admin/users/:id`
Update name, email, role, isActive.

### DELETE `/admin/users/:id`
Delete a customer account (cannot delete admin).

---

### GET `/admin/orders`
All orders, paginated. Params: `page`, `limit`, `status`, `search`.

### PUT `/admin/orders/:id/status`
Update order status and optional tracking.
**Body:** `{ "status": "shipped", "trackingNumber": "1Z999...", "carrier": "UPS", "message": "..." }`

---

### GET `/admin/reviews`
All reviews. Params: `page`, `limit`, `isApproved`.

### PUT `/admin/reviews/:id/approve`
Toggle review approval.

---

## 📤 Upload — `/api/upload`

### POST `/upload/image` 🔒👑
Upload single image. Field name: `image`.
**Response:** `{ "url": "...", "publicId": "..." }`

### POST `/upload/images` 🔒👑
Upload up to 5 images. Field name: `images`.
**Response:** `{ "files": [{ "url": "...", "publicId": "..." }] }`

---

## ❌ Error Response Format

All errors follow this shape:

```json
{
  "success": false,
  "message": "Human-readable error description",
  "errors": [{ "field": "email", "message": "Valid email is required" }]
}
```

Common HTTP status codes:
- `400` Bad request / validation error
- `401` Unauthenticated
- `403` Forbidden (wrong role)
- `404` Not found
- `409` Conflict (duplicate)
- `429` Too many requests
- `500` Internal server error

---

🔒 = Requires authentication  
👑 = Requires admin role
