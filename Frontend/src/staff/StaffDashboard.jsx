import React from "react";
import { Link } from "react-router-dom";

const StaffDashboard = () => {
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div style={{ width: "250px", background: "#244a35", minHeight: "100vh" }} className="text-light p-3">
        <h4 className="mb-4">Staff Panel</h4>

        <Link to="/staff" className="btn btn-success w-100 mb-2">Dashboard</Link>
        <Link to="/staff/orders" className="btn btn-outline-light w-100 mb-2">Assigned Orders</Link>
        <Link to="/staff/profile" className="btn btn-outline-light w-100 mb-2">Profile</Link>

        <button onClick={handleLogout} className="btn btn-danger w-100 mt-4">
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 p-4">
        <h2>Staff Dashboard</h2>

        <div className="row mt-4">
          <div className="col-md-4">
            <div className="card text-white bg-success mb-3">
              <div className="card-body text-center">
                <h5>Assigned Orders</h5>
                <h2>4</h2>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-white bg-success mb-3">
              <div className="card-body text-center">
                <h5>Completed</h5>
                <h2>2</h2>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-white bg-success mb-3">
              <div className="card-body text-center">
                <h5>Pending</h5>
                <h2>2</h2>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default StaffDashboard;
