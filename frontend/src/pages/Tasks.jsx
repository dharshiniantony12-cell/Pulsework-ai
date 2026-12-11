
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import "../components/Tasks.css";

const Tasks = () => {
    const [tasks, setTasks] = useState([]);

    const [title, setTitle] = useState("");
    const [owner, setOwner] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState("todo");

    const [aiPrompt, setAiPrompt] = useState("");
    const [aiAnswer, setAiAnswer] = useState("");
    const [aiAnswerTitle, setAiAnswerTitle] = useState("Gemini Result");
    const [aiLoading, setAiLoading] = useState(false);
    const [showAiPrompt, setShowAiPrompt] = useState(false);

    // Image states
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(false);

    const [searchParams, setSearchParams] = useSearchParams();
    const search = searchParams.get("search") || "";

    // Get owner
    const getOwner = (task) =>
        String(task.owner || task.Owner || "");

    // Get description
    const getDescription = (task) =>
        String(task.description || task.Description || "");

    // Get status
    const getTaskStatus = (task) =>
        task.Status || task.status || "todo";

    // Normalize status
    const normalizeStatus = (value) => {
        const normalized = String(value || "").toLowerCase().trim();

        if (["todo", "to do"].includes(normalized)) {
            return "todo";
        }

        if (["in-progress", "in progress", "doing"].includes(normalized)) {
            return "in-progress";
        }

        if (["done", "completed"].includes(normalized)) {
            return "done";
        }

        return normalized;
    };

    // Status label
    const getStatusLabel = (value) => {
        const normalized = normalizeStatus(value);

        if (normalized === "todo") return "To Do";
        if (normalized === "in-progress") return "In Progress";
        if (normalized === "done") return "Completed";

        return value;
    };

    // Fetch tasks from MongoDB
    const fetchTasks = async () => {
        try {
            const response = await api.get("/tasks");

            if (Array.isArray(response.data)) {
                setTasks(response.data);
            } else {
                setTasks(response.data.tasks || []);
            }

        } catch (error) {
            console.error("Fetch error:", error);

            const message = error.response?.data?.message ||
                (error.code === "ERR_NETWORK"
                    ? "Cannot connect to the backend at http://localhost:3000. Start the backend server and try again."
                    : error.message || "Unable to load tasks");

            alert(message);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    // Handle image selection
    const handleImageChange = (e) => {
        const selectedFile = e.target.files[0];

        if (!selectedFile) return;

        if (!selectedFile.type.startsWith("image/")) {
            alert("Please select a valid image");
            e.target.value = "";
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            alert("Image size must be less than 5 MB");
            e.target.value = "";
            return;
        }

        setImage(selectedFile);
        setImagePreview(URL.createObjectURL(selectedFile));
    };

    // Remove selected image
    const handleRemoveImage = () => {
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }

        setImage(null);
        setImagePreview("");

        const fileInput = document.getElementById("task-image");

        if (fileInput) {
            fileInput.value = "";
        }
    };

    // Ask Gemini
    const handleAskGemini = async (
        requestedPrompt = aiPrompt,
        answerTitle = "Gemini Result"
    ) => {
        if (
            !title.trim() &&
            !owner.trim() &&
            !description.trim() &&
            !requestedPrompt.trim()
        ) {
            alert("Enter a task detail or custom Gemini prompt first.");
            return;
        }

        try {
            setAiLoading(true);
            setAiAnswer("");
            setAiAnswerTitle(answerTitle);

            const response = await api.post("/ai/ask", {
                title,
                owner,
                status,
                description,
                imageUrl: imagePreview,
                customPrompt: requestedPrompt
            });

            if (!response.data.success || !response.data.answer) {
                throw new Error(
                    response.data.message || "Gemini returned an empty response."
                );
            }

            setAiAnswer(response.data.answer);

            console.log("Gemini response received successfully");

        } catch (error) {
            console.error("Gemini API Error:", error.response?.data || error);

            const message =
                error.response?.data?.error ||
                error.response?.data?.message ||
                (error.code === "ERR_NETWORK"
                    ? "Cannot reach the backend. Make sure it is running at http://localhost:3000."
                    : error.message || "Failed to get a Gemini response");

            alert("Gemini Error: " + message);

        } finally {
            setAiLoading(false);
        }
    };

    // Summarize task
    const handleSummarizeTask = () => {
        if (!title.trim() && !description.trim()) {
            alert("Enter a task title or description before requesting a summary.");
            return;
        }

        setShowAiPrompt(true);

        handleAskGemini(
            "Summarize this task in 2-3 concise sentences. State its goal, owner, and current status using only the provided details. Do not invent missing information.",
            "Task Summary"
        );
    };

    // Search
    const handleSearch = (value) => {
        const params = new URLSearchParams(searchParams);

        if (value.trim()) {
            params.set("search", value);
        } else {
            params.delete("search");
        }

        setSearchParams(params, { replace: true });
    };

    // Create task with image
    const handleCreateTask = async (e) => {
        e.preventDefault();

        if (!title.trim() || !owner.trim()) {
            alert("Please enter task title and owner");
            return;
        }

        try {
            setLoading(true);

            const formData = new FormData();

            formData.append("title", title.trim());
            formData.append("owner", owner.trim());
            formData.append("description", description.trim());
            formData.append("status", status);

            if (image) {
                formData.append("image", image);
            }

            const response = await api.post("/tasks", formData);

            if (response.data.task) {
                setTasks((prev) => [
                    response.data.task,
                    ...prev
                ]);
            } else {
                await fetchTasks();
            }

            alert("Task created successfully!");

            setTitle("");
            setOwner("");
            setDescription("");
            setStatus("todo");

            handleRemoveImage();

        } catch (error) {
            console.error("Create error:", error);

            const responseMessage = error.response?.data?.message;
            const responseError = error.response?.data?.error;

            const message = responseError
                ? `${responseMessage || "Failed to create task"}: ${responseError}`
                : responseMessage ||
                    (error.code === "ERR_NETWORK"
                        ? "Cannot connect to the backend at http://localhost:3000. Start the backend server and try again."
                        : error.message || "Failed to create task");

            alert(message);

        } finally {
            setLoading(false);
        }
    };

    // Edit task
    const handleEdit = async (task) => {
        const updatedTitle = prompt(
            "Enter new task title:",
            task.title
        );

        if (updatedTitle === null || !updatedTitle.trim()) {
            return;
        }

        const updatedOwner = prompt(
            "Enter owner name:",
            getOwner(task)
        );

        if (updatedOwner === null || !updatedOwner.trim()) {
            return;
        }

        try {
            await api.put(`/tasks/${task._id}`, {
                title: updatedTitle.trim(),
                owner: updatedOwner.trim()
            });

            alert("Task updated successfully!");

            await fetchTasks();

        } catch (error) {
            console.error("Update error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to update task"
            );
        }
    };

    // Delete task
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {
            await api.delete(`/tasks/${id}`);

            setTasks((prev) =>
                prev.filter((task) => task._id !== id)
            );

            alert("Task deleted successfully!");

        } catch (error) {
            console.error("Delete error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to delete task"
            );
        }
    };

    // Search and filter
    const filteredTasks = tasks.filter((task) => {
        const searchText = search.toLowerCase().trim();

        const matchesSearch =
            String(task.title || "").toLowerCase().includes(searchText) ||
            getOwner(task).toLowerCase().includes(searchText) ||
            getDescription(task).toLowerCase().includes(searchText);

        const matchesStatus =
            filter === "all" ||
            normalizeStatus(getTaskStatus(task)) === filter;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="tasks-page">

            {/* Header */}
            <div className="tasks-header">
                <div>
                    <h1>Task Management</h1>
                    <p>Manage and track your team's tasks</p>
                </div>
            </div>

            {/* Create Task */}
            <div className="create-task-section">

                <h2>Create New Task</h2>

                <form onSubmit={handleCreateTask}>

                    <div className="form-group">
                        <label>Task Title</label>

                        <input
                            type="text"
                            placeholder="Enter task title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Owner</label>

                        <input
                            type="text"
                            placeholder="Enter owner name"
                            value={owner}
                            onChange={(e) => setOwner(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Status</label>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Completed</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Description</label>

                        <textarea
                            placeholder="Enter task description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    {/* Gemini AI */}
                    <div className="form-group ai-prompt-section">

                        <div className="ai-action-buttons">

                            <button
                                type="button"
                                className="ai-toggle-btn"
                                onClick={() => setShowAiPrompt((current) => !current)}
                            >
                                {showAiPrompt ? "Close Gemini Prompt" : "Ask Gemini"}
                            </button>

                            <button
                                type="button"
                                className="ai-summary-btn"
                                onClick={handleSummarizeTask}
                                disabled={aiLoading}
                            >
                                {aiLoading ? "Generating..." : "Summarize Task"}
                            </button>

                        </div>

                        {showAiPrompt && (
                            <div className="ai-prompt-box">

                                <label>Custom Gemini Prompt</label>

                                <textarea
                                    placeholder="Describe what Gemini should create or improve..."
                                    value={aiPrompt}
                                    onChange={(e) => setAiPrompt(e.target.value)}
                                />

                                <button
                                    type="button"
                                    className="ai-send-btn"
                                    onClick={() => handleAskGemini()}
                                    disabled={aiLoading}
                                >
                                    {aiLoading ? "Gemini is thinking..." : "Generate"}
                                </button>

                                {aiAnswer && (
                                    <div className="ai-answer">
                                        <strong>{aiAnswerTitle}</strong>
                                        <p>{aiAnswer}</p>
                                    </div>
                                )}

                            </div>
                        )}

                    </div>

                    {/* Image Upload */}
                    <div className="form-group">

                        <label>Upload Task Image</label>

                        <input
                            id="task-image"
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                        />

                        {/* Image Preview */}
                        {imagePreview && (
                            <div className="image-preview">

                                <p>Image Preview</p>

                                <img
                                    src={imagePreview}
                                    alt="Selected task"
                                    style={{
                                        width: "150px",
                                        height: "120px",
                                        objectFit: "cover",
                                        borderRadius: "8px",
                                        marginTop: "10px"
                                    }}
                                />

                                <br />

                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                >
                                    Remove Image
                                </button>

                            </div>
                        )}

                    </div>

                    <button
                        type="submit"
                        className="create-btn"
                        disabled={loading}
                    >
                        {loading
                            ? "Uploading..."
                            : "+ Create Task"}
                    </button>

                </form>
            </div>

            {/* Task List */}
            <div className="task-list-section">

                <div className="task-list-header">

                    <h2>All Tasks</h2>

                    <div className="task-controls">

                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={search}
                            onChange={(e) =>
                                handleSearch(e.target.value)
                            }
                        />

                        <select
                            value={filter}
                            onChange={(e) =>
                                setFilter(e.target.value)
                            }
                        >
                            <option value="all">All Tasks</option>
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Completed</option>
                        </select>

                    </div>
                </div>

                {filteredTasks.length === 0 ? (

                    <p className="no-tasks">
                        No tasks found.
                    </p>

                ) : (

                    <div className="tasks-table-wrapper">

                        <table className="tasks-table">

                            <thead>
                                <tr>
                                    <th>Task Title</th>
                                    <th>Owner</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                    <th>Image</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredTasks.map((task) => {

                                    const taskStatus = normalizeStatus(
                                        getTaskStatus(task)
                                    );

                                    return (
                                        <tr key={task._id}>

                                            <td className="task-title-cell">
                                                {task.title}
                                            </td>

                                            <td>
                                                {getOwner(task) || "Not Assigned"}
                                            </td>

                                            <td>
                                                {getDescription(task) || "No description"}
                                            </td>

                                            <td>
                                                <span
                                                    className={`status-badge status-${taskStatus}`}
                                                >
                                                    {getStatusLabel(
                                                        getTaskStatus(task)
                                                    )}
                                                </span>
                                            </td>

                                            {/* Display uploaded image */}
                                            <td>
                                                {task.image ? (

                                                    <img
                                                        src={task.image}
                                                        alt={task.title}
                                                        loading="lazy"
                                                        style={{
                                                            width: "90px",
                                                            height: "70px",
                                                            objectFit: "cover",
                                                            borderRadius: "8px"
                                                        }}
                                                    />

                                                ) : (
                                                    "No image"
                                                )}
                                            </td>

                                            <td>

                                                <div className="task-actions">

                                                    <button
                                                        type="button"
                                                        className="edit-btn"
                                                        onClick={() =>
                                                            handleEdit(task)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete-btn"
                                                        onClick={() =>
                                                            handleDelete(task._id)
                                                        }
                                                    >
                                                        Delete
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>
                                    );
                                })}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    );
};

export default Tasks;
