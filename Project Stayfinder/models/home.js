const fs = require("node:fs");
const path = require("node:path");

const homesFile = path.join(__dirname, "..", "data", "homes.json");

exports.getAll = () => JSON.parse(fs.readFileSync(homesFile, "utf8"));

exports.findById = (id) => exports.getAll().find((home) => home.id === id);

exports.add = (home) => {
  const homes = exports.getAll();
  homes.push(home);
  fs.writeFileSync(homesFile, `${JSON.stringify(homes, null, 2)}\n`, "utf8");
};
