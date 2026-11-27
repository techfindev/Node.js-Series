const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema({
  homeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Home",
    required: true,
    unique: true,
  },
});

favoriteSchema.statics.getFavourites = function (callback) {
  this.find()
    .populate("homeId")
    .exec()
    .then((favourites) => callback(null, favourites.map(({ homeId }) => homeId).filter(Boolean)))
    .catch(callback);
};

favoriteSchema.statics.postAddFavourite = function (homeId, callback) {
  if (!mongoose.isValidObjectId(homeId)) {
    return callback(new Error("Invalid home ID"));
  }

  this.findOneAndUpdate(
    { homeId },
    { $setOnInsert: { homeId } },
    { upsert: true }
  )
    .exec()
    .then(() => callback(null))
    .catch(callback);
};

favoriteSchema.statics.postRemoveFavourite = function (homeId, callback) {
  if (!mongoose.isValidObjectId(homeId)) {
    return callback(new Error("Invalid home ID"));
  }

  this.deleteOne({ homeId })
    .exec()
    .then(() => callback(null))
    .catch(callback);
};

module.exports = mongoose.model("Favorite", favoriteSchema);
