import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    owner: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['todo', 'in-progress', 'done'],
        default: 'todo'
    },
    description: {
        type: String,
        required: false
    },
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    workspaceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: false
    },
    taskVisibility: {
        type: String,
        required: true,
        trim: true,
        enum: ['public', 'private', 'workspace'],
        default: 'private'
    },
    image: {
        type: String,
        default: ''
    },
    attachments: [
        {
            url: { type: String },
            publicId: { type: String },
            originalName: { type: String },
            uploadedAt: { type: Date, default: Date.now }
        }
    ]
}, { timestamps: true });

const Task = mongoose.model('Task', taskSchema, 'Tasks');

export default Task;