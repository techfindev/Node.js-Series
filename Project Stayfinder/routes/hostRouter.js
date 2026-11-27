const express = require("express");
const hostController = require("../controllers/hostController");
const multer = require("multer");
const { upload } = require("../utils/imageUpload");

const router = express.Router();

const handlePhotoUpload = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError || error.code === "INVALID_IMAGE_TYPE") {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Photo must be 5 MB or smaller."
          : error.code === "INVALID_IMAGE_TYPE"
            ? error.message
            : "Upload one JPG, PNG, or WebP photo.";
      return res.status(422).render("host/add-home", {
        values: req.body || {},
        errors: [message],
      });
    }

    next(error);
  });
};

router.get("/add-home", hostController.showAddHome);
router.post("/add-home", handlePhotoUpload, hostController.addHome);
router.get("/host-home-list", hostController.showHostHomes);

module.exports = router;
