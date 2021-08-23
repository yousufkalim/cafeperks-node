const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const moment = require("moment");
const Resturant = db.Resturant;
const Stripe = require("stripe");
const fs = require("fs");
const path = require("path");
const stripe_sk = config.stripe_sk;
// const stripe = require("stripe")("STRIPE_TEST_KEY_REDACTED");
const stripe = Stripe(stripe_sk);
const axios = require("axios");

module.exports = {
  authenticate,
  getAll,
  getById,
  // create,
  update,
  _delete,
  updateRestaurantById,
  addBankOfRestaurant,
  editBankOfRestaurant,
  curret,
};

async function authenticate(req, res, next) {
  try {
    let user = await Resturant.findOne({ email: req.body.username });

    if (user && bcrypt.compareSync(req.body.password, user.password)) {
      const token = jwt.sign({ sub: user.id }, config.secret, {
        expiresIn: "7d",
      });
      const id = user.id;
      user = {
        ...user.toJSON(),
        token,
        id,
      };
      user
        ? res.json(user)
        : res
            .status(400)
            .json({ message: "Username or password is incorrect" });
    } else {
      user
        ? res.json(user)
        : res
            .status(400)
            .json({ message: "Username or password is incorrect" });
    }
  } catch (err) {
    next(err);
  }
}

async function getAll(req, res, next) {
  try {
    users = await Resturant.find().exec();
    res.json(users);
  } catch (err) {
    next(err);
  }
}

async function curret(req, res, next) {
  try {
    user = await Resturant.findById(req.user.sub);
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    next(err);
  }
}
async function getById(req, res, next) {
  try {
    user = await Resturant.findById(req.params.id);
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    next(err);
  }
}

// async function create(userParam, file) {
//   console.log("git ers");
//   if (file != undefined) userParam.body.resturant_image = file.path;

//   // validate
//   if (await Resturant.findOne({ email: userParam.body.email })) {
//     throw 'Email "' + userParam.email + '" is already taken';
//   }
//   const resturant = new Resturant(userParam.body);

//   // hash password
//   if (userParam.body.password) {
//     resturant.password = await bcrypt.hashSync(userParam.body.password, 10);
//   }

//   // save user
//   const resturantData = await resturant.save();

//   return resturantData;
// }

async function update(req, res, next) {
  try {
    let user = await Resturant.findById(req.params.id);
    // validate
    if (!user) throw "User not found";

    if (req.body.password != undefined) {
      if (await bcrypt.compare(req.body.password, user.password)) {
        req.body.password = await bcrypt.hash(req.body.newPassword, 10);
        delete req.body.newPassword;
        restaurant = await Resturant.findByIdAndUpdate(req.params.id, req.body);
        res.json(restaurant);
      } else {
        restaurant = await Resturant.findByIdAndUpdate(req.params.id, req.body);
        res.json(restaurant);
        // return { message: "Incorrect original password" };
      }
    } else {
      await Resturant.findByIdAndUpdate(req.params.id, req.body);
    }

    restaurant = await Resturant.findByIdAndUpdate(req.params.id, req.body);
    res.json(restaurant);
  } catch (err) {
    next(err);
  }
}

async function _delete(id) {
  try {
    await Resturant.findByIdAndRemove(req.params.id);
    res.json({});
  } catch (err) {
    next(err);
  }
}

async function updateRestaurantById(req, res, next) {
  try {
    let body = { ...req.body };

    if (req.file) {
      body = { ...body, resturant_image: req.file.path };
    }

    user = await Resturant.findByIdAndUpdate(
      req.params.id,
      { $set: body },
      { new: true }
    );
    user
      ? res.json(user)
      : res.status(400).json({ message: "No restaurant Found" });
  } catch (err) {
    next(err);
  }
}

async function addBankOfRestaurant(req, res, next) {
  try {
    const phone = req.body.phone;
    const DOB = new Date(req.body.dob);

    const newDOB = {
      day: parseInt(moment(DOB).format("DD")),
      month: parseInt(moment(DOB).format("MM")),
      year: parseInt(moment(DOB).format("YYYY")),
    };

    const bankName = req.body.bankName;
    const iban = req.body.iban;

    let front =
      req.files["front"] !== undefined ? req.files["front"][0].path : "";
    front !== "" && (front = front.replace(/\\/g, "/"));

    let back = req.files["back"] !== undefined ? req.files["back"][0].path : "";
    back !== "" && (back = back.replace(/\\/g, "/"));

    const restaurant = await Resturant.findById(req.params.id).exec();
    if (!restaurant) {
      const err = new Error("User Not Found");
      err.status = 404;
      throw err;
    }

    var fp = fs.readFileSync(front);
    var bk = fs.readFileSync(back);

    var fileFront = await stripe.files.create({
      purpose: "additional_verification",
      file: {
        data: fp,
        name: req.files["front"][0].filename,
        type: "application/octet-stream",
      },
    });
    var fileBack = await stripe.files.create({
      purpose: "additional_verification",
      file: {
        data: bk,
        name: req.files["back"][0].filename,
        type: "application/octet-stream",
      },
    });

    const token = await stripe.tokens.create({
      account: {
        tos_shown_and_accepted: true,
        business_type: "individual",
        individual: {
          email: restaurant.email,
          first_name: restaurant.resturant_name,
          last_name: restaurant.resturant_name,
          phone: phone,
          dob: newDOB,

          address: {
            line1: restaurant.resturant_address,
            postal_code: 75000,
            city: "Paris",
            country: "FR",
          },

          verification: {
            additional_document: {
              back: fileBack.id,
              details: "Use document for front and back",
              front: fileFront.id,
            },
          },
        },
      },
    });

    const account = await stripe.account.create({
      type: "custom",
      country: "FR",
      account_token: token.id,
      email: restaurant.email,
      business_profile: {
        name: restaurant.resturant_name,
        mcc: "5812",
        url: "http://google.com",
      },
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      external_account: {
        object: "bank_account",
        account_number: iban,
        //test account_number: "FR1420041010050500013M02606",
        bank_name: bankName,
        country: "FR",
        currency: "eur",
      },
    });

    restaurant.bank.phone = phone;
    restaurant.bank.DOB = DOB;
    restaurant.bank.bankName = bankName;
    restaurant.bank.iban = iban;
    restaurant.bank.stripeID = account.id;
    restaurant.bank.front = front;
    restaurant.bank.back = back;

    const restaurantSaved = await restaurant.save();

    restaurantResponse = {
      message: "Created Successfully",
      restaurant: restaurantSaved,
    };
    restaurantResponse
      ? res.json({ restaurant: restaurantResponse })
      : res.status(400).json({ message: "Operation Failed" });
  } catch (err) {
    next(err);
  }
}

// Edit bank of restaurant
async function editBankOfRestaurant(req, res, next) {
  try {
    const phone = req.body.phone;
    const DOB = new Date(req.body.dob);

    const newDOB = {
      day: parseInt(moment(DOB).format("DD")),
      month: parseInt(moment(DOB).format("MM")),
      year: parseInt(moment(DOB).format("YYYY")),
    };

    const bankName = req.body.bankName;
    const iban = req.body.iban;

    let front =
      req.files["front"] !== undefined ? req.files["front"][0].path : "";
    front !== "" && (front = front.replace(/\\/g, "/"));

    let back = req.files["back"] !== undefined ? req.files["back"][0].path : "";
    back !== "" && (back = back.replace(/\\/g, "/"));

    const restaurant = await Resturant.findById(req.params.id).exec();
    if (!restaurant) {
      const err = new Error("User Not Found");
      err.status = 404;
      throw err;
    }

    const stripeid = restaurant.bank.stripeID;

    const token = await stripe.tokens.create({
      account: {
        individual: {
          first_name: restaurant.resturant_name,
          last_name: restaurant.resturant_name,
        },
      },
    });

    await stripe.account.update(stripeid, {
      account_token: token.id,
      external_account: {
        object: "bank_account",
        account_number: iban,
        //test account_number: "FR1420041010050500013M02606",
        bank_name: bankName,
        country: "FR",
        currency: "eur",
      },
    });

    restaurant.bank.phone = phone;
    restaurant.bank.DOB = DOB;
    restaurant.bank.bankName = bankName;
    restaurant.bank.iban = iban;
    front !== "" && (restaurant.bank.front = front);
    back !== "" && (restaurant.bank.back = back);

    const restaurantSaved = await restaurant.save();

    restaurantSaved
      ? res.json({
          restaurant: {
            message: "Updated Successfully",
            restaurant: restaurantSaved,
          },
        })
      : res.status(400).json({ message: "Operation Failed" });
  } catch (err) {
    next(err);
  }
}

// don't need in cafe perks
// async function create(req, res, next) {
//   try {
//     /*
//   ============================================================
//   When I wrote this code only god and I knew what it does.
//   Now only god knows. :)
//   ============================================================
//   */

//     const { resturant_name, front, back } = req.body;

//     if (await Resturant.findOne({ email: req.body.email })) {
//       res.status(400).send("Email is already taken");
//     }
//     if (await Resturant.findOne({ resturant_name: req.body.resturant_name })) {
//       res.status(400).send("Name is already taken");
//     }
//     const phone = req.body.phone;
//     const DOB = new Date(req.body.dob);

//     const newDOB = {
//       day: parseInt(moment(DOB).format("DD")),
//       month: parseInt(moment(DOB).format("MM")),
//       year: parseInt(moment(DOB).format("YYYY")),
//     };

//     const bankName = req.body.bankName;
//     const iban = req.body.iban;
//     // Extracting Filename
//     const frontFileName = path.basename(front).split("?")[0];
//     const backFileName = path.basename(back).split("?")[0];

//     const originalFileNameFront = Date.now() + "-front-" + frontFileName;
//     const originalFileNameBack = Date.now() + "-back-" + backFileName;

//     // Resolving path to save Images
//     const frontFilePath = path.resolve(
//       "uploads/restaurant",
//       originalFileNameFront
//     );
//     const backFilePath = path.resolve(
//       "uploads/restaurant",
//       originalFileNameBack
//     );

//     // Fetching Files
//     const frontFile = await axios({
//       method: "GET",
//       url: front,
//       responseType: "stream",
//     });

//     const backFile = await axios({
//       method: "GET",
//       url: back,
//       responseType: "stream",
//     });

//     // Writing File to stroage
//     frontFile.data
//       .pipe(fs.createWriteStream(frontFilePath))
//       .on("finish", () => {
//         backFile.data
//           .pipe(fs.createWriteStream(backFilePath))
//           .on("finish", async () => {
//             // setTimeout(() => {   }, 3000)
//             let fp = fs.readFileSync(
//               `uploads/restaurant/${originalFileNameFront}`
//             );
//             let bk = fs.readFileSync(
//               `uploads/restaurant/${originalFileNameBack}`
//             );

//             try {
//               let fileFront = await stripe.files.create({
//                 purpose: "additional_verification",
//                 file: {
//                   data: fp,
//                   name: `${resturant_name}-front`,
//                   type: "application/octet-stream",
//                 },
//               });
//               let fileBack = await stripe.files.create({
//                 purpose: "additional_verification",
//                 file: {
//                   data: bk,
//                   name: `${resturant_name}-back`,
//                   type: "application/octet-stream",
//                 },
//               });

//               // hash password
//               if (req.body.password) {
//                 req.body.password = await bcrypt.hashSync(
//                   req.body.password,
//                   10
//                 );
//               }

//               const token = await stripe.tokens.create({
//                 account: {
//                   tos_shown_and_accepted: true,
//                   business_type: "individual",
//                   individual: {
//                     email: req.body.email,
//                     first_name: req.body.resturant_name,
//                     last_name: req.body.resturant_name,
//                     phone: phone,
//                     dob: newDOB,

//                     address: {
//                       // Commented for testing purposes
//                       // line1: req.body.resturant_address,
//                       // postal_code: parseInt(req.body.resturant_zipCode),
//                       // city: req.body.resturant_city,
//                       // country: "FR",
//                       postal_code: 75008, // Don't touch this
//                       line1: req.body.resturant_address,
//                       city: "Paris",
//                       country: "FR",
//                       //   state: "FR",
//                     },
//                     verification: {
//                       additional_document: {
//                         back: fileBack.id,
//                         details: "Use document for front and back",
//                         front: fileFront.id,
//                       },
//                     },
//                   },
//                 },
//               });

//               const account = await stripe.account.create({
//                 type: "custom",
//                 country: "FR",
//                 account_token: token.id,
//                 email: req.body.email,
//                 business_profile: {
//                   name: req.body.resturant_name,
//                   mcc: "5812",
//                   url: "http://google.com",
//                 },

//                 capabilities: {
//                   card_payments: { requested: true },
//                   transfers: { requested: true },
//                 },
//                 external_account: {
//                   object: "bank_account",
//                   account_number: iban,
//                   //test account_number: "FR1420041010050500013M02606",
//                   bank_name: bankName,
//                   country: "FR",
//                   currency: "eur",
//                 },
//               });

//               const restaurant = {
//                 email: req.body.email,
//                 resturant_name: req.body.resturant_name,
//                 resturant_address: req.body.resturant_address,
//                 resturant_desc: req.body.resturant_desc,
//                 // cuisine_type: req.body.cuisine_type,
//                 resturant_lat: req.body.resturant_lat,
//                 resturant_lng: req.body.resturant_lng,
//                 // Commented for testing purposes
//                 // resturant_city: req.body.resturant_city,
//                 // resturant_zipCode: req.body.resturant_zipCode,
//                 resturant_city: "Paris",
//                 resturant_zipCode: 75008,
//                 password: req.body.password,
//                 resturant_image: req.body.resturant_image,
//                 bank: {
//                   phone: phone,
//                   DOB: DOB,
//                   bankName: bankName,
//                   iban: iban,
//                   stripeID: account.id,
//                   front: front,
//                   back: back,
//                 },
//               };

//               Resturant.create(restaurant, async (err, result) => {
//                 if (err) {
//                   const deleted = await stripe.accounts.del(account.id);
//                   // console.log("deleted: ", deleted);
//                   // throw "Something Failed";
//                   next(err);
//                 } else {
//                   delete result["password"];
//                   res.json({
//                     status: "200",
//                     message: "successfully register",
//                     result,
//                   });
//                   // return result;
//                 }
//               });
//             } catch (err) {
//               res.status(400).json(err);
//             }
//           });
//       });
//   } catch (err) {
//     next(err);
//   }
// }
