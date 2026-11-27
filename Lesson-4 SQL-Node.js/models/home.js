const db = require("../utils/databaseUtil");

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
    if (this.id) {
      return db.query(
        "UPDATE homes SET houseName = ?, price = ?, location = ?, rating = ?, photoUrl = ?, description = ? WHERE id = ?",
        [this.houseName, this.price, this.location, this.rating, this.photoUrl, this.description, this.id],
        callback
      );
    }

    return db.query(
      "INSERT INTO homes (houseName, price, location, rating, photoUrl, description) VALUES (?, ?, ?, ?, ?, ?)",
      [this.houseName, this.price, this.location, this.rating, this.photoUrl, this.description],
      (error, result) => {
        if (!error) this.id = result.insertId;
        callback(error, result);
      }
    );
  }

  static find()(callback) {
    return db.query("SELECT * FROM homes", (error, rows) => {
      callback(error, rows && rows.map((home) => ({ ...home, id: String(home.id) })));
    });
  }

  static findById(homeId, callback) {
    return db.query("SELECT * FROM homes WHERE id = ?", [homeId], (error, rows) => {
      const home = rows && rows[0];
      callback(error, home && { ...home, id: String(home.id) });
    });
  }

  static updateById(homeId, updatedHome, callback) {
    return db.query(
      "UPDATE homes SET houseName = ?, price = ?, location = ?, rating = ?, photoUrl = ?, description = ? WHERE id = ?",
      [
        updatedHome.houseName,
        updatedHome.price,
        updatedHome.location,
        updatedHome.rating,
        updatedHome.photoUrl,
        updatedHome.description,
        homeId,
      ],
      callback
    );
  }

  static deleteById(homeId, callback) {
    return db.query("DELETE FROM homes WHERE id = ?", [homeId], callback);
  }
};
