const express = require("express");
const storeController = require("../controllers/storeController");

const router = express.Router();

router.get("/", storeController.showHomes);
router.get("/favourites", storeController.showFavourites);
router.get("/booking-status", storeController.showBookingStatus);
router.post("/booking-status", storeController.checkBookingStatus);
router.post("/favourites/:homeId/toggle", storeController.toggleFavourite);
router.post("/homes/:homeId/book", storeController.bookHome);
router.get("/homes/:homeId", storeController.showHomeDetails);

module.exports = router;
