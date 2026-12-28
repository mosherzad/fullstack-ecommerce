/**
 * @openapi
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         photo:
 *           type: string
 *           nullable: true
 *         role:
 *           type: string
 *           enum: [USER, ADMIN]
 *         isActive:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - name
 *         - email
 *         - role
 *         - createdAt
 *         - updatedAt
 *
 *     ProductCategory:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *       required:
 *         - name
 *
 *     ProductReviewSummary:
 *       type: object
 *       properties:
 *         userId:
 *           type: string
 *         rating:
 *           type: integer
 *         comment:
 *           type: string
 *           nullable: true
 *       required:
 *         - userId
 *         - rating
 *         - comment
 *
 *     ProductVariant:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         productId:
 *           type: string
 *         sku:
 *           type: string
 *         size:
 *           type: string
 *           nullable: true
 *         color:
 *           type: string
 *           nullable: true
 *         stock:
 *           type: integer
 *           minimum: 0
 *           maximum: 2147483647
 *         isActive:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required: [id, productId, sku, size, color, stock, isActive, createdAt, updatedAt]
 *
 *     CreateSimpleVariantInput:
 *       type: object
 *       additionalProperties: false
 *       properties:
 *         sku:
 *           type: string
 *           minLength: 1
 *           pattern: '\S'
 *         size:
 *           type: string
 *           nullable: true
 *           enum: [null]
 *         color:
 *           type: string
 *           nullable: true
 *           enum: [null]
 *         stock:
 *           type: integer
 *           minimum: 0
 *           maximum: 2147483647
 *         isActive:
 *           type: boolean
 *       required: [sku, stock]
 *
 *     CreateClothingVariantInput:
 *       type: object
 *       additionalProperties: false
 *       properties:
 *         sku:
 *           type: string
 *           minLength: 1
 *           pattern: '\S'
 *         size:
 *           type: string
 *           minLength: 1
 *           pattern: '\S'
 *         color:
 *           type: string
 *           minLength: 1
 *           pattern: '\S'
 *         stock:
 *           type: integer
 *           minimum: 0
 *           maximum: 2147483647
 *         isActive:
 *           type: boolean
 *       required: [sku, size, color, stock]
 *
 *     EditVariantInput:
 *       type: object
 *       additionalProperties: false
 *       properties:
 *         id:
 *           type: string
 *           minLength: 1
 *         sku:
 *           type: string
 *           minLength: 1
 *           pattern: '\S'
 *         stock:
 *           type: integer
 *           minimum: 0
 *           maximum: 2147483647
 *         expectedStock:
 *           type: integer
 *           minimum: 0
 *           maximum: 2147483647
 *           description: Stock shown when the admin loaded the variant. A mismatch returns HTTP 409 and rolls back the product update.
 *         isActive:
 *           type: boolean
 *       required: [id]
 *       oneOf:
 *         - required: [stock, expectedStock]
 *         - not:
 *             anyOf:
 *               - required: [stock]
 *               - required: [expectedStock]
 *
 *     ProductBase:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         slug:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         price:
 *           type: string
 *           description: Prisma Decimal serialized as a JSON string.
 *         type:
 *           type: string
 *           enum: [SIMPLE, CLOTHING]
 *         totalStock:
 *           type: integer
 *           description: Sum of active variant stock.
 *         available:
 *           type: boolean
 *         variants:
 *           type: array
 *           items:
 *             $ref: "#/components/schemas/ProductVariant"
 *         image:
 *           type: string
 *           nullable: true
 *         isActive:
 *           type: boolean
 *         categoryId:
 *           type: string
 *         averageRating:
 *           type: number
 *           nullable: true
 *         reviewCount:
 *           type: integer
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - name
 *         - slug
 *         - description
 *         - price
 *         - type
 *         - totalStock
 *         - available
 *         - variants
 *         - image
 *         - isActive
 *         - categoryId
 *         - averageRating
 *         - reviewCount
 *         - createdAt
 *         - updatedAt
 *
 *     Product:
 *       allOf:
 *         - $ref: "#/components/schemas/ProductBase"
 *         - type: object
 *           properties:
 *             category:
 *               $ref: "#/components/schemas/ProductCategory"
 *           required:
 *             - category
 *
 *     ProductDetails:
 *       allOf:
 *         - $ref: "#/components/schemas/ProductBase"
 *         - type: object
 *           properties:
 *             reviews:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/ProductReviewSummary"
 *           required:
 *             - reviews
 *
 *     ProductRecord:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         slug:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         price:
 *           type: string
 *           description: Prisma Decimal serialized as a JSON string.
 *         type:
 *           type: string
 *           enum: [SIMPLE, CLOTHING]
 *         totalStock:
 *           type: integer
 *           description: Sum of active variant stock.
 *         available:
 *           type: boolean
 *         variants:
 *           type: array
 *           items:
 *             $ref: "#/components/schemas/ProductVariant"
 *         image:
 *           type: string
 *           nullable: true
 *         isActive:
 *           type: boolean
 *         categoryId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - name
 *         - slug
 *         - description
 *         - price
 *         - type
 *         - totalStock
 *         - available
 *         - variants
 *         - image
 *         - isActive
 *         - categoryId
 *         - createdAt
 *         - updatedAt
 *
 *     CreateProductInput:
 *       type: object
 *       additionalProperties: false
 *       properties:
 *         name:
 *           type: string
 *           minLength: 3
 *         description:
 *           type: string
 *         price:
 *           type: number
 *           minimum: 0
 *           exclusiveMinimum: true
 *         type:
 *           type: string
 *           enum: [SIMPLE, CLOTHING]
 *         variants:
 *           type: array
 *         categoryId:
 *           type: string
 *           minLength: 1
 *         image:
 *           type: string
 *       required:
 *         - name
 *         - price
 *         - type
 *         - variants
 *         - categoryId
 *       oneOf:
 *         - properties:
 *             type:
 *               enum: [SIMPLE]
 *             variants:
 *               type: array
 *               minItems: 1
 *               maxItems: 1
 *               items:
 *                 $ref: "#/components/schemas/CreateSimpleVariantInput"
 *         - properties:
 *             type:
 *               enum: [CLOTHING]
 *             variants:
 *               type: array
 *               minItems: 1
 *               items:
 *                 $ref: "#/components/schemas/CreateClothingVariantInput"
 *
 *     UpdateProductInput:
 *       type: object
 *       additionalProperties: false
 *       properties:
 *         name:
 *           type: string
 *           minLength: 3
 *         description:
 *           type: string
 *         price:
 *           type: number
 *           minimum: 0
 *           exclusiveMinimum: true
 *         isActive:
 *           type: boolean
 *         variants:
 *           type: array
 *           description: Supply id for an existing variant. Omitted variants remain unchanged.
 *           items:
 *             oneOf:
 *               - $ref: "#/components/schemas/EditVariantInput"
 *               - $ref: "#/components/schemas/CreateClothingVariantInput"
 *         categoryId:
 *           type: string
 *           minLength: 1
 *         image:
 *           type: string
 *
 *     Category:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         slug:
 *           type: string
 *         image:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - name
 *         - slug
 *         - image
 *         - createdAt
 *         - updatedAt
 *
 *     CreateCategoryInput:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           description: Trimmed before validation; the resulting name must be 3 to 12 characters long.
 *         image:
 *           type: string
 *           description: Optional image string; leading and trailing whitespace is trimmed.
 *       required:
 *         - name
 *
 *     UpdateCategoryInput:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           description: Optional replacement name, trimmed before validation; the resulting name must be 3 to 12 characters long.
 *         image:
 *           type: string
 *           description: Optional image string; leading and trailing whitespace is trimmed.
 *
 *     CartItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         cartId:
 *           type: string
 *         variantId:
 *           type: string
 *         quantity:
 *           type: integer
 *           minimum: 1
 *       required:
 *         - id
 *         - cartId
 *         - variantId
 *         - quantity
 *
 *     CartProductSummary:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         image:
 *           type: string
 *           nullable: true
 *         price:
 *           type: string
 *           description: Prisma Decimal serialized as a JSON string.
 *         slug:
 *           type: string
 *         isActive:
 *           type: boolean
 *       required:
 *         - isActive
 *         - id
 *         - name
 *         - image
 *         - price
 *         - slug
 *
 *     CartItemWithProduct:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         cartId:
 *           type: string
 *         variantId:
 *           type: string
 *         quantity:
 *           type: integer
 *           minimum: 1
 *         variant:
 *           allOf:
 *             - $ref: "#/components/schemas/ProductVariant"
 *             - type: object
 *               properties:
 *                 product:
 *                   $ref: "#/components/schemas/CartProductSummary"
 *               required: [product]
 *       required:
 *         - id
 *         - cartId
 *         - variantId
 *         - quantity
 *         - variant
 *
 *     Cart:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         items:
 *           type: array
 *           items:
 *             $ref: "#/components/schemas/CartItemWithProduct"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - userId
 *         - items
 *         - createdAt
 *         - updatedAt
 *
 *     AddToCartInput:
 *       type: object
 *       properties:
 *         variantId:
 *           type: string
 *         quantity:
 *           type: integer
 *           minimum: 1
 *       required:
 *         - variantId
 *         - quantity
 *
 *     UpdateCartItemInput:
 *       type: object
 *       properties:
 *         quantity:
 *           type: integer
 *           minimum: 1
 *       required:
 *         - quantity
 *
 *     WishlistProductSummary:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         price:
 *           type: string
 *           description: Prisma Decimal serialized as a JSON string.
 *         image:
 *           type: string
 *           nullable: true
 *       required:
 *         - id
 *         - name
 *         - price
 *         - image
 *
 *     WishlistItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         productId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - userId
 *         - productId
 *         - createdAt
 *
 *     WishlistItemWithProduct:
 *       allOf:
 *         - $ref: "#/components/schemas/WishlistItem"
 *         - type: object
 *           properties:
 *             product:
 *               $ref: "#/components/schemas/WishlistProductSummary"
 *           required:
 *             - product
 *
 *     ShippingAddress:
 *       type: object
 *       properties:
 *         fullName:
 *           type: string
 *           minLength: 3
 *           maxLength: 50
 *         phone:
 *           type: string
 *           minLength: 7
 *           maxLength: 20
 *         city:
 *           type: string
 *           minLength: 2
 *           maxLength: 50
 *         address:
 *           type: string
 *           minLength: 3
 *           maxLength: 200
 *       required:
 *         - fullName
 *         - phone
 *         - city
 *         - address
 *
 *     CheckoutRequest:
 *       type: object
 *       properties:
 *         shippingAddress:
 *           $ref: "#/components/schemas/ShippingAddress"
 *         paymentMethod:
 *           type: string
 *           enum: [COD, STRIPE]
 *         code:
 *           type: string
 *           description: Optional coupon code. If supplied, the coupon must exist and be active and within its date and usage limits.
 *       required:
 *         - shippingAddress
 *         - paymentMethod
 *
 *     UpdateOrderStatusRequest:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           enum: [PENDING, SHIPPED, DELIVERED, CANCELLED]
 *       description: Status is optional in Zod; the implementation requires CANCELLED for non-admin callers.
 *
 *     MyOrderSummary:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         status:
 *           type: string
 *           enum: [PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED]
 *         total:
 *           type: string
 *           description: Prisma Decimal serialized as a JSON string.
 *         createdAt:
 *           type: string
 *           format: date-time
 *         _count:
 *           type: object
 *           properties:
 *             items:
 *               type: integer
 *               minimum: 0
 *           required:
 *             - items
 *         shippingAddress:
 *           $ref: "#/components/schemas/ShippingAddress"
 *         paymentMethod:
 *           type: string
 *           enum: [COD, STRIPE]
 *       required:
 *         - id
 *         - status
 *         - total
 *         - createdAt
 *         - _count
 *         - shippingAddress
 *         - paymentMethod
 *
 *     CheckoutOrder:
 *       type: object
 *       description: The checkout projection returned by the controller. Order items do not include expanded Product objects.
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         subtotal:
 *           type: string
 *           description: Sum of each cart item's product price multiplied by quantity, serialized by Prisma as a JSON string.
 *         discountAmount:
 *           type: string
 *           description: Coupon discount, serialized by Prisma as a JSON string.
 *         total:
 *           type: string
 *           description: subtotal minus discountAmount, serialized by Prisma as a JSON string.
 *         status:
 *           type: string
 *           enum: [PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED]
 *         paymentMethod:
 *           type: string
 *           enum: [COD, STRIPE]
 *         items:
 *           type: array
 *           items:
 *             $ref: "#/components/schemas/OrderItem"
 *       required:
 *         - id
 *         - userId
 *         - subtotal
 *         - discountAmount
 *         - total
 *         - status
 *         - paymentMethod
 *         - items
 *
 *     AdminOrder:
 *       type: object
 *       description: Full scalar Order record projection for the administrator list and get-by-ID controllers. No order-item relation or expanded product relation is included.
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         couponId:
 *           type: string
 *           nullable: true
 *         subtotal:
 *           type: string
 *         discountAmount:
 *           type: string
 *         total:
 *           type: string
 *         paymentMethod:
 *           type: string
 *           enum: [COD, STRIPE]
 *         paymentStatus:
 *           type: string
 *           enum: [UNPAID, PAID, FAILED]
 *         status:
 *           type: string
 *           enum: [PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED]
 *         shippingAddress:
 *           $ref: "#/components/schemas/ShippingAddress"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - userId
 *         - couponId
 *         - subtotal
 *         - discountAmount
 *         - total
 *         - paymentMethod
 *         - paymentStatus
 *         - status
 *         - shippingAddress
 *         - createdAt
 *         - updatedAt
 *
 *     OrderItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         orderId:
 *           type: string
 *         variantId:
 *           type: string
 *         quantity:
 *           type: integer
 *         price:
 *           type: string
 *           description: Prisma Decimal serialized as a JSON string.
 *         createdAt:
 *           type: string
 *           format: date-time
 *         productName:
 *           type: string
 *         productImage:
 *           type: string
 *           nullable: true
 *         variantSku:
 *           type: string
 *         size:
 *           type: string
 *           nullable: true
 *         color:
 *           type: string
 *           nullable: true
 *       required:
 *         - productName
 *         - productImage
 *         - variantSku
 *         - size
 *         - color
 *         - id
 *         - orderId
 *         - variantId
 *         - quantity
 *         - price
 *         - createdAt
 *
 *     Order:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         couponId:
 *           type: string
 *           nullable: true
 *         subtotal:
 *           type: string
 *           description: Prisma Decimal serialized as a JSON string.
 *         discountAmount:
 *           type: string
 *           description: Prisma Decimal serialized as a JSON string.
 *         total:
 *           type: string
 *           description: Prisma Decimal serialized as a JSON string.
 *         paymentMethod:
 *           type: string
 *           enum: [COD, STRIPE]
 *         paymentStatus:
 *           type: string
 *           enum: [UNPAID, PAID, FAILED]
 *         status:
 *           type: string
 *           enum: [PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED]
 *         items:
 *           type: array
 *           items:
 *             $ref: "#/components/schemas/OrderItem"
 *         shippingAddress:
 *           $ref: "#/components/schemas/ShippingAddress"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - total
 *         - paymentMethod
 *         - status
 *
 *     ReviewUser:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *       required:
 *         - id
 *         - name
 *
 *     ReviewProduct:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *       required:
 *         - id
 *         - name
 *
 *     CreateReviewInput:
 *       type: object
 *       properties:
 *         rating:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *           description: Zod requires a number from 1 through 5. Zod does not enforce integer or step constraints.
 *         comment:
 *           type: string
 *           description: Optional comment. The Zod string schema does not trim or impose a minimum or maximum length.
 *       required:
 *         - rating
 *
 *     UpdateReviewInput:
 *       type: object
 *       properties:
 *         rating:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *           description: Optional replacement rating from 1 through 5. Zod does not enforce integer or step constraints.
 *         comment:
 *           type: string
 *           description: Optional replacement comment. The Zod string schema does not trim or impose a minimum or maximum length.
 *
 *     ReviewRecord:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         rating:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *         comment:
 *           type: string
 *           nullable: true
 *         userId:
 *           type: string
 *         productId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - rating
 *         - comment
 *         - userId
 *         - productId
 *         - createdAt
 *         - updatedAt
 *
 *     Review:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         rating:
 *           type: integer
 *         comment:
 *           type: string
 *           nullable: true
 *         userId:
 *           type: string
 *         productId:
 *           type: string
 *         user:
 *           $ref: "#/components/schemas/ReviewUser"
 *         product:
 *           $ref: "#/components/schemas/ReviewProduct"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - rating
 *         - comment
 *         - userId
 *         - productId
 *         - createdAt
 *         - updatedAt
 *
 *     Coupon:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         code:
 *           type: string
 *         discountType:
 *           type: string
 *           enum: [PERCENTAGE, FIXED]
 *         discountValue:
 *           type: string
 *           description: Prisma Decimal serialized as a JSON string.
 *         minOrderAmount:
 *           type: string
 *           nullable: true
 *           description: Prisma Decimal serialized as a JSON string.
 *         maxDiscount:
 *           type: string
 *           nullable: true
 *           description: Prisma Decimal serialized as a JSON string.
 *         usageLimit:
 *           type: integer
 *           nullable: true
 *         usedCount:
 *           type: integer
 *         startsAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         isActive:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - code
 *         - discountType
 *         - discountValue
 *         - minOrderAmount
 *         - maxDiscount
 *         - usageLimit
 *         - usedCount
 *         - startsAt
 *         - expiresAt
 *         - isActive
 *         - createdAt
 *         - updatedAt
 *
 *     CreateCouponInput:
 *       type: object
 *       properties:
 *         code:
 *           type: string
 *           minLength: 3
 *           maxLength: 20
 *           description: Trimmed and converted to uppercase before persistence.
 *         discountType:
 *           type: string
 *           enum: [PERCENTAGE, FIXED]
 *         discountValue:
 *           type: number
 *           minimum: 0
 *           exclusiveMinimum: true
 *           description: Must be positive. For PERCENTAGE coupons, may not exceed 100.
 *         minOrderAmount:
 *           type: number
 *           minimum: 0
 *           description: Optional minimum cart subtotal required to use the coupon.
 *         maxDiscount:
 *           type: number
 *           minimum: 0
 *           exclusiveMinimum: true
 *           description: Optional maximum discount amount; used to cap percentage discounts during checkout.
 *         usageLimit:
 *           type: integer
 *           minimum: 1
 *           description: Optional maximum number of successful checkout uses.
 *         startsAt:
 *           oneOf:
 *             - type: string
 *               format: date-time
 *             - type: number
 *           description: Optional value coerced by Zod to a JavaScript Date. When expiresAt is also supplied, it must be later than startsAt.
 *         expiresAt:
 *           oneOf:
 *             - type: string
 *               format: date-time
 *             - type: number
 *           description: Optional value coerced by Zod to a JavaScript Date. When startsAt is also supplied, it must be later than startsAt.
 *         isActive:
 *           type: boolean
 *           description: Optional active flag. Prisma defaults it to true when omitted during creation.
 *       required:
 *         - code
 *         - discountType
 *         - discountValue
 *
 *     UpdateCouponInput:
 *       type: object
 *       description: All fields are optional. Any supplied field is validated by the corresponding create rule. The expiration/start comparison applies only when both values are present in this request body.
 *       properties:
 *         code:
 *           type: string
 *           minLength: 3
 *           maxLength: 20
 *           description: Trimmed and converted to uppercase before persistence.
 *         discountType:
 *           type: string
 *           enum: [PERCENTAGE, FIXED]
 *         discountValue:
 *           type: number
 *           minimum: 0
 *           exclusiveMinimum: true
 *           description: Must be positive. If discountType is PERCENTAGE in the same request, may not exceed 100.
 *         minOrderAmount:
 *           type: number
 *           minimum: 0
 *         maxDiscount:
 *           type: number
 *           minimum: 0
 *           exclusiveMinimum: true
 *         usageLimit:
 *           type: integer
 *           minimum: 1
 *         startsAt:
 *           oneOf:
 *             - type: string
 *               format: date-time
 *             - type: number
 *           description: Optional value coerced by Zod to a JavaScript Date.
 *         expiresAt:
 *           oneOf:
 *             - type: string
 *               format: date-time
 *             - type: number
 *           description: Optional value coerced by Zod to a JavaScript Date.
 *         isActive:
 *           type: boolean
 *
 *     PaginationMetadata:
 *       type: object
 *       properties:
 *         page:
 *           type: integer
 *         limit:
 *           type: integer
 *         total:
 *           type: integer
 *         totalPages:
 *           type: integer
 *         hasNextPage:
 *           type: boolean
 *         hasPrevPage:
 *           type: boolean
 *       required:
 *         - page
 *         - limit
 *         - total
 *         - totalPages
 *
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           enum: [success]
 *         message:
 *           type: string
 *         results:
 *           type: integer
 *         pagination:
 *           $ref: "#/components/schemas/PaginationMetadata"
 *         data:
 *           type: object
 *           additionalProperties: true
 *       required:
 *         - status
 *
 *     MessageSuccessResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           enum: [success]
 *         data:
 *           type: object
 *           additionalProperties: true
 *       required:
 *         - message
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           enum: [fail, error]
 *         message:
 *           type: string
 *       required:
 *         - status
 *         - message
 *
 *   responses:
 *     BadRequest:
 *       description: The request was invalid.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorResponse"
 *     Unauthorized:
 *       description: Authentication is required or the provided credentials are invalid.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorResponse"
 *     Forbidden:
 *       description: The caller is not permitted to perform the requested operation.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorResponse"
 *     NotFound:
 *       description: The requested resource was not found.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorResponse"
 *     Conflict:
 *       description: The request conflicts with an existing record.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorResponse"
 *     TooManyRequests:
 *       description: The request limit has been exceeded.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorResponse"
 *     InternalServerError:
 *       description: An unexpected server error occurred.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ErrorResponse"
 */
