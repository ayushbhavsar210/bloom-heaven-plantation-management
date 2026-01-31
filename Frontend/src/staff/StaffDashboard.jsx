import { useAuth } from "../auth/AuthContext";

const StaffDashboard = () => {
  const { logout } = useAuth();

  return (
    <div className="container mt-5">
      <h1>Staff Dashboard</h1>
      <p>Handle bookings & services</p>
      <button className="btn btn-danger" onClick={logout}>
        Logout
      </button>
    </div>
  );
};

export default StaffDashboard;
