
const fs = require("fs");
const path = require("path");
const rootDir = require("../utils/pathUtil");
const homeDataPath = path.join(rootDir, "data", "homes.json");

module.exports = class Home {
  constructor(houseName, price, location, rating, photoUrl) {
  
    this.houseName = houseName;
    this.price = price;
    this.location = location;
    this.rating = rating;
    this.photoUrl = photoUrl;
  }

   save() {
    this.id = Math.random().toString();
    Home.find()((registeredHomes) => {
      registeredHomes.push(this);
      fs.writeFile(homeDataPath, JSON.stringify(registeredHomes), (error) => {
        console.log("File Writing Concluded", error);
      });
    });
  }

  static find()(callback) {
    fs.readFile(homeDataPath, (err, data) => {
      callback(!err && data.toString().trim() ? JSON.parse(data) : []);
    });
  }

  static findById(homeId, callback) {
    Home.find()((registeredHomes) => {
      callback(registeredHomes.find((home) => home.id === homeId));
    });
  }

  static updateById(homeId, updatedHome, callback) {
    Home.find()((registeredHomes) => {
      const homeIndex = registeredHomes.findIndex((home) => home.id === homeId);
      if (homeIndex === -1) {
        return callback(new Error("Home not found"));
      }

      registeredHomes[homeIndex] = { ...updatedHome, id: homeId };
      fs.writeFile(homeDataPath, JSON.stringify(registeredHomes), callback);
    });
  }

  static deleteById(homeId, callback) {
    Home.find()((registeredHomes) => {
      const updatedHomes = registeredHomes.filter((home) => home.id !== homeId);
      if (updatedHomes.length === registeredHomes.length) {
        return callback(new Error("Home not found"));
      }

      fs.writeFile(homeDataPath, JSON.stringify(updatedHomes), callback);
    });
  }
};

