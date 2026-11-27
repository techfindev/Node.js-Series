const { ObjectId } = require("mongodb");
const { getDB } = require("../utils/databaseUtil");

const toHome = (document) => {
  const { _id, ...home } = document;
  return { ...home, id: _id.toString() };
};

module.exports = class Home {
  constructor(houseName, price, location, rating, photoUrl, description = null, id) {
    this.houseName = houseName;
    this.price = price;
    this.location = location;
    this.rating = rating;
    this.photoUrl = photoUrl;
    this.description = description;
    this.id = id;
  }

  save(callback) {
    const homes = getDB().collection("homes");
    const home = {
      houseName: this.houseName,
      price: this.price,
      location: this.location,
      rating: this.rating,
      photoUrl: this.photoUrl,
      description: this.description,
    };

    if (this.id) {
      if (!ObjectId.isValid(this.id)) {
        return callback(new Error("Invalid home ID"));
      }

      return homes
        .updateOne({ _id: new ObjectId(this.id) }, { $set: home })
        .then((result) => callback(null, result))
        .catch(callback);
    }

    return homes
      .insertOne(home)
      .then((result) => {
        this.id = result.insertedId.toString();
        callback(null, result);
      })
      .catch(callback);
  }

  static find()(callback) {
    return getDB()
      .collection("homes")
      .find()
      .toArray()
      .then((homes) => callback(null, homes.map(toHome)))
      .catch(callback);
  }

  static findById(homeId, callback) {
    if (!ObjectId.isValid(homeId)) {
      return callback(null, null);
    }

    return getDB()
      .collection("homes")
      .findOne({ _id: new ObjectId(homeId) })
      .then((home) => callback(null, home && toHome(home)))
      .catch(callback);
  }

  static updateById(homeId, updatedHome, callback) {
    if (!ObjectId.isValid(homeId)) {
      return callback(new Error("Invalid home ID"));
    }

    return getDB()
      .collection("homes")
      .updateOne(
        { _id: new ObjectId(homeId) },
        {
          $set: {
            houseName: updatedHome.houseName,
            price: updatedHome.price,
            location: updatedHome.location,
            rating: updatedHome.rating,
            photoUrl: updatedHome.photoUrl,
            description: updatedHome.description,
          },
        }
      )
      .then((result) => {
        if (result.matchedCount === 0) {
          return callback(new Error("Home not found"));
        }
        callback(null, result);
      })
      .catch(callback);
  }

  static deleteById(homeId, callback) {
    if (!ObjectId.isValid(homeId)) {
      return callback(new Error("Invalid home ID"));
    }

    return getDB()
      .collection("homes")
      .deleteOne({ _id: new ObjectId(homeId) })
      .then((result) => {
        if (result.deletedCount === 0) {
          return callback(new Error("Home not found"));
        }
        callback(null, result);
      })
      .catch(callback);
  }
};
