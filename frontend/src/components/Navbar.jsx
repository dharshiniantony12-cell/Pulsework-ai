
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");

  // Sync search value with URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearch(params.get("search") || "");
  }, [location.search]);

  // Search tasks
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);

    navigate(`/tasks?search=${encodeURIComponent(value)}`, {
      replace: true,
    });
  };

  return (
    <div className="navbar">

      <input
        type="text"
        placeholder="Search tasks..."
        className="navbar-search"
        value={search}
        onChange={handleSearch}
      />

      <div className="navbar-right">

        <button
          className="notification-btn"
          type="button"
          title="Notifications"
        >
          🔔
        </button>

        <div className="user-profile">
          D
        </div>

      </div>

    </div>
  );
};

export default Navbar;
