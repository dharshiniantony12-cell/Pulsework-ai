
import { Router } from "express";
import multer from "multer";
import Task from "../models/Task.js";
import cloudinary from "../config/cloudinary.js";

const router = Router();

// Multer configuration
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"));
        }
    }
});

// Upload image to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "pulseworks-tasks",
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result.secure_url);
                }
            }
        );

        stream.end(fileBuffer);
    });
};

// GET - Get all tasks of logged-in user
router.get("/", async (req, res) => {
    try {
        const tasks = await Task.find({
            userId: req.user.userId
        }).sort({ createdAt: -1 });

        res.status(200).json(tasks);

    } catch (err) {
        res.status(500).json({
            message: "Failed to get tasks",
            error: err.message
        });
    }
});

// GET - Get task by ID
router.get("/:id", async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json(task);

    } catch (err) {
        res.status(400).json({
            message: "Invalid Task ID",
            error: err.message
        });
    }
});

// POST - Create new task with optional image
router.post("/", upload.single("image"), async (req, res) => {
    try {
        const { title, description, status, owner } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        if (!owner || !owner.trim()) {
            return res.status(400).json({
                message: "Owner is required"
            });
        }

        let imageUrl = "";

        if (req.file) {
            imageUrl = await uploadToCloudinary(req.file.buffer);
        }

        const newTask = await Task.create({
            title: title.trim(),
            description: description || "",
            status: status || "todo",
            owner: owner.trim(),
            userId: req.user.userId,
            image: imageUrl
        });

        res.status(201).json({
            message: "Task Created Successfully",
            task: newTask
        });

    } catch (err) {
        console.error("Create task error:", err.message);
        res.status(400).json({
            message: "Failed to create task",
            error: err.message
        });
    }
});

// PUT - Update task with optional image
router.put("/:id", upload.single("image"), async (req, res) => {
    try {
        const { title, description, status, owner } = req.body;

        const updateData = {};

        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (status !== undefined) updateData.status = status;
        if (owner !== undefined) updateData.owner = owner;

        if (req.file) {
            updateData.image = await uploadToCloudinary(req.file.buffer);
        }

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task Updated Successfully",
            task: updatedTask
        });

    } catch (err) {
        res.status(400).json({
            message: "Failed to update task",
            error: err.message
        });
    }
});

// DELETE - Delete task
router.delete("/:id", async (req, res) => {
    try {
        const deletedTask = await Task.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!deletedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task Deleted Successfully",
            task: deletedTask
        });

    } catch (err) {
        res.status(400).json({
            message: "Delete Failed",
            error: err.message
        });
    }
});

export default router;
