const db = require("../helpers/db");
const Category = db.Category;
const Dish = db.Dish;

module.exports = {
  getAll,
  create,
  disable,
  _delete,
};

async function getAll(req, res, next) {
  try {
    const category = await Category.find();
    res.status(200).json(category);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    Category.create(req.body, (err, data) => {
      if (err) {
        res.status(500).json(err);
      } else {
        res.status(201).json(data);
      }
    });
  } catch (err) {
    next(err);
  }
}

async function disable(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) throw "Category not found";
    category.isActive = !category.isActive;
    await Category.findByIdAndUpdate(req.params.id, category);
    res.status(200).json({});
  } catch (err) {
    next(err);
  }
}

async function _delete(req, res, next) {
  try {
    let dish = await Dish.find({ category: req.params.id });
    let category = await Category.findOne({ category: "other" });
    console.log("category:::", category);
    console.log("dish:::", dish);
    Promise.all(
      dish.map(async (item) => {
        console.log("cate:::", category._id);
        console.log("item:::", item._id);
        item.category = category._id;
        await Dish.findByIdAndUpdate(item._id, item);
      })
    );
    await Category.findByIdAndDelete(req.params.id);

    res.status(200).json({});
  } catch (err) {
    next(err);
  }
}
