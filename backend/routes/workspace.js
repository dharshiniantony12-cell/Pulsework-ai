import { Router } from "express";
import Workspace from "../models/Workspace.js";

const router = Router();

router.post("/", async (req, res) => {
    const { name, description } = req.body;

    if (!name) {
        return res.status(400).json({ message: "Workspace name is required" });
    }

    try {
        const workspace = await Workspace.create({
            name,
            description,
            ownerId: req.user.userId,
            members: [req.user.userId],
        });

        res.status(201).json({ message: "Workspace created successfully", workspace });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

export default router;