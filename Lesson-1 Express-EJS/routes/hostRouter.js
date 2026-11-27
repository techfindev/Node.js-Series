// Core Module
const path = require('path');

// External Module
const express = require('express');
const hostRouter = express.Router();

// Local Module
const rootDir = require("../utils/pathUtil");

hostRouter.get("/add-home", (req, res, next) => {
  res.render('addHome', {pageTitle: 'Add Home to airbnb'});
})

const registeredHomes = [];

hostRouter.post("/add-home", (req, res, next) => {
  console.log('Home Registration successful for:', req.body);
  const formData = Object.fromEntries(
    Object.entries(req.body).map(([key, value]) => [key.trim().toLowerCase(), value])
  );

  registeredHomes.push({
    houseName: formData.housename,
    price: formData.price,
    location: formData.location,
    rating: formData.rating,
    image: formData.image
  });
  res.render('homeAdded', {pageTitle: 'Home Added Successfully'});
})

exports.hostRouter = hostRouter;
exports.registeredHomes = registeredHomes;