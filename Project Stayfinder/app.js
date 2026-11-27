const express = require("express");
const path = require("node:path");
const hostRouter = require("./routes/hostRouter");
const storeRouter = require("./routes/storeRouter");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));

app.use("/", storeRouter);
app.use("/host", hostRouter);

app.use((req, res) => {
  res.status(404).render("404");
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
