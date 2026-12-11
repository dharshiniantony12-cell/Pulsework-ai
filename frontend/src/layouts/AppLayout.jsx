
import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import "./AppLayout.css";

const AppLayout = () => {
  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-content">
        <Navbar />
        <Outlet />
      </div>

    </div>
  );
};

export default AppLayout;
