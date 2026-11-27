const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const bookingsFile = path.join(__dirname, "..", "data", "bookings.json");

exports.add = (booking) => {
  const bookings = JSON.parse(fs.readFileSync(bookingsFile, "utf8"));
  const savedBooking = {
    id: crypto.randomUUID(),
    ...booking,
    status: "Pending",
    createdAt: new Date().toISOString(),
  };

  bookings.push(savedBooking);
  fs.writeFileSync(bookingsFile, `${JSON.stringify(bookings, null, 2)}\n`, "utf8");

  return savedBooking;
};

exports.findByIdAndEmail = (id, email) => {
  const bookings = JSON.parse(fs.readFileSync(bookingsFile, "utf8"));
  const booking = bookings.find(
    (item) => item.id === id && item.guestEmail.toLowerCase() === email.toLowerCase(),
  );

  return booking ? { ...booking, status: booking.status || "Pending" } : null;
};
