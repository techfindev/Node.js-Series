
const mongoose = require("mongoose");
const Home = require("../models/home");
const Favorite = require("../models/favorite");
const Booking = require("../models/booking");
const { rulesDir, isRulesFilename } = require("../utils/uploadUtil");

exports.getIndex = (req, res, next) => {
  Home.find().exec().then((registeredHomes) => {
    res.render("user/index", {
      registeredHomes: registeredHomes,
      pageTitle: "airbnb Home",
      currentPage: "index",
    });
  }).catch(next);
};

exports.getHomes = (req, res, next) => {
  Home.find().exec().then((registeredHomes) => {
    res.render("user/home-list", {
      registeredHomes: registeredHomes,
      pageTitle: "Home List",
      currentPage: "Home",
    });
  }).catch(next);
};

exports.getBookings = (req, res, next) => {
  Booking.getAll((error, bookings) => {
    if (error) return next(error);

    Home.find().exec().then((homes) => {
      const bookingsWithHomes = bookings
        .map((booking) => ({
          ...booking,
          home: homes.find((home) => home.id === booking.homeId),
        }))
        .filter((booking) => booking.home);

      res.render("user/bookings", {
        bookings: bookingsWithHomes,
        pageTitle: "My Bookings",
        currentPage: "Bookings",
      });
    }).catch(next);
  });
};

exports.getBookingForm = (req, res, next) => {
  Home.findHomeById(req.params.homeId, (error, home) => {
    if (error) return next(error);
    if (!home) return res.status(404).send("Home not found");

    res.render("user/booking-form", {
      home,
      pageTitle: "Book a Home",
      currentPage: "Bookings",
    });
  });
};

exports.postAddBooking = (req, res, next) => {
  const { homeId, guestName, guestEmail, checkIn, checkOut } = req.body;
  const guests = Number(req.body.guests);

  if (
    !homeId ||
    !guestName ||
    !guestEmail ||
    !checkIn ||
    !checkOut ||
    !Number.isInteger(guests) ||
    guests < 1
  ) {
    return res.status(400).send("Please fill in all booking details");
  }

  const isValidDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  };

  if (!isValidDate(checkIn) || !isValidDate(checkOut) || checkOut <= checkIn) {
    return res.status(400).send("Please select valid check-in and check-out dates");
  }

  Home.findHomeById(homeId, (error, home) => {
    if (error) return next(error);
    if (!home) return res.status(404).send("Home not found");

    const booking = {
      homeId: home.id,
      homeName: home.houseName,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      checkIn,
      checkOut,
      guests,
    };

    Booking.add(booking, (error) => {
      if (error) return next(error);
      res.redirect("/bookings");
    });
  });
};

exports.getFavouriteList = (req, res, next) => {
  Favorite.getFavourites((error, favouriteHomes) => {
    if (error) {
      return next(error);
    }
    res.render("user/favourite-list", {
      registeredHomes: favouriteHomes,
      pageTitle: "My Favorites",
      currentPage: "Favorites",
    });
  });
};

exports.postAddFavourite = (req, res, next) => {
  Favorite.postAddFavourite(req.body.homeId, error => {
    if (error) {
      return next(error);
    }
    res.redirect("/favourites");
  });
};

exports.postRemoveFavourite = (req, res, next) => {
  Favorite.postRemoveFavourite(req.body.homeId, error => {
    if (error) {
      return next(error);
    }
    res.redirect("/favourites");
  });
};

exports.getHomeDetails = (req, res, next) => {
  const homeId = req.params.homeId;
  Home.findHomeById(homeId, (error, home) => {
    if (error) return next(error);
    if (!home) {
      console.log("Home not found");
      res.redirect("/homes");
    } else {
      res.render("user/home-detail", {
        home: home,
        pageTitle: "Home Detail",
        currentPage: "Home",
      });
    }
  });
};

exports.getHomeRules = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.homeId)) {
    return res.status(404).send("House rules not found");
  }

  try {
    const home = await Home.findById(req.params.homeId).select("rulesFileName").exec();
    if (!home || !isRulesFilename(home.rulesFileName)) {
      return res.status(404).send("House rules not found");
    }

    res.set("X-Content-Type-Options", "nosniff");
    res.download(
      home.rulesFileName,
      `home-rules-${home.id}.pdf`,
      { root: rulesDir },
      (error) => {
        if (error) next(error);
      }
    );
  } catch (error) {
    next(error);
  }
};