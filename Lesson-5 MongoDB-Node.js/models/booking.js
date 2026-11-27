const fs = require("fs");
const path = require("path");
const rootDir = require("../utils/pathUtil");

const bookingDataPath = path.join(rootDir, "data", "booking.json");

module.exports = class Booking {
  static getAll(callback) {
    fs.readFile(bookingDataPath, "utf8", (error, data) => {
      if (error) {
        if (error.code === "ENOENT") {
          return callback(null, []);
        }
        return callback(error);
      }

      if (!data.trim()) {
        return callback(null, []);
      }

      let bookings;

      try {
        bookings = JSON.parse(data);
      } catch (parseError) {
        return callback(parseError);
      }

      if (!Array.isArray(bookings)) {
        return callback(new Error("Booking data must be a JSON array"));
      }

      callback(null, bookings);
    });
  }

  static add(booking, callback) {
    Booking.getAll((error, bookings) => {
      if (error) {
        return callback(error);
      }

      bookings.push({
        ...booking,
        id: Date.now().toString(),
        bookedAt: new Date().toISOString(),
      });

      fs.writeFile(bookingDataPath, JSON.stringify(bookings, null, 2), callback);
    });
  }
};