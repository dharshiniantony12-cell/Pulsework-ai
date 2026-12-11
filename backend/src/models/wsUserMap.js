import mongoose from "mongoose";

const wsUserMapSchema = new mongoose.Schema({
    workspaceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Workspace",
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true
});

wsUserMapSchema.index({ workspaceId: 1, userId: 1 }, { unique: true });

const WsUserMap = mongoose.model("WsUserMap", wsUserMapSchema, "wsUserMaps");

export default WsUserMap;