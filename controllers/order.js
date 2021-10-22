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
const Resturant = db.Resturant;
const RatingQueue = db.RatingQueue;
const mongoose = require("mongoose");
const Stripe = require("stripe");
const fs = require("fs");
const { nextTick } = require("process");
const stripe_sk = config.stripe_sk;
const stripe = Stripe(stripe_sk);
const { pushNotificattion } = require("../helpers/notification");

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
    }).populate("user_id");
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
    }).populate("user_id");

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
    const restaurant_id = userParams.resturant_id;
    const resturant = await Resturant.findById(restaurant_id);
    const user = await User.findById(user_id);
    const cartItems = [...userParams.cart_items];
    const dish_id = [];
    cartItems.forEach((element) => {
      dish_id.push(element.dish_id.id);
    });
    await pushNotificattion(
      resturant.fcmToken,
      "Order received",
      "We have received your order"
    );
    if (socket.socket) {
      socket.io.emit("order", {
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
  // const doc = await Order.findById(id);
  // console.log(doc);
  // doc.order_status = userParam.order_status;
  // const updateStatus = await doc.save();

  // return updateStatus;

  const { order_status } = req.body;

  // Order status 1 is for acceptance
  // If order is accepted then a payment is cut from the users card and sent to restaurant

  // Order status 2 is for rejection

  try {
    const doc = await Order.findByIdAndUpdate(
      req.params.id,
      {
        $set: { order_status },
      },
      { new: true }
    ).populate("user_id");
    if (!doc) {
      return res.status(404).json({ status: 200, message: "User Not Found" });
    }

    
      if (order_status === "1") {
        await pushNotificattion(
          doc.user_id.fcmToken,
          "Order preparing",
          "We are preparing your order"
        );
        if (socket.socket) {
        socket.io.emit(doc.user_id._id, {
          ...doc,
          message: "We are preparing your order",
        });
      }
      } else if (order_status === "2") {
        await pushNotificattion(
          doc.user_id.fcmToken,
          "Order rejected",
          "Your order has been rejected"
        );

        if (socket.socket) {
        socket.io.emit(doc.user_id._id, {
          ...doc,
          message: "Your order has been rejected",
        });
      }
      } else if (order_status === "3") {
        await pushNotificattion(
          doc.user_id.fcmToken,
          "Order ready",
          "Your order is ready"
        );
        if (socket.socket) {
        socket.io.emit(doc.user_id._id, {
          ...doc,
          message: "Your order is ready",
        });
      }
      }
    

    return res.json({ status: 200, updateStatus, message: "Success" });
  } catch (err) {
    console.log(err);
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
