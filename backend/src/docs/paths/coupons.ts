/**
 * @openapi
 * /api/v1/coupons:
 *   post:
 *     tags:
 *       - Coupons
 *     summary: Create a coupon
 *     description: Creates a coupon. Requires the accessToken cookie and the ADMIN role; ordinary authenticated users are forbidden. The code is trimmed and uppercased before persistence and must be unique. This is an administrative CRUD endpoint, not a customer coupon-validation endpoint. Customers can submit an optional coupon code during checkout; checkout validates its dates, active flag, usage limit, and minimum subtotal, calculates the discount, and increments usedCount inside the order transaction. Percentage discounts are capped by maxDiscount when supplied and by the order subtotal; fixed discounts are also capped at the subtotal.
 *     security:
 *       - accessTokenCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateCouponInput"
 *     responses:
 *       "201":
 *         description: Coupon created; the response contains the full persisted coupon record.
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
 *                     coupon:
 *                       $ref: "#/components/schemas/Coupon"
 *                   required:
 *                     - coupon
 *               required:
 *                 - status
 *                 - data
 *       "400":
 *         description: Zod validation failed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "409":
 *         description: A coupon with the same unique code already exists.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 *   get:
 *     tags:
 *       - Coupons
 *     summary: List coupons
 *     description: Returns all coupon records without pagination, filtering, sorting, or related order data. Requires the accessToken cookie and the ADMIN role; ordinary authenticated users are forbidden. The global limiter allows 100 requests per 15 minutes.
 *     security:
 *       - accessTokenCookie: []
 *     responses:
 *       "200":
 *         description: All persisted coupon records.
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
 *                     coupons:
 *                       type: array
 *                       items:
 *                         $ref: "#/components/schemas/Coupon"
 *                   required:
 *                     - coupons
 *               required:
 *                 - status
 *                 - data
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 *
 * /api/v1/coupons/{id}:
 *   get:
 *     tags:
 *       - Coupons
 *     summary: Get a coupon by ID
 *     description: Returns the persisted coupon record for the supplied ID. Requires the accessToken cookie and the ADMIN role; ordinary authenticated users are forbidden. The id path value must be present but is not checked against a specific format. The global limiter allows 100 requests per 15 minutes.
 *     security:
 *       - accessTokenCookie: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Coupon ID. The route checks only that a value is present; it does not validate its format.
 *         schema:
 *           type: string
 *     responses:
 *       "200":
 *         description: The persisted coupon record.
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
 *                     coupon:
 *                       $ref: "#/components/schemas/Coupon"
 *                   required:
 *                     - coupon
 *               required:
 *                 - status
 *                 - data
 *       "400":
 *         description: The id path value is missing.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "404":
 *         description: No coupon exists for the supplied ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 *   patch:
 *     tags:
 *       - Coupons
 *     summary: Update a coupon
 *     description: Updates the supplied coupon fields and returns the persisted record. Requires the accessToken cookie and the ADMIN role; ordinary authenticated users are forbidden. All request properties are optional. Supplied code values are trimmed, uppercased, and checked for uniqueness. The percentage ceiling is checked only when both discountType is PERCENTAGE and discountValue are supplied in this request; the date ordering check is applied only when both startsAt and expiresAt are supplied in this request. These cross-field checks do not compare a single supplied field with the coupon's existing stored value. The id path value must be present but is not format-validated. The global limiter allows 100 requests per 15 minutes.
 *     security:
 *       - accessTokenCookie: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Coupon ID. The route checks only that a value is present; it does not validate its format.
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UpdateCouponInput"
 *     responses:
 *       "200":
 *         description: Coupon updated; the response contains the full persisted coupon record.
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
 *                     coupon:
 *                       $ref: "#/components/schemas/Coupon"
 *                   required:
 *                     - coupon
 *               required:
 *                 - status
 *                 - data
 *       "400":
 *         description: The id path value is missing or Zod validation failed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "404":
 *         description: The coupon does not exist.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       "409":
 *         description: The supplied code conflicts with another coupon's unique code.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 *   delete:
 *     tags:
 *       - Coupons
 *     summary: Delete a coupon
 *     description: Deletes the coupon with the supplied ID. Requires the accessToken cookie and the ADMIN role; ordinary authenticated users are forbidden. The id path value must be present but is not format-validated. The response has no coupon data. The global limiter allows 100 requests per 15 minutes.
 *     security:
 *       - accessTokenCookie: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Coupon ID. The route checks only that a value is present; it does not validate its format.
 *         schema:
 *           type: string
 *     responses:
 *       "200":
 *         description: Coupon deleted.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [success]
 *               required:
 *                 - status
 *       "400":
 *         description: The id path value is missing.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "404":
 *         description: The coupon does not exist.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/InternalServerError"
 */
