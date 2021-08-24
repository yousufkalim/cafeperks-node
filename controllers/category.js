const db = require("../helpers/db");
const Category = db.Category;
const Dish = db.Dish;

module.exports = {
  getAll,
  create,
  disable,
  _delete,
};

// getting all categories
async function getAll(req, res, next) {
  try {
    const category = await Category.find();
    res.status(200).json(category);
  } catch (err) {
    res.status(500).json(err);
  }
}

// creating categories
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
    res.status(500).json(err);
  }
}

// eanbling disabling
async function disable(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) throw "Category not found";
    category.isActive = !category.isActive;
    const updated = await category.save();
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json(err);
  }
}

// deleting categories
async function _delete(req, res, next) {
  try {
    //   replacing dish with deleted category with others
    let dish = await Dish.find({ category: req.params.id });
    let category = await Category.findOne({ category: "other" });
    Promise.all(
      dish.map(async (item) => {
        item.category = category._id;
        await Dish.findByIdAndUpdate(item._id, item);
      })
    );
    // delete
    await Category.findByIdAndDelete(req.params.id);

    res.status(200).json({ mesasge: "category deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
}
