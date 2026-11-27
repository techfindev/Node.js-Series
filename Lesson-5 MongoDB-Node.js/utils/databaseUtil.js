const { MongoClient } = require("mongodb");

let _db;
let _client;

const mongoConnect = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is required");
  }

  _client = new MongoClient(uri);
  await _client.connect();
  _db = _client.db(process.env.MONGODB_DB || "airbnb");
  return _db;
};

const getDB = () => {
  if (!_db) {
    throw new Error("MongoDB has not connected yet");
  }
  return _db;
};

exports.mongoConnect = mongoConnect;
exports.getDB = getDB;
