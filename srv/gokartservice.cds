using { dbschema } from '../db/schema.cds';

service GoKartService {

  /* ------------------------------------
   * Read-only projections
   * ---------------------------------- */

  // @readonly
  entity Products as projection on dbschema.Products;

  // @readonly
  entity Users as projection on dbschema.Users;

  // @readonly
  entity Carts as projection on dbschema.Carts;

  // @readonly
  entity CartItems as projection on dbschema.CartItems;

  /* ------------------------------------
   * Reusable Types
   * ---------------------------------- */

  type ActionResponse {
    success : Boolean;
    message : String;
  }

  type AddToCartResponse : ActionResponse {
    cartId : UUID;
  }

  type CartItemResponse {
    ID         : UUID;
    productId : UUID;
    productName : String;
    quantity  : Integer;
    unitPrice : Decimal;
    totalPrice: Decimal;
  }

  type CartResponse {
    ID           : UUID;
    userId       : UUID;
    totalAmount : Decimal;
    deliveryCost: Decimal;
    items        : array of CartItemResponse;
  }


  /* ------------------------------------
   * Actions
   * ---------------------------------- */

  /**
   * Add product to cart (Product Detail Page)
   */
  action addToCart(
    productId : UUID,
    userId    : UUID,
    quantity  : Integer
  ) returns AddToCartResponse;

  /**
   * Update quantity of an item in cart
   */
  action updateCartItemQuantity(
    cartItemId : UUID,
    quantity   : Integer
  ) returns ActionResponse;

  /**
   * Remove item from cart
   */
  action removeCartItem(
    cartItemId : UUID
  ) returns ActionResponse;


  /* ------------------------------------
   * Functions
   * ---------------------------------- */

  /**
   * Get active cart of a user
   */
  function getUserCart(
    userId : UUID
  ) returns CartResponse;
}
