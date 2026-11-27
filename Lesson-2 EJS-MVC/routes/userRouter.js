// External Module
const express = require("express");
const userRouter = express.Router();

// Local Module
const userController = require("../controllers/userController");

userRouter.get("/", userController.getHomes);
userRouter.get("/homes", userController.getHomes);
// userRouter.get("/bookings", userController.getBookings);
// userRouter.get("/favourites", userController.getFavouriteList);

module.exports = userRouter;