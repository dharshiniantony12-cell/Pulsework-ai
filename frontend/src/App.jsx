
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Tasks from "./pages/Tasks";

import Analytics from "./components/Analytics";
import Users from "./components/Users";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route element={<PublicLayout />}>

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

        </Route>

        {/* Default Page */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>

            {/* Tasks */}
            <Route path="/tasks" element={<Tasks />} />

            {/* Analytics */}
            <Route path="/analytics" element={<Analytics />} />

            {/* Users */}
            <Route path="/users" element={<Users />} />

          </Route>
        </Route>

        {/* Unknown Routes */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
