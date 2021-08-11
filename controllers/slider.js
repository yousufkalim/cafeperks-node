const db = require("../helpers/db");
const Slider = db.Slider;

module.exports = {
  getAll,
  update,
};

async function getAll(req, res, next) {
  try {
    const slider = await Slider.find();
    res.status(200).json(slider);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const slider = await Slider.findOne();
    console.log(slider);
    const images = req.body.images;

    switch (images.length) {
      case 1:
        slider.images.pop();
        slider.images.unshift(images[0]);
        break;
      case 2:
        slider.images.pop();
        slider.images.pop();
        slider.images.unshift(images[0]);
        slider.images.unshift(images[1]);
        break;
      case 3:
        slider.images.pop();
        slider.images.pop();
        slider.images.pop();
        slider.images.unshift(images[0]);
        slider.images.unshift(images[1]);
        slider.images.unshift(images[2]);
        break;
      default:
        res.status(500).json("Invalid length of images array");
    }
    await Slider.findByIdAndUpdate(slider._id, slider);
    res.status(200).json(slider);
  } catch (err) {
    next(err);
  }
}
