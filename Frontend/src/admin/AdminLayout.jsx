import { Outlet, Link, NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const AdminLayout = () => {
  const { logout } = useAuth();

  return (
    <div className="d-flex" style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside className="p-3 text-white shadow" style={{ width: "240px", background: "#233F26" }}>
        <h4 className="mb-4 border-bottom pb-2 text-center">Salon Admin</h4>
        <nav className="nav flex-column">
          <NavLink to="/admin" end className="nav-link text-white mb-2">📊 Dashboard</NavLink>
          <NavLink to="/admin/staff" className="nav-link text-white mb-2">👨‍🏫 Manage Staff</NavLink>
          <NavLink to="/admin/users" className="nav-link text-white mb-2">👤 Manage Users</NavLink>
          <NavLink to="/admin/orders" className="nav-link text-white mb-2">📦 Order</NavLink>
          <NavLink to="/admin/reports" className="nav-link text-white mb-2">📄 Reports</NavLink>
        </nav>
        <button onClick={logout} className="btn btn-danger mt-5 w-100">Logout</button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-fill bg-light p-4">
        <Outlet /> 
      </main>
    </div>
  );
};

export default AdminLayout;