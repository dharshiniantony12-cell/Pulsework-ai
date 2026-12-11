
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import "./Tasks.css";

const API = "http://localhost:3000/api/tasks";

const Tasks = () => {
  const [tasks, setTasks] = useState([]);

  const [title, setTitle] = useState("");
  const [owner, setOwner] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");

  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";

  const getOwner = (task) =>
    String(task.owner || task.Owner || "");

  const getDescription = (task) =>
    String(task.description || task.Description || "");

  const getTaskStatus = (task) =>
    task.Status || task.status || "todo";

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
      const response = await axios.get(API);

      if (Array.isArray(response.data)) {
        setTasks(response.data);
      } else {
        setTasks(response.data.tasks || []);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      alert("Unable to load tasks. Check backend connection.");
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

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

  // Create task
  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!title.trim() || !owner.trim()) {
      alert("Please enter task title and owner");
      return;
    }

    try {
      setLoading(true);

      const newTask = {
        title: title.trim(),
        owner: owner.trim(),
        description: description.trim(),
        status
      };

      const response = await axios.post(API, newTask);

      if (response.data.task) {
        setTasks((prev) => [response.data.task, ...prev]);
      } else {
        await fetchTasks();
      }

      alert("Task created successfully!");

      setTitle("");
      setOwner("");
      setDescription("");
      setStatus("todo");

    } catch (error) {
      console.error("Create error:", error);
      alert(error.response?.data?.message || "Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  // Edit task
  const handleEdit = async (task) => {
    const updatedTitle = prompt("Enter new task title:", task.title);

    if (updatedTitle === null || !updatedTitle.trim()) return;

    const updatedOwner = prompt("Enter owner name:", getOwner(task));

    if (updatedOwner === null || !updatedOwner.trim()) return;

    try {
      await axios.put(`${API}/${task._id}`, {
        title: updatedTitle.trim(),
        owner: updatedOwner.trim()
      });

      alert("Task updated successfully!");
      await fetchTasks();

    } catch (error) {
      console.error("Update error:", error);
      alert("Failed to update task");
    }
  };

  // Delete task
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`);

      setTasks((prev) =>
        prev.filter((task) => task._id !== id)
      );

      alert("Task deleted successfully!");

    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete task");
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

          <button
            type="submit"
            className="create-btn"
            disabled={loading}
          >
            {loading ? "Creating..." : "+ Create Task"}
          </button>

        </form>
      </div>

      {/* All Tasks */}
      <div className="task-list-section">

        <div className="task-list-header">
          <h2>All Tasks</h2>

          <div className="task-controls">

            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Tasks</option>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Completed</option>
            </select>

          </div>
        </div>

        {/* Task Table */}
        {filteredTasks.length === 0 ? (
          <p className="no-tasks">No tasks found.</p>
        ) : (

          <div className="tasks-table-wrapper">
            <table className="tasks-table">

              <thead>
                <tr>
                  <th>Task Title</th>
                  <th>Owner</th>
                  <th>Description</th>
                  <th>Status</th>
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

                      <td>{getOwner(task) || "Not Assigned"}</td>

                      <td>
                        {getDescription(task) || "No description"}
                      </td>

                      <td>
                        <span className={`status-badge status-${taskStatus}`}>
                          {getStatusLabel(getTaskStatus(task))}
                        </span>
                      </td>

                      <td>
                        <div className="task-actions">

                          <button
                            type="button"
                            className="edit-btn"
                            onClick={() => handleEdit(task)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() => handleDelete(task._id)}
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
