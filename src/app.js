const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");

const postRoute = require("./modules/posts/post.routes");
const notFound = require("./middleware/notFound");

const app = express();

app.use(express.json());
app.use(helmet());
app.use(morgan("common"));
app.use("/api/posts", postRoute);

app.get("/", (req, res) => {
  res.send("Hello, World");
});

app.use(notFound);

module.exports = app;
