const Home = require("../models/home");
const Booking = require("../models/booking");
const favourites = require("../utils/favourites");

const withFavouriteState = (homes, favouriteIds) =>
  homes.map((home) => ({
    ...home,
    isFavourite: favouriteIds.includes(home.id),
  }));

exports.showHomes = (req, res) => {
  const homes = withFavouriteState(Home.getAll(), favourites.getIds(req));
  res.render("index", { homes });
};

exports.showHomeDetails = (req, res, next) => {
  const home = Home.findById(req.params.homeId);

  if (!home) {
    return next();
  }

  home.isFavourite = favourites.getIds(req).includes(home.id);
  res.render("home", {
    home,
    bookingErrors: [],
    bookingValues: {},
  });
};

exports.bookHome = (req, res, next) => {
  const home = Home.findById(req.params.homeId);

  if (!home) {
    return next();
  }

  const bookingValues = {
    guestName: typeof req.body.guestName === "string" ? req.body.guestName.trim() : "",
    guestEmail: typeof req.body.guestEmail === "string" ? req.body.guestEmail.trim() : "",
    checkIn: typeof req.body.checkIn === "string" ? req.body.checkIn : "",
    checkOut: typeof req.body.checkOut === "string" ? req.body.checkOut : "",
    guests: typeof req.body.guests === "string" ? req.body.guests : "",
  };
  const errors = [];
  const checkInDate = new Date(`${bookingValues.checkIn}T00:00:00.000Z`);
  const checkOutDate = new Date(`${bookingValues.checkOut}T00:00:00.000Z`);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const guests = Number(bookingValues.guests);

  if (!bookingValues.guestName || bookingValues.guestName.length > 100) {
    errors.push("Enter your name (up to 100 characters).");
  }
  if (
    bookingValues.guestEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingValues.guestEmail)
  ) {
    errors.push("Enter a valid email address.");
  }
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(bookingValues.checkIn) ||
    Number.isNaN(checkInDate.getTime()) ||
    checkInDate.toISOString().slice(0, 10) !== bookingValues.checkIn ||
    checkInDate < today
  ) {
    errors.push("Choose a valid check-in date that is today or later.");
  }
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(bookingValues.checkOut) ||
    Number.isNaN(checkOutDate.getTime()) ||
    checkOutDate.toISOString().slice(0, 10) !== bookingValues.checkOut ||
    checkOutDate <= checkInDate
  ) {
    errors.push("Check-out must be a valid date after check-in.");
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
    errors.push("Choose between 1 and 20 guests.");
  }

  if (errors.length) {
    home.isFavourite = favourites.getIds(req).includes(home.id);
    return res.status(422).render("home", {
      home,
      bookingErrors: errors,
      bookingValues,
    });
  }

  const booking = Booking.add({
    homeId: home.id,
    homeName: home.name,
    guestName: bookingValues.guestName,
    guestEmail: bookingValues.guestEmail,
    checkIn: bookingValues.checkIn,
    checkOut: bookingValues.checkOut,
    guests,
  });

  res.status(201).render("booking-confirmation", { home, booking });
};

exports.showFavourites = (req, res) => {
  const ids = favourites.getIds(req);
  const homes = withFavouriteState(
    Home.getAll().filter((home) => ids.includes(home.id)),
    ids,
  );

  res.render("favourites", { homes });
};

exports.showBookingStatus = (req, res) => {
  res.render("booking-status", { booking: null, error: null, values: {} });
};

exports.checkBookingStatus = (req, res) => {
  const values = {
    bookingId: typeof req.body.bookingId === "string" ? req.body.bookingId.trim() : "",
    guestEmail: typeof req.body.guestEmail === "string" ? req.body.guestEmail.trim() : "",
  };

  if (
    !values.bookingId ||
    values.bookingId.length > 100 ||
    values.guestEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.guestEmail)
  ) {
    return res.status(422).render("booking-status", {
      booking: null,
      error: "Enter a valid booking ID and email address.",
      values,
    });
  }

  const booking = Booking.findByIdAndEmail(values.bookingId, values.guestEmail);
  res.status(booking ? 200 : 404).render("booking-status", {
    booking,
    error: booking ? null : "No booking found with that ID and email. Please check and try again.",
    values: { bookingId: values.bookingId, guestEmail: "" },
  });
};

exports.toggleFavourite = (req, res, next) => {
  const home = Home.findById(req.params.homeId);

  if (!home) {
    return next();
  }

  const ids = favourites.getIds(req);
  const updatedIds = ids.includes(home.id)
    ? ids.filter((id) => id !== home.id)
    : [...ids, home.id];

  favourites.setIds(res, updatedIds);
  res.redirect(303, `/homes/${encodeURIComponent(home.id)}`);
};

exports.showNotFound = (req, res) => {
  res.status(404).render("404");
};
