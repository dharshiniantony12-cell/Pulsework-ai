
import { Router } from "express";
import bcrypt from "bcrypt";
import User from "../models/User.js";

const router = Router();

// GET - All users from MongoDB
router.get("/", async (req, res) => {

    const users = await User.find().select("-passwordHash");

    res.json(users);
});

// GET - User by ID
router.get("/:id", async (req, res) => {

    const user = await User.findById(req.params.id)
        .select("-passwordHash");

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.json(user);
});

// POST - Create user in MongoDB
router.post("/", async (req, res) => {

    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Name, email and password are required"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters"
        });
    }

    const existingUser = await User.findOne({
        email: email.toLowerCase()
    });

    if (existingUser) {
        return res.status(409).json({
            message: "Email already exists"
        });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: role || "member"
    });

    res.status(201).json({
        message: "User Created Successfully",
        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});

// PUT - Update user
router.put("/:id", async (req, res) => {

    const { name, email, role } = req.body;

    const user = await User.findByIdAndUpdate(
        req.params.id,
        {
            name,
            email: email?.toLowerCase(),
            role
        },
        {
            new: true,
            runValidators: true
        }
    ).select("-passwordHash");

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.json({
        message: "User Updated Successfully",
        user
    });
});

// DELETE - Delete user
router.delete("/:id", async (req, res) => {

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.json({
        message: "User Deleted Successfully"
    });
});

export default router;
