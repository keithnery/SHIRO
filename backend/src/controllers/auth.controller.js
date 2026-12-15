const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../db");

const MIN_PASSWORD = 6;
const MAX_PASSWORD = 20;

async function register(req,res) {
    const { username, password, email } = req.body || {};

    if (typeof username !== "string" || typeof password !== "string") {
        return res.status(400).json({ error: "username and password are required" });
    }

    const cleanUsername = username.trim();
    if (!/^[a-zA-Z0-9._-]{3,30}$/.test(cleanUsername)) {
        return res.status(400).json({
            error: "username must have 3-30 characters: letters, numbers, dots, dashes or underscores",
        });
    }

    if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
        return res.status(400).json({
            error: `password must have ${MIN_PASSWORD}-${MAX_PASSWORD} characters`,
        });
    }

    let cleanEmail = null;
    if (email) {
        if (typeof email !== "string") {
            return res.status(400).json({ error: "email must be a text" });
        }
        
        cleanEmail = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({ error: "email is invalid" });
        }
    }

    const usernameTaken = db
      .prepare("SELECT id FROM users WHERE username = ?")
      .get(cleanUsername);

    if (usernameTaken) {
        return res.status(409).json({ error: "username is already in use" });
    }

    if (cleanEmail) {
        const emailTaken = db
          .prepare("SELECT id FROM users WHERE email = ?")
          .get(cleanEmail);

        if (emailTaken) {
            return res.status(409).json({ error: "email is already in use" });
        }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let result;
    try {
        result = db
            .prepare("INSERT INTO users (username, password_hash, email) VALUES (?, ?, ?)")
            .run(cleanUsername, passwordHash, cleanEmail);
    } catch (err) {
        if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
            return res.status(409).json({ error: "username or email is already in use" });
}

console.error(err);
return res.status(500).json({ error: "internal server error" });
}

        res.status(201).json({
            id: result.lastInsertRowid,
            username: cleanUsername,
            email: cleanEmail,
        });
}

async function login(req,res) {
    const { username, password } = req.body || {};

    if (typeof username !== "string" || typeof password !== "string") {
        return res.status(400).json({ error: "username and password are required" });
    }

    const user = db
        .prepare("SELECT * FROM users WHERE username = ?")
        .get(username.trim());

    const passwordOk = user 
        ? await bcrypt.compare(password, user.password_hash)
        : false;

    if (!passwordOk) {
        return res.status(401).json({ error: "invalid username or password" });
    }

    const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
        expiresIn: "365d",
    });

    res.json({
        token,
        user: { id: user.id, username: user.username, email: user.email },
    });
}

module.exports = { register, login };