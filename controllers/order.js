const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const { urlencoded } = require("body-parser");
const { use } = require("../routes/dish");
const socket = require("../server");
const Cart = db.Cart;
const Dish = db.Dish;
const Order = db.Order;
const Chat = db.Chat;
const Rating = db.Rating;
const User = db.User;
const RatingQueue = db.RatingQueue;
const mongoose = require("mongoose");
const Stripe = require("stripe");
const fs = require("fs");
const { nextTick } = require("process");
const stripe_sk = config.stripe_sk;
const stripe = Stripe(stripe_sk);

module.exports = {
  getAll,
  getById,
  create,
  updateStatus,
  getPastOrderById,
  getPastOrderByUserId,
  _delete,
};
async function getAll(req, res, next) {
  try {
    users = await Order.find().populate("resturant_id user_id");
    res.json({ status: 200, users });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getPastOrderByUserId(req, res, next) {
  try {
    const orderDetail = await Order.find({
      user_id: req.params.user_id,
    }).populate("resturant_id");

    orderDetail ? res.json({ status: 200, orderDetail }) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    const chats = await Chat.find({ restaurant_id: req.params.user_id });
    if (chats != null) {
      let count = 0;
      chats.forEach((element) => {
        count += element.messages.length;
      });
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const orderDetail = await Order.find({
      resturant_id: req.params.user_id,
    }).populate([
      {
        path: "cart_id",
        model: "Cart",
        populate: {
          path: "dish_id",
          model: "Dish",
        },
      },
    ]);
    // .where({ $or: [{ order_status: 0 }, { createdDate: { $gte: today } }] });

    orderDetail ? res.json({ status: 200, orderDetail }) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getPastOrderById(req, res, next) {
  try {
    const orderDetail = await Order.find({
      resturant_id: req.params.user_id,
    }).populate([
      {
        path: "cart_id",
        model: "Cart",
        populate: {
          path: "dish_id",
          model: "Dish",
        },
      },
    ]);
    orderDetail ? res.json({ status: 200, orderDetail }) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    let userParams = req.body;
    const order = new Order(userParams);
    // save user

    const user_id = userParams.user_id;

    const user = await User.findById(user_id);

    const restaurant_id = userParams.resturant_id;
    const cartItems = [...userParams.cart_items];
    const dish_id = [];
    cartItems.forEach((element) => {
      dish_id.push(element.dish_id.id);
    });

    if (socket.socket) {
      socket.socket.emit("order", {
        ...order._doc,
        user: user,
        for: "restaurant",
      });
    } else {
      return res.status(404).send("Restaurant is not available.");
    }

    const orderData = await order.save();

    await orderData
      .populate("resturant_id")
      .populate("dish_id")
      .populate("user_id")
      .execPopulate();

    const ratingParams = {
      user_id: user_id,
      restaurant_id: restaurant_id,
      dish_id: dish_id,
    };
    const rating = new RatingQueue(ratingParams);
    await rating.save();

    res.json({ status: "200", message: "successfully Add", orderData });
  } catch (err) {
    res.status(500).json(err);
  }
}
async function updateStatus(req, res, next) {
  try {
    // const doc = await Order.findById(id);
    // console.log(doc);
    // doc.order_status = userParam.order_status;
    // const updateStatus = await doc.save();

    // return updateStatus;

    const { order_status } = req.body;

    // Order status 1 is for acceptance
    // If order is accepted then a payment is cut from the users card and sent to restaurant

    // Order status 2 is for rejection

    if (order_status === "2" || order_status === "3") {
      const doc = await Order.findByIdAndUpdate(
        req.params.id,
        {
          $set: { order_status },
        },
        { new: true }
      );
      if (!doc) {
        let updateStatus = null;
        updateStatus
          ? res.json({ status: 200, updateStatus, message: "Success" })
          : res.status(404).json({ status: 200, message: "User Not Found" });
      }

      let updateStatus = doc;
      updateStatus
        ? res.json({ status: 200, updateStatus, message: "Success" })
        : res.status(404).json({ status: 200, message: "User Not Found" });
    } else if (order_status === "1") {
      try {
        const doc = await Order.findByIdAndUpdate(
          req.params.id,
          {
            $set: { order_status },
          },
          { new: true }
        ).populate("resturant_id user_id");
        if (!doc) {
          let updateStatus = null;
          updateStatus
            ? res.json({ status: 200, updateStatus, message: "Success" })
            : res.status(404).json({ status: 200, message: "User Not Found" });
        }

        const charge = await stripe.charges.create({
          amount: doc.total_price * 100,
          currency: "eur",
          receipt_email: doc.user_id.email,
          transfer_data: {
            destination: doc.resturant_id.bank.stripeID,
            amount: doc.total_price * 100,
          },
          customer: doc.user_id.creditCard.customerId,
          description: "Amount Paid by Customer",
        });

        let updateStatus = doc;
        updateStatus
          ? res.json({ status: 200, updateStatus, message: "Success" })
          : res.status(404).json({ status: 200, message: "User Not Found" });
      } catch (err) {
        console.log(err);
      }
    } else throw "Status Code is not correct";
  } catch (err) {
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    await Order.findByIdAndRemove(req.params.id);
    res.json({ message: "order deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
}
