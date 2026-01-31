import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const UserDashboard = () => {
  const { logout } = useAuth();

  return (
    <div className="container mt-4">
      <h2>User Dashboard</h2>
      <Link to="/user/assets" className="btn btn-success me-2">View Assets</Link>
      <Link to="/user/bookings" className="btn btn-primary">My Bookings</Link>
      <br /><br />
      <button onClick={logout} className="btn btn-danger">Logout</button>
    </div>
  );
};

export default UserDashboard;
