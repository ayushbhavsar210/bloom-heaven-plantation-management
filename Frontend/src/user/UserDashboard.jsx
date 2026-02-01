import React from "react";
import { Link } from "react-router-dom";

const UserDashboard = () => {
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div style={{ width: "250px", background: "#1f3d2b", minHeight: "100vh" }} className="text-light p-3">
        <h4 className="mb-4">User Panel</h4>

        <Link to="/user" className="btn btn-success w-100 mb-2">Dashboard</Link>
        <Link to="/user/orders" className="btn btn-outline-light w-100 mb-2">My Orders</Link>
        <Link to="/user/profile" className="btn btn-outline-light w-100 mb-2">Profile</Link>

        <button onClick={handleLogout} className="btn btn-danger w-100 mt-4">
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 p-4">
        <h2>User Dashboard</h2>

        <div className="row mt-4">
          <div className="col-md-4">
            <div className="card text-white bg-success mb-3">
              <div className="card-body text-center">
                <h5>Total Orders</h5>
                <h2>5</h2>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-white bg-success mb-3">
              <div className="card-body text-center">
                <h5>Active Packages</h5>
                <h2>2</h2>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-white bg-success mb-3">
              <div className="card-body text-center">
                <h5>Completed Orders</h5>
                <h2>3</h2>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default UserDashboard;
