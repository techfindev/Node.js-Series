// Core Modules
const fs = require("fs");
const path = require("path");
const rootDir = require("../utils/pathUtil");

const favouriteDataPath = path.join(rootDir, "data", "favourite.json");

module.exports = class Favorite {
    static getFavourites(callback) {
        fs.readFile(favouriteDataPath, "utf8", (error, data) => {
            if (error) {
                if (error.code === "ENOENT") {
                    return callback(null, []);
                }
                return callback(error);
            }

            if (!data.trim()) {
                return callback(null, []);
            }

            let favourites;
            try {
                favourites = JSON.parse(data);
            } catch (parseError) {
                return callback(parseError);
            }

            if (!Array.isArray(favourites)) {
                return callback(new Error("Favourite data must be a JSON array"));
            }
            callback(null, favourites);
        });
    }

    static postAddFavourite(homeId, callback) {
        Favorite.getFavourites((error, favourites) => {
            if (error) {
                return callback(error);
            }
            if (favourites.includes(homeId)) {
                return callback(null);
            }
            favourites.push(homeId);
            fs.writeFile(favouriteDataPath, JSON.stringify(favourites), callback);
        });
    }

    static postRemoveFavourite(homeId, callback) {
        Favorite.getFavourites((error, favourites) => {
            if (error) {
                return callback(error);
            }
            const updatedFavourites = favourites.filter((id) => id !== homeId);
            fs.writeFile(favouriteDataPath, JSON.stringify(updatedFavourites), callback);
        });
    }

};