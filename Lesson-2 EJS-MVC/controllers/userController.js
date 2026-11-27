
const Home = require("../models/home");
const path = require("path");
const rootDir = require("../utils/pathUtil");


exports.getIndex = (req, res, next) => {
  Home.find()((registeredHomes) =>
    res.render("user/index", {
      registeredHomes: registeredHomes,
      pageTitle: "airbnb Home",
      currentPage: "index",
    })
  );
};


exports.getHomes = (req, res, next) => {
  Home.find()((registeredHomes) =>
    res.render("user/home-list", {
      registeredHomes: registeredHomes,
      pageTitle: "Home List",
      currentPage: "Home",
    })
  );
};