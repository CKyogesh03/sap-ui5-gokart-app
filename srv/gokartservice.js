const cds = require('@sap/cds');

module.exports = cds.service.impl(async function () {
  // Destructure entities from the service definition
  const { Products, Carts, CartItems } = this.entities;

  /**
   * ---------------------------------------------------------
   * 1. Get Product Details (Product Detail Page)
   * ---------------------------------------------------------
   */
  this.on('getProductDetail', async (req) => {
    const { id } = req.data;
    if (!id) return req.reject(400, 'Product ID is required');

    const product = await SELECT.one.from(Products).where({ ID: id });
    if (!product) return req.reject(404, 'Product not found');

    return product;
  });

  /**
   * ---------------------------------------------------------
   * 2. Add To Cart
   * ---------------------------------------------------------
   */
  this.on('addToCart', async (req) => {
    const { productId, userId, quantity = 1 } = req.data;

    if (!productId || !userId) {
      return req.reject(400, 'productId and userId are required');
    }

    // 1️⃣ Validate product and get price
    const product = await SELECT.one.from(Products).where({ ID: productId });
    if (!product) return req.reject(404, 'Product not found');

    // 2️⃣ Get or create cart for the user
    // Note: Schema 'Carts' uses association 'user', so DB column is 'user_ID'
    let cart = await SELECT.one.from(Carts).where({ user_ID: userId });

    if (!cart) {
      const cartId = cds.utils.uuid();
      await INSERT.into(Carts).entries({
        ID: cartId,
        user_ID: userId,
        totalAmount: 0,
        deliveryCost: 0
      });
      cart = { ID: cartId };
    }

    // 3️⃣ Check if item already exists in this cart
    // Note: Schema uses 'cart' and 'product' associations
    const existingItem = await SELECT.one.from(CartItems).where({
      cart_ID: cart.ID,
      product_ID: productId,
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      await UPDATE(CartItems)
        .set({
          quantity: newQuantity,
          totalPrice: newQuantity * product.price,
        })
        .where({ ID: existingItem.ID });
    } else {
      await INSERT.into(CartItems).entries({
        ID: cds.utils.uuid(),
        cart_ID: cart.ID,
        product_ID: productId,
        quantity: quantity,
        unitPrice: product.price,
        totalPrice: quantity * product.price,
      });
    }

    return {
      message: 'Product added to cart successfully',
      cartId: cart.ID,
    };
  });

  /**
   * ---------------------------------------------------------
   * 3. Buy Now (Direct Checkout)
   * ---------------------------------------------------------
   */
  this.on('buyNow', async (req) => {
    const { productId, userId, quantity = 1 } = req.data;

    if (!productId || !userId) {
      return req.reject(400, 'productId and userId are required');
    }

    const product = await SELECT.one.from(Products).where({ ID: productId });
    if (!product) return req.reject(404, 'Product not found');

    const cartId = cds.utils.uuid();

    // Create a new fresh cart for Buy Now
    await INSERT.into(Carts).entries({
      ID: cartId,
      user_ID: userId,
      totalAmount: product.price * quantity
    });

    await INSERT.into(CartItems).entries({
      ID: cds.utils.uuid(),
      cart_ID: cartId,
      product_ID: productId,
      quantity,
      unitPrice: product.price,
      totalPrice: product.price * quantity,
    });

    return {
      message: 'Buy now initiated',
      cartId,
      redirectTo: `/checkout/${cartId}`,
    };
  });

  /**
   * ---------------------------------------------------------
   * 4. Get User Cart (With Exception Handling)
   * ---------------------------------------------------------
   */
  this.on('getUserCart', async (req) => {
    const { userId } = req.data;

    if (!userId) return req.reject(400, 'userId is required');

    // 1️⃣ Look for cart associated with user_ID
    const cart = await SELECT.one.from(Carts).where({ user_ID: userId });

    // 2️⃣ Throw exception if no cart found for user
    if (!cart) {
      return req.reject(404, 'EMPTY_CART: No active cart found for this user');
    }

    // 3️⃣ Fetch items for this cart
    const items = await SELECT.from(CartItems).where({
      cart_ID: cart.ID,
    });

    // 4️⃣ Throw exception if cart exists but is empty
    if (!items || items.length === 0) {
      return req.reject(404, 'EMPTY_CART: Your cart has no items');
    }

    let totalAmount=0;
    for(let item of items){
      totalAmount += item.totalPrice;
    }
    cart.totalAmount = totalAmount; 
    console.log("totalAmount from handler : ",totalAmount);
    return {
      ...cart,
      items,
    };
  });
});