const mongoose = require("mongoose");
const Home = require("../models/home");
const {
  uploadDir,
  isUploadedFilename,
  deleteUploadedPhoto,
  deleteUploadedRules,
} = require("../utils/uploadUtil");

exports.getAddHome = (req, res, next) => {
  res.render("host/addHome", {
    pageTitle: "Add Home to airbnb",
    currentPage: "addhome",
});
};

exports.getEditHome = async (req, res, next) => {
  try {
    const home = await findOwnedHome(req.params.homeId, req.session.userId);
    if (!home) {
      return res.status(404).send("Home not found");
    }

    res.render("host/edit-home", {
      home: home,
      pageTitle: "Edit Home",
      currentPage: "editHome",
    });
  } catch (error) {
    next(error);
  }
};

exports.getHostHomes = (req, res, next) => {
  Home.find({ hostId: req.session.userId }).exec().then((registeredHomes) => {
    res.render("host/host-home-list", {
      registeredHomes: registeredHomes,
      pageTitle: "Host Homes List",
      currentPage: "host-homes",
    });
  }).catch(next);
};

exports.postAddHome = async (req, res, next) => {
  const { photoFile, rulesFile } = getHomeUploads(req);
  if (!photoFile) {
    try {
      await cleanupNewUploads(photoFile, rulesFile);
    } catch (error) {
      return next(error);
    }
    return res.status(400).send("Choose an image file for the home.");
  }

  const { houseName, price, location, rating, description } = req.body;
  const photoUrl = `/host/uploads/${photoFile.filename}`;
  const home = new Home({
    houseName,
    price,
    location,
    rating,
    photoUrl,
    description,
    rulesFileName: rulesFile ? rulesFile.filename : null,
    hostId: req.session.userId,
  });

  try {
    await home.save();
    res.render("host/home-added", {
      pageTitle: "Home Added Successfully",
      currentPage: "homeAdded",
    });
  } catch (error) {
    try {
      await cleanupNewUploads(photoFile, rulesFile);
    } catch (cleanupError) {
      return next(cleanupError);
    }
    next(error);
  }
};

exports.postEditHome = async (req, res, next) => {
  const { houseName, price, location, rating, description } = req.body;
  const { homeId } = req.params;
  const { photoFile, rulesFile } = getHomeUploads(req);

  let existingHome;
  try {
    existingHome = await findOwnedHome(homeId, req.session.userId);
  } catch (error) {
    try {
      await cleanupNewUploads(photoFile, rulesFile);
    } catch (cleanupError) {
      return next(cleanupError);
    }
    return next(error);
  }

  if (!existingHome) {
    try {
      await cleanupNewUploads(photoFile, rulesFile);
      return res.status(404).send("Home not found");
    } catch (error) {
      return next(error);
    }
  }

  const oldPhotoUrl = existingHome.photoUrl;
  const photoUrl = photoFile ? `/host/uploads/${photoFile.filename}` : oldPhotoUrl;
  const rulesFileName = rulesFile ? rulesFile.filename : existingHome.rulesFileName;
  let updatedHome;
  try {
    updatedHome = await Home.findOneAndUpdate(
      { _id: homeId, hostId: req.session.userId },
      { houseName, price, location, rating, photoUrl, description, rulesFileName },
      { new: false, runValidators: true }
    ).exec();
  } catch (error) {
    try {
      await cleanupNewUploads(photoFile, rulesFile);
    } catch (cleanupError) {
      return next(cleanupError);
    }
    return next(error);
  }

  if (!updatedHome) {
    try {
      await cleanupNewUploads(photoFile, rulesFile);
      return res.status(404).send("Home not found");
    } catch (error) {
      return next(error);
    }
  }

  try {
    const cleanupTasks = [];
    if (photoFile) cleanupTasks.push(deleteUploadedPhoto(oldPhotoUrl));
    if (rulesFile) cleanupTasks.push(deleteUploadedRules(existingHome.rulesFileName));
    await Promise.all(cleanupTasks);
    res.redirect(`/host/edit-home/${homeId}`);
  } catch (error) {
    next(error);
  }
};

exports.postDeleteHome = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.homeId)) {
    return res.status(404).send("Home not found");
  }

  try {
    const deletedHome = await Home.findOneAndDelete({
      _id: req.params.homeId,
      hostId: req.session.userId,
    }).exec();
    if (!deletedHome) return res.status(404).send("Home not found");

    await Promise.all([
      deleteUploadedPhoto(deletedHome.photoUrl),
      deleteUploadedRules(deletedHome.rulesFileName),
    ]);
    res.redirect("/host/host-home-list");
  } catch (error) {
    next(error);
  }
};

exports.getUploadedPhoto = (req, res, next) => {
  const { filename } = req.params;
  if (!isUploadedFilename(filename)) return res.sendStatus(404);

  res.set("X-Content-Type-Options", "nosniff");
  res.sendFile(filename, { root: uploadDir }, (error) => {
    if (error) next(error);
  });
};

function findOwnedHome(homeId, hostId) {
  if (!mongoose.isValidObjectId(homeId)) return Promise.resolve(null);
  return Home.findOne({ _id: homeId, hostId }).exec();
}

function getHomeUploads(req) {
  const files = req.files || {};
  return {
    photoFile: files.photo ? files.photo[0] : null,
    rulesFile: files.rulesFile ? files.rulesFile[0] : null,
  };
}

async function cleanupNewUploads(photoFile, rulesFile) {
  const cleanupTasks = [];
  if (photoFile) cleanupTasks.push(deleteUploadedPhoto(`/host/uploads/${photoFile.filename}`));
  if (rulesFile) cleanupTasks.push(deleteUploadedRules(rulesFile.filename));
  await Promise.all(cleanupTasks);
}

