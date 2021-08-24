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
    res.status(500).json(err);
  }
}

// updating images
async function update(req, res, next) {
  try {
    const slider = await Slider.findOne();
    if (slider) {
      if (req.files != undefined && req.files.length != 0) {
        const filePaths = [];
        req.files.forEach((element) => {
          filePaths.push(element.path);
        });
        req.body.images = filePaths;
      }
    }
    Object.assign(slider, req.body);
    await slider.save();
    res.status(200).json(slider);
  } catch (err) {
    res.status(500).json(err);
  }
}
