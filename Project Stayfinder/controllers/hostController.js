const fs = require("node:fs");
const Home = require("../models/home");
const imageUpload = require("../utils/imageUpload");

const textField = (value) => (typeof value === "string" ? value.trim() : "");

const createId = (name, homes) => {
  const baseId =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "stay";
  let id = baseId;
  let suffix = 2;

  while (homes.some((home) => home.id === id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }

  return id;
};

exports.showAddHome = (req, res) => {
  res.render("host/add-home", {
    values: {},
    errors: [],
  });
};

exports.addHome = (req, res) => {
  const values = {
    name: textField(req.body.name),
    location: textField(req.body.location),
    price: textField(req.body.price),
    description: textField(req.body.description),
  };
  const price = Number(values.price);
  const errors = [];

  if (
    req.file &&
    !imageUpload.hasValidImageSignature(req.file.path, req.file.mimetype)
  ) {
    fs.unlinkSync(req.file.path);
    return res.status(422).render("host/add-home", {
      values,
      errors: ["The uploaded file is not a valid JPG, PNG, or WebP image."],
    });
  }

  if (!values.name || values.name.length > 80) {
    errors.push("Name is required and must be 80 characters or fewer.");
  }
  if (!values.location || values.location.length > 120) {
    errors.push("Location is required and must be 120 characters or fewer.");
  }
  if (!Number.isInteger(price) || price < 1 || price > 1000000) {
    errors.push("Price must be a whole number between 1 and 1,000,000.");
  }
  if (!values.description || values.description.length > 1000) {
    errors.push("Description is required and must be 1,000 characters or fewer.");
  }

  if (!req.file) {
    errors.push("Choose a stay photo to upload.");
  }

  if (errors.length > 0) {
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(422).render("host/add-home", { values, errors });
  }

  const homes = Home.getAll();
  try {
    Home.add({
      id: createId(values.name, homes),
      name: values.name,
      location: values.location,
      price,
      description: values.description,
      image: imageUpload.getPublicPath(req.file.filename),
    });
  } catch (error) {
    fs.unlinkSync(req.file.path);
    throw error;
  }

  res.redirect(303, "/host/host-home-list");
};

exports.showHostHomes = (req, res) => {
  res.render("host/host-home-list", { homes: Home.getAll() });
};
