/**
 * @openapi
 * /api/v1/products:
 *   get:
 *     tags:
 *       - Products
 *     summary: List products
 *     description: Returns active products with an active variant in stock. Includes active variants, totalStock and available. Filtering, sorting and pagination apply to products.
 *     parameters:
 *       - name: search
 *         in: query
 *         required: false
 *         description: Trimmed, case-insensitive substring matched against product name and description.
 *         schema:
 *           type: string
 *       - name: categoryName
 *         in: query
 *         required: false
 *         description: Exact category name, matched case-insensitively.
 *         schema:
 *           type: string
 *       - name: minPrice
 *         in: query
 *         required: false.
 *         description: Inclusive minimum product price. Must be non-negative and no greater than maxPrice when both are supplied.
 *         schema:
 *           type: number
 *           minimum: 0
 *       - name: maxPrice
 *         in: query
 *         required: false
 *         description: Inclusive maximum product price. Must be non-negative and no less than minPrice when both are supplied.
 *         schema:
 *           type: number
 *           minimum: 0
 *       - name: sort
 *         in: query
 *         required: false
 *         description: Sort order. Defaults to newest first.
 *         schema:
 *           type: string
 *           enum: [price_asc, price_desc, newest, oldest, name_asc, name_desc]
 *           default: newest
 *       - name: page
 *         in: query
 *         required: false
 *         description: One-based page number. Defaults to 1.
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: limit
 *         in: query
 *         required: false
 *         description: Number of products per page, from 1 to 100. Defaults to 10.
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       "200":
 *         description: Paginated product results with category name and review statistics for each product.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [success]
 *                 results:
 *                   type: integer
 *                   description: Number of products in this page.
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                   required: [page, limit, total, totalPages]
 *                 data:
 *                   type: object
 *                   properties:
 *                     products:
 *                       type: array
 *                       items:
 *                         $ref: "#/components/schemas/Product"
 *                   required: [products]
 *               required: [status, results, pagination, data]
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 *
 * /api/v1/products/{id}:
 *   get:
 *     tags:
 *       - Products
 *     summary: Get a product
 *     description: Returns one active product by ID with active variants and review statistics. Active variants with zero stock remain visible.
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Product ID.
 *         schema:
 *           type: string
 *     responses:
 *       "200":
 *         description: Product details.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [success]
 *                 data:
 *                   type: object
 *                   properties:
 *                     productWithRating:
 *                       $ref: "#/components/schemas/ProductDetails"
 *                   required: [productWithRating]
 *               required: [status, data]
 *       "404":
 *         $ref: "#/components/responses/NotFound"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 *
 * /api/v1/admin/products:
 *   get:
 *     tags:
 *       - Products
 *     summary: List products for administrators
 *     description: Returns paginated products and all their variants, including inactive products and variants. Requires ADMIN.
 *     security:
 *       - accessTokenCookie: []
 *     parameters:
 *       - name: search
 *         in: query
 *         required: false
 *         description: Trimmed, case-insensitive substring matched against product name and description.
 *         schema:
 *           type: string
 *       - name: categoryName
 *         in: query
 *         required: false
 *         description: Exact category name, matched case-insensitively.
 *         schema:
 *           type: string
 *       - name: minPrice
 *         in: query
 *         required: false
 *         description: Inclusive minimum product price. Must be non-negative and no greater than maxPrice when both are supplied.
 *         schema:
 *           type: number
 *           minimum: 0
 *       - name: maxPrice
 *         in: query
 *         required: false
 *         description: Inclusive maximum product price. Must be non-negative and no less than minPrice when both are supplied.
 *         schema:
 *           type: number
 *           minimum: 0
 *       - name: sort
 *         in: query
 *         required: false
 *         description: Sort order. Defaults to newest first.
 *         schema:
 *           type: string
 *           enum: [price_asc, price_desc, newest, oldest, name_asc, name_desc]
 *           default: newest
 *       - name: page
 *         in: query
 *         required: false
 *         description: One-based page number. Defaults to 1.
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: limit
 *         in: query
 *         required: false
 *         description: Number of products per page, from 1 to 100. Defaults to 10.
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       "200":
 *         description: Paginated product results including review statistics and category name.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [success]
 *                 data:
 *                   type: object
 *                   properties:
 *                     products:
 *                       type: array
 *                       items:
 *                         $ref: "#/components/schemas/Product"
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                   required: [products, total, page, limit, totalPages]
 *               required: [status, data]
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 *   post:
 *     tags:
 *       - Products
 *     summary: Create a product
 *     description: Creates a product and its initial variants atomically. SIMPLE requires one default variant. CLOTHING requires size and color for each variant. Price is shared and the server generates the slug.
 *     security:
 *       - accessTokenCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateProductInput"
 *     responses:
 *       "201":
 *         description: Product created.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [success]
 *                 data:
 *                   type: object
 *                   properties:
 *                     newProduct:
 *                       $ref: "#/components/schemas/ProductRecord"
 *                   required: [newProduct]
 *               required: [status, data]
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "409":
 *         $ref: "#/components/responses/Conflict"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 *
 * /api/v1/admin/products/{id}:
 *   patch:
 *     tags:
 *       - Products
 *     summary: Update a product
 *     description: Updates shared product fields and optional variant changes. Supply id to update an owned variant. Omit id to add a clothing combination. Omitted variants are retained. Product type and variant options are immutable.
 *     security:
 *       - accessTokenCookie: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Product ID.
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UpdateProductInput"
 *     responses:
 *       "200":
 *         description: Product updated.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [success]
 *                 message:
 *                   type: string
 *                   enum: [Product updated successfully]
 *                 data:
 *                   type: object
 *                   properties:
 *                     updatedProduct:
 *                       $ref: "#/components/schemas/ProductRecord"
 *                   required: [updatedProduct]
 *               required: [status, message, data]
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "404":
 *         $ref: "#/components/responses/NotFound"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 *   delete:
 *     tags:
 *       - Products
 *     summary: Delete a product
 *     description: Deactivates a product by ID while preserving variant references.
 *     security:
 *       - accessTokenCookie: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Product ID.
 *         schema:
 *           type: string
 *     responses:
 *       "200":
 *         description: Product deactivated.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [success]
 *               required: [status]
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "404":
 *         $ref: "#/components/responses/NotFound"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 */
