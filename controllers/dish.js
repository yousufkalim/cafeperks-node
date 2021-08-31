const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const { Dish } = require("../helpers/db");
const Dishes = db.Dish;
const Category = db.Category;
const filterTypes = ["dish", "cost"];
const costTypes = { lower: "lower", between: "between", above: "above" };

module.exports = {
  authenticate,
  getAll,
  getAllWithPagination,
  filter,
  getById,
  create,
  update,
  _delete,
  getByResturentId,
  getByIdForUpdate,
  getFilteredDishes,
  current,
  toggle,
};

async function authenticate({ username, password }) {
  const user = await Resturant.findOne({ username });
  if (user && bcrypt.compaÎreSync(password, user.hash)) {
    const token = jwt.sign({ sub: user.id }, config.secret, {
      expiresIn: "7d",
    });
    return {
      ...user.toJSON(),
      token,
    };
  }
}

async function getAll(req, res, next) {
  try {
    const dishes = await Dishes.find()
      .populate("resturant_id")
      .populate("dish_type")
      // .populate("cuisine_type")
      // .populate("special_item")
      .populate("category")
      .exec();

    const filteredDishes = dishes.filter((item) => item.resturant_id !== null);
    res.json({ status: 200, dishes: filteredDishes });
  } catch (err) {
    res.status(500).json(err);
  }
}

let filteredIds = [];

async function createFiterObject(filter, dishes) {
  filteredIds = [];
  const filteredArray = [];
  switch (filter.filterType) {
    case filterTypes[0]:
      dishes.forEach((element) => {
        if (element.dish_type != undefined && element.dish_type === filter.id) {
          filteredArray.push({ dish_type: filter.id });
        }
      });
      break;
    // case filterTypes[1]:
    //   dishes.forEach((element) => {
    //     //   console.log(JSON.stringify(filter.id, null, 2));

    //     if (
    //       element.cuisine_type != undefined &&
    //       element.cuisine_type == filter.id
    //     ) {
    //       filteredIds.push({ cuisine_type: filter.id });
    //     }
    //   });
    //   break;

    // case filterTypes[2]:
    //   //console.log("");
    //   dishes.forEach((element) => {
    //     //   console.log("====>>>" + filter.costType);
    //     if (element.price != undefined && element.price.length != 0) {
    //       if (filter.costType === costTypes.lower) {
    //         if (element.price < filter.cost) filteredArray.push(element);
    //       }
    //       if (filter.costType === costTypes.between) {
    //         if (
    //           element.price >= filter.lowerCost &&
    //           element.price <= filter.upperCost
    //         ) {
    //           //   console.log("inside between");

    //           filteredArray.push(element);
    //         }
    //       }
    //       if (filter.costType === costTypes.above) {
    //         //   console.log("inside upper");

    //         if (element.price > filter.cost) filteredArray.push(element);
    //       }
    //     }
    //   });
    //   break;

    // case filterTypes[3]:
    //   dishes.forEach((element) => {
    //     if (
    //       element.special_item != undefined &&
    //       element.special_item == filter.id
    //     ) {
    //       filteredArray.push({ special_item: filter.id });
    //     }
    //   });

    //   break;
  }
  // if (filteredArray.length != 0) {
  //  this.filteredArrayTemp = [...this.filteredArrayTemp, ...filteredArray];
  console.log(JSON.stringify(filteredIds, null, 2));
  return filteredArray;
  //}
}

// function to tilfer data
async function filter(req, res, next) {
  try {
    const options = {
      page: req.params.pageNum,
      populate: ["resturant_id", "dish_type"],

      limit: 4,
      collation: {
        locale: "en",
      },
    };

    const resutl = await Dishes.find();
    let filteredObject = [];
    req.body.forEach((filter) => {
      createFiterObject(filter, resutl);
      //filteredObject =  [...filteredObject,...createFiterObject(filter, resutl)];
    });

    const response = await Dishes.paginate(
      Dish.find({
        $or: [{ dish_type: "5f59a6ffba0e5511ec1000a8" }],
      }),
      options,
      async (err, result) => {
        if (!err) {
          let tempArray = [];
          req.body.forEach((filter) => {
            // console.log(JSON.stringify(filter));
            if (filterArray(filter, result.docs) != null)
              tempArray = [...tempArray, ...filterArray(filter, result.docs)];
          });
          res.json({
            status: 200,
            users: tempArray,
            has_next: result.hasNextPage,
          });
        } else {
          console.log(err);
          throw "Someting went wrrong";
        }
        // result.docs
        // result.totalDocs = 100
        // result.limit = 10
        // result.page = 1
        // result.totalPages = 10
        // result.hasNextPage = true
        // result.nextPage = 2
        // result.hasPrevPage = false
        // result.prevPage = null
        // result.pagingCounter = 1
      }
    );
    return response;
  } catch (err) {
    res.status(500).json(err);
  }
}

function filterArray(filter, dishes) {
  const filteredArray = [];
  switch (filter.filterType) {
    case filterTypes[0]:
      dishes.forEach((element) => {
        if (
          element.dish_type != undefined &&
          element.dish_type.id === filter.id
        ) {
          //  console.log("inside 0");
          filteredArray.push(element);
        }
      });
      break;
    // case filterTypes[1]:
    //   dishes.forEach((element) => {
    //     //console.log(JSON.stringify(element, null, 2));
    //     if (
    //       element.cuisine_type != undefined &&
    //       element.cuisine_type.id === filter.id
    //     ) {
    //       // console.log("inside 0");
    //       filteredArray.push(element);
    //     }
    //   });
    //   break;

    case filterTypes[2]:
      //console.log("");
      dishes.forEach((element) => {
        //   console.log("====>>>" + filter.costType);
        if (element.price != undefined && element.price.length != 0) {
          if (filter.costType === costTypes.lower) {
            if (element.price < filter.cost) filteredArray.push(element);
          }
          if (filter.costType === costTypes.between) {
            if (
              element.price >= filter.lowerCost &&
              element.price <= filter.upperCost
            ) {
              //   console.log("inside between");

              filteredArray.push(element);
            }
          }
          if (filter.costType === costTypes.above) {
            //   console.log("inside upper");

            if (element.price > filter.cost) filteredArray.push(element);
          }
        }
      });
      break;

    // case filterTypes[3]:
    //   dishes.forEach((element) => {
    //     if (
    //       element.special_item != undefined &&
    //       element.special_item.id == filter.id
    //     ) {
    //       filteredArray.push(element);
    //     }
    //   });

    //   break;
  }
  if (filteredArray.length != 0) {
    //  this.filteredArrayTemp = [...this.filteredArrayTemp, ...filteredArray];
    return filteredArray;
  }
}

async function getAllWithPagination(req, res, next) {
  try {
    const options = {
      page: req.params.pageNum,
      populate: ["resturant_id", "dish_type"],

      limit: 4,
      collation: {
        locale: "en",
      },
    };
    const response = await Dishes.paginate({}, options, (err, result) => {
      //    console.log(JSON.stringify(result.docs));

      if (!err) {
        res.json({
          status: 200,
          users: result.docs,
          has_next: result.hasNextPage,
        });
      } else throw "Someting went wrrong";
      // result.docs
      // result.totalDocs = 100
      // result.limit = 10
      // result.page = 1
      // result.totalPages = 10
      // result.hasNextPage = true
      // result.nextPage = 2
      // result.hasPrevPage = false
      // result.prevPage = null
      // result.pagingCounter = 1
    });
    // return await Dishes.find()
    //   .populate("resturant_id")
    //   .populate("dish_type")
    //   .populate("cuisine_type")
    //   .populate("special_item")
    //   .exec();
    return response;
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    const user = await Dishes.find()
      .where({ resturant_id: req.params.id })
      .populate("resturant_id")
      .populate("dish_type")
      // .populate("cuisine_type")
      // .populate("special_item")
      .exec();
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function current(req, res, next) {
  try {
    const user = await Dishes.find()
      .where({ resturant_id: req.user.sub })
      .populate("resturant_id")
      .populate("dish_type")
      // .populate("cuisine_type")
      // .populate("special_item")
      .exec();
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getByIdForUpdate(req, res, next) {
  try {
    const user = await Dishes.findOne()
      .where({ _id: req.params.id })
      .populate("resturant_id")
      .populate("dish_type")
      // .populate("cuisine_type")
      // .populate("special_item")
      .exec();
    console.log(JSON.stringify(user, null, 2));
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    let userParams = req.body;

    if (req.files != undefined) {
      const filePaths = [];
      req.files.forEach((element) => {
        filePaths.push(element.path);
      });
      userParams.dish_images = filePaths;
    }

    // adding other as default category
    if (!userParams.category) {
      let category = await Category.findOne({ category: "other" });
      userParams.category = category._id;
    }
    const dish = new Dishes(userParams);

    if (userParams.discount_price) {
      dish.discount = true;
    }

    // save user
    const Dishdata = await dish.save();

    res.json({ status: "200", message: "successfully Add", Dishdata });
  } catch (err) {
    res.json({ status: "400", message: err.message });
  }
}

async function update(req, res, next) {
  try {
    if (req.files != undefined && req.files.length != 0) {
      const filePaths = [];
      req.files.forEach((element) => {
        filePaths.push(element.path);
      });
      req.body.dish_images = filePaths;
    }

    const dish = await Dishes.findByIdAndUpdate(req.params.id, req.body);
    if (dish !== null) {
      res.json({ success: true });
    } else {
      res.status(404).send("Dish not found");
    }
  } catch (err) {
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    await Dishes.findByIdAndRemove(req.params.id);
    res.json({ message: "dish deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getByResturentId(req, res, next) {
  try {
    data = await Dishes.find({ resturant_id: req.params.id })
      .populate("resturant_id")
      .exec();
    res.json({ status: 200, users: data });
  } catch (err) {
    res.status(500).json(err);
  }
}

// enable/disable dish API
async function toggle(req, res, next) {
  try {
    const dish = await Dishes.findById(req.params.id);
    if (!dish) throw "Dish not found";
    dish.isActive = !dish.isActive;
    const updatedDish = await dish.save();
    res.status(200).json(updatedDish);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getFilteredDishes(req, res, next) {
  try {
    const {
      dish_type,
      // cuisine_type,
      // special_item,
      cost_type,
      low_cost,
      high_cost,
    } = req.body;

    const options = [
      {
        path: "dish_type",
        select: "name",
        match: {
          name: dish_type,
        },
      },
      // {
      //   path: "special_item",
      //   select: "name",
      //   match: {
      //     name: { $in: special_item },
      //   },
      // },
    ];

    // if (cuisine_type.some((item) => item === "all")) {
    //   options.push({
    //     path: "resturant_id",
    //     populate: {
    //       path: "cuisine_type",
    //       select: "name",
    //     },
    //   });
    // } else {
    //   options.push({
    //     path: "resturant_id",
    //     populate: {
    //       path: "cuisine_type",
    //       select: "name",
    //       match: {
    //         name: { $in: cuisine_type },
    //       },
    //     },
    //   });
    // }

    const dishes = await Dishes.find().populate(options);

    let filteredDishes = [];

    if (cost_type === "lower") {
      filteredDishes = dishes.filter(
        (item) =>
          item.dish_type !== null &&
          item.resturant_id &&
          // item.resturant_id.cuisine_type !== null &&
          // item.special_item.length > 0 &&
          parseInt(item.price) <= parseInt(low_cost)
      );
    } else if (cost_type === "above") {
      filteredDishes = dishes.filter(
        (item) =>
          item.dish_type !== null &&
          item.resturant_id &&
          // item.resturant_id.cuisine_type !== null &&
          // item.special_item.length > 0 &&
          parseInt(item.price) >= parseInt(high_cost)
      );
    } else if (cost_type === "between") {
      filteredDishes = dishes.filter(
        (item) =>
          item.dish_type !== null &&
          item.resturant_id &&
          // item.resturant_id.cuisine_type !== null &&
          // item.special_item.length > 0 &&
          parseInt(item.price) > parseInt(low_cost) &&
          parseInt(item.price) < parseInt(high_cost)
      );
    }

    res.json({
      status: "200",
      message: "Filtered Dishes",
      Dishdata: filteredDishes,
    });
  } catch (err) {
    res.status(500).json(err);
  }
}
