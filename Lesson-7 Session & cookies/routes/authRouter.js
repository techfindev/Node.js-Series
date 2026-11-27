const express = require("express");
const { body } = require("express-validator");
const authController = require("../controllers/authController");

const authRouter = express.Router();
const signupValidation = [
  body("firstName").trim().notEmpty().withMessage("Enter your first name."),
  body("lastName").trim().notEmpty().withMessage("Enter your last name."),
  body("email").trim().isEmail().withMessage("Enter a valid email address."),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long."),
  body("confirmPassword")
    .custom((value, { req }) => value === (req.body || {}).password)
    .withMessage("Passwords do not match."),
  body("userType")
    .isIn(["guest", "host"])
    .withMessage("Choose guest or host."),
  body("terms")
    .equals("accepted")
    .withMessage("Accept the terms and conditions to continue."),
];

authRouter.get("/login", authController.getLogin);
authRouter.post("/login", authController.postLogin);
authRouter.get("/signup", authController.getSignup);
authRouter.post("/signup", signupValidation, authController.postSignup);
authRouter.get("/register", (req, res) => res.redirect("/signup"));
authRouter.post("/register", signupValidation, authController.postSignup);
authRouter.post("/logout", authController.postLogout);

module.exports = authRouter;
