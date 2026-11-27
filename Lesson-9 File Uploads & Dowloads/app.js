
require("dotenv").config();

// Core Module
const path = require('path');

// External Module
const express = require('express');
const mongoose = require('mongoose');
const session = require("express-session");
const { MongoStore } = require("connect-mongo");

//Local Module
const authRouter = require("./routes/authRouter");
const userRouter = require("./routes/userRouter");
const hostRouter = require("./routes/hostRouter");
const requireAuth = require("./middleware/requireAuth");
const requireRole = require("./middleware/requireRole");
const userController = require("./controllers/userController");
const hostController = require("./controllers/hostController");
const User = require("./models/user");
const rootDir = require("./utils/pathUtil");
const errors = require("./controllers/error");

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(rootDir, 'views'));

const PORT = 3000;
const mongoUri = process.env.MONGODB_URI;
const mongoDbName = process.env.MONGODB_DB || "airbnb";
const sessionSecret = process.env.SESSION_SECRET;

if (!mongoUri) {
  throw new Error("MONGODB_URI environment variable is required");
}

if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error("SESSION_SECRET must be set to a random value of at least 32 characters");
}

mongoose.connect(mongoUri, { dbName: mongoDbName })
  .then(() => {
    console.log("MongoDB connected");

    const sessionStore = MongoStore.create({
      client: mongoose.connection.getClient(),
      dbName: mongoDbName,
      collectionName: "sessions",
    });

    app.use(express.urlencoded({ extended: false }));
    app.use(express.static(path.join(rootDir, 'public')));
    app.use(session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      store: sessionStore,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000,
      },
    }));
    app.use(async (req, res, next) => {
      if (
        req.session.isLoggedIn &&
        !req.session.userFirstName &&
        mongoose.isValidObjectId(req.session.userId)
      ) {
        try {
          const user = await User.findById(req.session.userId).select("firstName").exec();
          if (user) req.session.userFirstName = user.firstName;
        } catch (error) {
          return next(error);
        }
      }

      res.locals.isLoggedIn = Boolean(req.session.isLoggedIn);
      res.locals.currentUserEmail = req.session.userEmail || null;
      res.locals.currentUserFirstName = req.session.userFirstName || null;
      res.locals.userType = req.session.userType || null;
      next();
    });

    app.use("/", authRouter);
    app.get("/", userController.getIndex);
    app.use(requireAuth);
    app.get("/host/uploads/:filename", hostController.getUploadedPhoto);
    app.use("/host", requireRole("host"), hostRouter);
    app.use("/", userRouter);
    app.use("/user", userRouter);

    app.use((req, res, next) => {
      errors.get404(req, res, next);
    });

    app.listen(PORT, () => {
      console.log(`Server running on address http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exitCode = 1;
  });