module.exports = (requiredRole) => (req, res, next) => {
  if (!req.session || !req.session.isLoggedIn) {
    return res.redirect("/login");
  }

  if (!req.session.userType) {
    return res.redirect("/login");
  }

  if (req.session.userType !== requiredRole) {
    return res.redirect(requiredRole === "host" ? "/homes" : "/host/host-home-list");
  }

  next();
};
