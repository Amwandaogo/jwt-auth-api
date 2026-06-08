const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const USERS_FILE = path.join(__dirname, "../data/users.json");

const getUsers = () => {
    if (!fs.existsSync(USERS_FILE)) {
        return [];
    }

    const fileContents = fs.readFileSync(USERS_FILE, "utf8");

    if (!fileContents.trim()) {
        return [];
    }

    return JSON.parse(fileContents);
};

const saveUsers = (users) => {
    fs.writeFileSync(
        USERS_FILE,
        JSON.stringify(users, null, 2)
    );
};

exports.register = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    const users = getUsers();

    const existingUser = users.find(
        user => user.username === username
    );

    if (existingUser) {
        return res.status(409).json({
            message: "User already exists"
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    users.push({
        username,
        password: hashedPassword
    });

    saveUsers(users);

    res.status(201).json({
        message: "User registered successfully"
    });
};

exports.login = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            message: "JWT_SECRET is not configured"
        });
    }

    const users = getUsers();

    const user = users.find(
        user => user.username === username
    );

    if (!user) {
        return res.status(401).json({
            message: "Invalid credentials"
        });
    }

    const validPassword = await bcrypt.compare(
        password,
        user.password
    );

    if (!validPassword) {
        return res.status(401).json({
            message: "Invalid credentials"
        });
    }

    const token = jwt.sign(
        { username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );

    res.json({ token });
};

exports.profile = (req, res) => {
    res.json({
        message: "Protected Route",
        user: req.user
    });
};

// Ensure CommonJS exports object is explicitly set
module.exports = {
    register: exports.register,
    login: exports.login,
    profile: exports.profile
};
