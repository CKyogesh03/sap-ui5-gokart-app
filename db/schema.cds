namespace dbschema;

using { Currency, cuid } from '@sap/cds/common';

/* ---------- ENUMS ---------- */

type Category : String enum {
    ELECTRONICS;
    FASHION;
    GROCERY;
    BOOKS;
};

type SubCategory : String enum {
    // ELECTRONICS
    MOBILE;
    TV;
    LAPTOP;
    ACCESSORIES;

    // FASHION
    MEN;
    WOMEN;
    KIDS;
        
    // GROCERY
    FRUITS;
    VEGETABLES;
    SNACKS;
};

/* ---------- ENTITIES ---------- */

entity Users : cuid {
    username : String;
    mobile   : String;
}

/* ---------- PRODUCTS ---------- */

entity Products : cuid {
    name        : String;
    imageUrl    : String;
    summary     : String;
    description : String;
    category    : Category;
    subCategory : SubCategory;
    currency    : Currency;
    price       : Double;
    stocks      : Integer;
}

/* ---------- CART ---------- */

entity Carts : cuid {
    user         : Association to Users;
    items        : Composition of many CartItems
                   on items.cart = $self;
    totalAmount  : Double;
    deliveryCost : Double;
    createdAt    : Timestamp @cds.on.insert : $now;
}

entity CartItems : cuid {
    cart        : Association to Carts;
    product     : Association to Products;
    quantity    : Integer;
    unitPrice   : Double;
    totalPrice  : Double;
}
