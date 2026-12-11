
import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const Sidebar = () => {
  return (
    <div className="sidebar">
      <h2 className="sidebar-title">
        PulseWorks AI
      </h2>

      <nav className="sidebar-menu">
        <NavLink to="/tasks" className="sidebar-link">
          Tasks
        </NavLink>

        <NavLink to="/analytics" className="sidebar-link">
          Analytics
        </NavLink>

        <NavLink to="/users" className="sidebar-link">
          Users
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;
