// External Module
const express = require("express");
const userRouter = express.Router();

// Local Module
const requireRole = require("../middleware/requireRole");
const userController = require("../controllers/userController");

userRouter.use(["/homes", "/bookings", "/favourites", "/favorites"], requireRole("guest"));

userRouter.get("/", userController.getIndex);
userRouter.get("/homes", userController.getHomes);
//homes/1
userRouter.get("/homes/:homeId/rules", userController.getHomeRules);
userRouter.get("/homes/:homeId", userController.getHomeDetails);
userRouter.get("/bookings", userController.getBookings);
userRouter.get("/bookings/new/:homeId", userController.getBookingForm);
userRouter.post("/bookings", userController.postAddBooking);
userRouter.get("/favourites", userController.getFavouriteList);
userRouter.get("/favorites", userController.getFavouriteList);
userRouter.post("/favourites", userController.postAddFavourite);
userRouter.post("/favourites/remove", userController.postRemoveFavourite);

module.exports = userRouter;