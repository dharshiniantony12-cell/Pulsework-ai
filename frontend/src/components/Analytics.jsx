
import { useEffect, useState } from "react";
import axios from "axios";
import "./Analytics.css";

const API = "http://localhost:3000/api/tasks";

const Analytics = () => {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await axios.get(API);

        setTasks(
          Array.isArray(response.data)
            ? response.data
            : response.data.tasks || []
        );
      } catch (error) {
        console.error("Analytics fetch error:", error);
      }
    };

    fetchTasks();
  }, []);

  const getStatus = (task) =>
    (task.Status || task.status || "").toLowerCase().trim();

  const total = tasks.length;

  const todo = tasks.filter(
    task => ["todo", "to do"].includes(getStatus(task))
  ).length;

  const progress = tasks.filter(
    task => ["in-progress", "in progress"].includes(getStatus(task))
  ).length;

  const completed = tasks.filter(
    task => ["done", "completed"].includes(getStatus(task))
  ).length;

  return (
    <div className="analytics-page">

      <div className="analytics-header">
        <h1>Analytics</h1>
        <p>Track your team's task performance</p>
      </div>

      <div className="analytics-grid">

        <div className="analytics-card">
          <h3>Total Tasks</h3>
          <h2>{total}</h2>
        </div>

        <div className="analytics-card">
          <h3>To Do</h3>
          <h2>{todo}</h2>
        </div>

        <div className="analytics-card">
          <h3>In Progress</h3>
          <h2>{progress}</h2>
        </div>

        <div className="analytics-card">
          <h3>Completed</h3>
          <h2>{completed}</h2>
        </div>

      </div>

    </div>
  );
};

export default Analytics;
