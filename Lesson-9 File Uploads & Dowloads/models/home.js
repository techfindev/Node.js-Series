const mongoose = require("mongoose");

const homeSchema = new mongoose.Schema({
  houseName: String,
  price: Number,
  location: String,
  rating: Number,
  photoUrl: String,
  description: String,
  rulesFileName: {
    type: String,
    default: null,
  },
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

homeSchema.statics.findHomeById = function (homeId, callback) {
  if (!mongoose.isValidObjectId(homeId)) {
    return callback(null, null);
  }

  this.findById(homeId)
    .exec()
    .then((home) => callback(null, home))
    .catch(callback);
};

homeSchema.statics.updateById = function (homeId, updatedHome, callback) {
  if (!mongoose.isValidObjectId(homeId)) {
    return callback(new Error("Invalid home ID"));
  }

  this.findByIdAndUpdate(homeId, {
    houseName: updatedHome.houseName,
    price: updatedHome.price,
    location: updatedHome.location,
    rating: updatedHome.rating,
    photoUrl: updatedHome.photoUrl,
    description: updatedHome.description,
  })
    .exec()
    .then((home) => {
      if (!home) {
        return callback(new Error("Home not found"));
      }
      callback(null, home);
    })
    .catch(callback);
};

homeSchema.statics.deleteById = function (homeId, callback) {
  if (!mongoose.isValidObjectId(homeId)) {
    return callback(new Error("Invalid home ID"));
  }

  this.findByIdAndDelete(homeId)
    .exec()
    .then((home) => {
      if (!home) {
        return callback(new Error("Home not found"));
      }
      callback(null, home);
    })
    .catch(callback);
};

module.exports = mongoose.model("Home", homeSchema);
