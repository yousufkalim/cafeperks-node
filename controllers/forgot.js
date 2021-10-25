const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
var nodemailer = require("nodemailer");

const user = db.User;
const restaurant = db.Resturant;

module.exports = {
  resetPassword,
};

async function resetPassword(req, res, next) {
  try {
    let params = req.body;
    if (params.role == "user") {
      const customer = await user.findOne({ email: params.email });
      if (customer != null) {
        if (customer.isSocial) {
          reset = {
            success: false,
            message: "This is a social account and does not have a password",
          };
          res.json(reset);
        }

        var randomPassword = Math.random().toString(36).slice(-8);
        const hashedPassword = await bcrypt.hash(randomPassword, 10);
        customer.password = hashedPassword;
        await customer.save();
        sendEmail(params.email, randomPassword);
        reset = { success: true, message: "Email sent successfully" };
        res.json(reset);
      } else {
        reset = { success: false, message: "Email does not exist" };
        res.json(reset);
      }
    } else {
      const rest = await restaurant.findOne({ resturant_name: params.email });
      if (rest != null) {
        var randomPassword = Math.random().toString(36).slice(-8);
        const hashedPassword = await bcrypt.hash(randomPassword, 10);
        rest.password = hashedPassword;
        await rest.save();
        sendEmail(params.email, randomPassword);
        reset = { success: true, message: "Email sent successfully" };
        res.json(reset);
      } else {
        reset = { success: false, message: "Email does not exist" };
        res.json(reset);
      }
    }
  } catch (err) {
    res.status(500).json(err);
  }
}

async function sendEmail(email, password) {
  var transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "info.cafeperks@gmail.com",
      pass: "cafeperks321",
    },
  });

  var mailOptions = {
    from: "info.cafeperks@gmail.com",
    to: email,
    subject: "Your New Password Is",
    text: password,
  };

  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log(error);
      return { success: false, message: "Something Went Wrong" };
    } else {
      return { success: true, message: "Email sent successfully" };
    }
  });
}
