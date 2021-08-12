const db = require("../helpers/db");
const Slider = db.Slider;

module.exports = {
  getAll,
  update,
};

// getting all images
async function getAll(req, res, next) {
  try {
    const slider = await Slider.find();
    res.status(200).json(slider);
  } catch (err) {
    next(err);
  }
}

// updating images
async function update(req, res, next) {
  try {
    const slider = await Slider.findOne();
    const images = req.body.images;

    if (images) {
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
      }
    }
    if (req.body.phone) {
      slider.phone = req.body.phone;
    }
    await Slider.findByIdAndUpdate(slider._id, slider);
    res.status(200).json(slider);
  } catch (err) {
    next(err);
  }
}
