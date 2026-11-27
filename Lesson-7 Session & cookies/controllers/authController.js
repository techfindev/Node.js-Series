const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");
const User = require("../models/user");

exports.getLogin = (req, res) => {
  res.render("auth/login", {
    pageTitle: "Log in",
    currentPage: "auth",
    error: null,
    email: "",
  });
};

exports.postLogin = async (req, res, next) => {
  const body = req.body || {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return res.status(400).render("auth/login", {
      pageTitle: "Log in",
      currentPage: "auth",
      error: "Enter your email and password.",
      email,
    });
  }

  try {
    const user = await User.findOne({ email }).select("+passwordHash").exec();
    if (!user) {
      return res.status(401).render("auth/login", {
        pageTitle: "Log in",
        currentPage: "auth",
        error: "No account was found with that email address.",
        email,
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).render("auth/login", {
        pageTitle: "Log in",
        currentPage: "auth",
        error: "The password is incorrect.",
        email,
      });
    }

    startSession(req, res, user, next);
  } catch (error) {
    next(error);
  }
};

exports.getSignup = (req, res) => {
  res.render("auth/signup", {
    pageTitle: "Sign up",
    currentPage: "auth",
    errors: [],
    values: {
      firstName: "",
      lastName: "",
      email: "",
      userType: "guest",
      termsAccepted: false,
    },
  });
};

exports.postSignup = async (req, res, next) => {
  const body = req.body || {};
  const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
  const lastName = typeof body.lastName === "string" ? body.lastName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const userType = typeof body.userType === "string" ? body.userType : "guest";
  const termsAccepted = body.terms === "accepted";
  const values = { firstName, lastName, email, userType, termsAccepted };
  const errors = validationResult(req)
    .array()
    .map(({ msg, path }) => ({ msg, path }));

  if (errors.length > 0) {
    return res.status(400).render("auth/signup", {
      pageTitle: "Sign up",
      currentPage: "auth",
      errors,
      values,
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = new User({
      firstName,
      lastName,
      email,
      passwordHash,
      userType,
      termsAccepted,
    });
    await user.save();
    res.redirect("/login");
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).render("auth/signup", {
        pageTitle: "Sign up",
        currentPage: "auth",
        errors: [{ msg: "An account with this email already exists.", path: "email" }],
        values,
      });
    }
    next(error);
  }
};

exports.postLogout = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("connect.sid", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    res.redirect("/");
  });
};

function startSession(req, res, user, next) {
  req.session.regenerate((error) => {
    if (error) return next(error);

    req.session.isLoggedIn = true;
    req.session.userId = user._id.toString();
    req.session.userEmail = user.email;

    req.session.save((saveError) => {
      if (saveError) return next(saveError);
      res.redirect("/");
    });
  });
}
