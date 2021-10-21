const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const { urlencoded } = require("body-parser");
const { use } = require("../routes/dish");
const { ObjectId } = require("mongodb");

const Cart = db.Cart;
const Dish = db.Dish;

module.exports = {
  getAll,
  getById,
  create,
  updateQuntity,
  _delete,
  removeAll,
  changeQuantityInCart,
  cartCount,
};
async function getAll(req, res, next) {
  try {
    users = await Cart.find()
      .populate("dish_id")
      .populate("user_id")
      .populate("resturant_id")
      .exec();
    res.json({ status: 200, users });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    const userCart = await Cart.find({ user_id: req.params.user_id }).populate(
      "dish_id resturant_id"
    );
    userCart ? res.json({ status: 200, userCart }) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function removeAll(req, res, next) {
  try {
    await Cart.deleteMany({ user_id: ObjectId(req.body.userId) });
    res.json({ status: 200, message: "cart cleared" });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    let userParams = req.body;
    console.log("This is the body", req.body);

    let isFound = false;
    let cartIndex = 0;
    let isResturantIdDifferent = false;
    const carts = await Cart.find({ user_id: userParams.user_id });
    carts.map((carts, index) => {
      if (String(carts.dish_id) == String(userParams.dish_id)) {
        cartIndex = index;
        isFound = true;
      }

      if (String(carts.resturant_id) != String(userParams.resturant_id)) {
        isResturantIdDifferent = true;
      }
    });
    // if (isResturantIdDifferent) {
    //   return res.status(400).send("Restaurants are not same.")
    // }
    if (isFound) {
      // carts[cartIndex].dish_quantitiy = carts[cartIndex].dish_quantitiy + 1;
      carts[cartIndex].dish_quantitiy =
        carts[cartIndex].dish_quantitiy + userParams.dish_quantitiy;

      const Cartdata = await carts[cartIndex].save();
      const cartCount = await getCartCount(userParams.user_id);
      Cartdata.cart_count = cartCount;
      console.log(JSON.stringify(Cartdata, null, 2));

      if (Cartdata === null)
        res.json({
          status: "404",
          message: "You cannot add to cart from a different resturant",
        });
      else res.json({ status: "200", message: "successfully Add", Cartdata });
    } else {
      const cart = new Cart(userParams);
      const Cartdata = await cart.save();
      const cartCount = await getCartCount(userParams.user_id);
      Cartdata.cart_count = cartCount;
      console.log("Checking Cart", JSON.stringify(Cartdata, null, 2));

      if (Cartdata === null)
        res.json({
          status: "404",
          message: "You cannot add to cart from a different resturant",
        });
      else res.json({ status: "200", message: "successfully Add", Cartdata });
    }

    async function getCartCount(id) {
      const cart = await Cart.find({ user_id: id });
      if (cart != null) {
        return cart.length;
      } else return 0;
    }
    // const cart = new Cart(
    //     userParams
    // );
    // // // save user
    // const Cartdata = await cart.save();
    //  console.log(Cartdata)
  } catch (err) {
    res.status(500).json(err);
  }
}
async function updateQuntity(req, res, next) {
  try {
    console.log(req.params.id);
    const doc = await Cart.findById(req.params.id);
    doc.dish_quantitiy = req.body.dish_quantitiy;
    const updatedQuantitiy = await doc.save();
    res.json({ status: 200, updatedQuantitiy });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    const cartItem = await Cart.findByIdAndRemove(req.params.id);
    if (cartItem === null) res.json({ status: 404 });
    else res.json({ status: 200 });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function changeQuantityInCart(req, res, next) {
  try {
    const user_id = req.params.id;
    // Change Type is a string "inc" or "dec"
    const { dish_id, dish_price, changeType } = req.body;

    const cartInDb = await Cart.findOne({ user_id, dish_id });
    console.log("cart", cartInDb);

    if (!cartInDb) {
      const Cartdata = null;
      if (Cartdata === "null")
        res.json({
          status: "404",
          message: "Cart Item Not Found",
        });
      else res.json({ status: "200", message: "successfully Add", Cartdata });
    }

    if (changeType === "inc") {
      cartInDb.dish_quantitiy += 1;
      cartInDb.dish_price = cartInDb.dish_price + parseInt(dish_price);
    } else if (changeType === "dec") {
      if (cartInDb.dish_quantitiy === 1) {
        const Cartdata = await Cart.findByIdAndRemove(cartInDb._id);
        if (Cartdata === "null")
          res.json({
            status: "404",
            message: "Cart Item Not Found",
          });
        else res.json({ status: "200", message: "successfully Add", Cartdata });
      }
      cartInDb.dish_quantitiy -= 1;
      cartInDb.dish_price = cartInDb.dish_price - parseInt(dish_price);
    }

    const Cartdata = await cartInDb.save();
    if (Cartdata === "null")
      res.json({
        status: "404",
        message: "Cart Item Not Found",
      });
    else res.json({ status: "200", message: "successfully Add", Cartdata });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function cartCount(req, res) {
  try {
    const userCart = await Cart.find({ user_id: req.params.user_id });
    let productCount = 0;
    userCart.map((item) => {
      productCount += item.dish_quantitiy;
    });
    res.json({ status: 200, productCount });
  } catch (err) {
    res.status(500).json(err);
  }
}
