module.exports = (req, res, next) => {
  if (req.session && req.session.isLoggedIn) {
    return next();
  }

  if (req.originalUrl.split("?")[0].startsWith("/host/uploads/") || !req.accepts("html")) {
    return res.status(401).send("Please log in to access this resource.");
  }

  res.redirect("/login");
};
