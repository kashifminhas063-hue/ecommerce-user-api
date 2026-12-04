const express = require("express");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("E-Commerce User API is running!");
});

app.use("/users", userRoutes);

module.exports = app;
