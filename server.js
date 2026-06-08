require("dotenv").config();

const express = require("express");
const authRoutes = require("./src/routes/authRoutes");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to the Auth API");
});
app.use("/api", authRoutes);


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
});