const Home = require("../models/home");

exports.getAddHome = (req, res, next) => {
  res.render("host/addHome", {
    pageTitle: "Add Home to airbnb",
    currentPage: "addhome",
});
};

exports.getEditHome = (req, res, next) => {
  const homeId = req.params.homeId;
  Home.findById(homeId, (error, home) => {
    if (error) return next(error);
    if (!home) {
      return res.redirect("/host/host-home-list");
    }

    res.render("host/edit-home", {
      home: home,
      pageTitle: "Edit Home",
      currentPage: "editHome",
    });
  });
};

exports.getHostHomes = (req, res, next) => {
  Home.find()((error, registeredHomes) => {
    if (error) return next(error);
    res.render("host/host-home-list", {
      registeredHomes: registeredHomes,
      pageTitle: "Host Homes List",
      currentPage: "host-homes",
    });
  });
};

exports.postAddHome = (req, res, next) => {
  const { houseName, price, location, rating, image: photoUrl } = req.body;
  const home = new Home(houseName, price, location, rating, photoUrl);
  home.save((error) => {
    if (error) return next(error);
    res.render("host/home-added", {
      pageTitle: "Home Added Successfully",
      currentPage: "homeAdded",
    });
  });
};

exports.postEditHome = (req, res, next) => {
  const { houseName, price, location, rating, image: photoUrl } = req.body;
  const { homeId } = req.params;

  const updatedHome = new Home(houseName, price, location, rating, photoUrl);
  Home.updateById(homeId, updatedHome, (error) => {
    if (error) return next(error);
    res.redirect(`/host/edit-home/${homeId}`);
  });
};

exports.postDeleteHome = (req, res, next) => {
  const homeId = req.params.homeId;
  Home.deleteById(homeId, (error) => {
    if (error) return next(error);
    res.redirect("/host/host-home-list");
  });
};


