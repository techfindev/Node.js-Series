const Home = require("../models/home");

exports.getAddHome = (req, res, next) => {
  res.render("host/addHome", {
    pageTitle: "Add Home to airbnb",
    currentPage: "addhome",
});
};

exports.getEditHome = (req, res, next) => {
  const homeId = req.params.homeId;
  Home.findHomeById(homeId, (error, home) => {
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
  Home.find().exec().then((registeredHomes) => {
    res.render("host/host-home-list", {
      registeredHomes: registeredHomes,
      pageTitle: "Host Homes List",
      currentPage: "host-homes",
    });
  }).catch(next);
};

exports.postAddHome = (req, res, next) => {
  const { houseName, price, location, rating, description, image } = req.body;
  const photoUrl = image ? image.trim() : null;
  const home = new Home({
    houseName,
    price,
    location,
    rating,
    photoUrl,
    description,
  });
  home
    .save()
    .then(() => {
      res.render("host/home-added", {
        pageTitle: "Home Added Successfully",
        currentPage: "homeAdded",
      });
    })
    .catch(next);
};

exports.postEditHome = (req, res, next) => {
  const { houseName, price, location, rating, description, image } = req.body;
  const { homeId } = req.params;

  Home.findHomeById(homeId, (findError, existingHome) => {
    if (findError) return next(findError);
    if (!existingHome) return res.status(404).send("Home not found");

    const photoUrl = image && image.trim() ? image.trim() : existingHome.photoUrl;
    const updatedHome = {
      houseName,
      price,
      location,
      rating,
      photoUrl,
      description,
    };

    Home.updateById(homeId, updatedHome, (updateError) => {
      if (updateError) return next(updateError);
      res.redirect(`/host/edit-home/${homeId}`);
    });
  });
};

exports.postDeleteHome = (req, res, next) => {
  const homeId = req.params.homeId;
  Home.deleteById(homeId, (error) => {
    if (error) return next(error);
    res.redirect("/host/host-home-list");
  });
};


