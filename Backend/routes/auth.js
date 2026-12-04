import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

const signToken = (userId) =>
    jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: "7d" });

const sanitizeUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
});

router.post("/signup", async (req, res) => {
    const { name = "", email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    try {
        const existing = await User.findOne({ email: email.toLowerCase().trim() });
        if (existing) {
            return res.status(409).json({ error: "Email already in use" });
        }

        const user = await User.create({ name, email, password });
        const token = signToken(user._id);
        res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (err) {
        console.error("Error in /signup:", err);
        res.status(500).json({ error: "Failed to create account" });
    }
});

router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        const token = signToken(user._id);
        res.json({ token, user: sanitizeUser(user) });
    } catch (err) {
        console.error("Error in /login:", err);
        res.status(500).json({ error: "Failed to log in" });
    }
});

router.get("/me", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("-password");
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json({ user: sanitizeUser(user) });
    } catch (err) {
        console.error("Error in /me:", err);
        res.status(500).json({ error: "Failed to fetch user" });
    }
});

export default router;
