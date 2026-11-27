const bcrypt = require("bcryptjs");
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
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).render("auth/login", {
        pageTitle: "Log in",
        currentPage: "auth",
        error: "Email or password is incorrect.",
        email,
      });
    }

    startSession(req, res, user, next);
  } catch (error) {
    next(error);
  }
};

exports.getRegister = (req, res) => {
  res.render("auth/register", {
    pageTitle: "Create account",
    currentPage: "auth",
    error: null,
    values: {
      firstName: "",
      lastName: "",
      email: "",
      userType: "guest",
    },
  });
};

exports.postRegister = async (req, res, next) => {
  const body = req.body || {};
  const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
  const lastName = typeof body.lastName === "string" ? body.lastName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const userType = typeof body.userType === "string" ? body.userType : "";
  const values = { firstName, lastName, email, userType };

  if (
    !firstName ||
    !lastName ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < 8 ||
    !["guest", "host"].includes(userType)
  ) {
    return res.status(400).render("auth/register", {
      pageTitle: "Create account",
      currentPage: "auth",
      error: "Enter all details, use a valid email and a password with at least 8 characters.",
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
    });
    await user.save();
    res.redirect("/login");
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).render("auth/register", {
        pageTitle: "Create account",
        currentPage: "auth",
        error: "An account with this email already exists.",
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
    req.session.userFirstName = user.firstName;
    req.session.userType = user.userType;

    req.session.save((saveError) => {
      if (saveError) return next(saveError);
      res.redirect(user.userType === "host" ? "/host/host-home-list" : "/homes");
    });
  });
}
