const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const multer = require("multer");
const rootDir = require("./pathUtil");

const uploadDir = path.join(rootDir, "uploads");
const rulesDir = path.join(uploadDir, "rules");
const extensionByMimeType = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};
const allowedExtensionsByMimeType = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
};

const storage = multer.diskStorage({
  destination(req, file, callback) {
    const destinationDir = file.fieldname === "rulesFile" ? rulesDir : uploadDir;
    fs.mkdir(destinationDir, { recursive: true }, (error) => callback(error, destinationDir));
  },
  filename(req, file, callback) {
    const extension = file.fieldname === "rulesFile" ? ".pdf" : extensionByMimeType[file.mimetype];
    callback(null, `${randomUUID()}${extension}`);
  },
});

const uploadHomeFilesMiddleware = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 2 },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();

    if (file.fieldname === "rulesFile") {
      if (file.mimetype !== "application/pdf" || extension !== ".pdf") {
        const error = new Error("Upload the house rules as a PDF file.");
        error.status = 400;
        return callback(error);
      }

      return callback(null, true);
    }

    if (file.fieldname !== "photo") {
      const error = new Error("Unexpected upload field.");
      error.status = 400;
      return callback(error);
    }

    const allowedExtensions = allowedExtensionsByMimeType[file.mimetype];

    if (!allowedExtensions || !allowedExtensions.includes(extension)) {
      const error = new Error("Upload a JPG, PNG, WEBP, or GIF image.");
      error.status = 400;
      return callback(error);
    }

    callback(null, true);
  },
}).fields([
  { name: "photo", maxCount: 1 },
  { name: "rulesFile", maxCount: 1 },
]);

function uploadHomeFiles(req, res, next) {
  uploadHomeFilesMiddleware(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError || error.status === 400) {
      return res.status(400).send(error.message);
    }
    next(error);
  });
}

function isUploadedFilename(filename) {
  return /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.(?:jpg|png|webp|gif)$/i.test(filename);
}

function isRulesFilename(filename) {
  return /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.pdf$/i.test(filename);
}

async function deleteUploadedPhoto(photoUrl) {
  const prefix = "/host/uploads/";
  if (typeof photoUrl !== "string" || !photoUrl.startsWith(prefix)) return;

  const filename = photoUrl.slice(prefix.length);
  if (!isUploadedFilename(filename)) return;

  try {
    await fs.promises.unlink(path.join(uploadDir, filename));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

async function deleteUploadedRules(filename) {
  if (!isRulesFilename(filename)) return;

  try {
    await fs.promises.unlink(path.join(rulesDir, filename));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

module.exports = {
  uploadDir,
  rulesDir,
  uploadHomeFiles,
  isUploadedFilename,
  isRulesFilename,
  deleteUploadedPhoto,
  deleteUploadedRules,
};
