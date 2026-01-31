import React from "react";

const AdminDashboard = () => {
  const stats = [
    { title: "Packages", value: 3 },
    { title: "Staff", value: 2 },
    { title: "Users", value: 3 },
    { title: "Pending Orders", value: 1 },
    { title: "Completed Orders", value: 2 },
    { title: "Total Revenue", value: "₹ 23,000" },
  ];

  return (
    <div>
      {/* PAGE TITLE */}
      <h2 className="fw-bold mb-1">Dashboard Overview</h2>
      <p className="text-muted mb-4">
        Overview of assets, staff, users and service performance
      </p>

      {/* STAT CARDS */}
      <div className="row g-3 mb-4">
        {stats.map((item, index) => (
          <div key={index} className="col-md-4 col-lg-2">
            <div
              className="card text-center text-white shadow"
              style={{
                backgroundColor: "#155724",
                borderRadius: "10px",
              }}
            >
              <div className="card-body">
                <h6 className="mb-2 text-uppercase">{item.title}</h6>
                <h3 className="fw-bold">{item.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* RECENT ACTIVITY */}
      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="fw-bold mb-3">Recent Activities</h5>

          <table className="table table-bordered">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Service</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>Rahul</td>
                <td>Lawn Maintenance</td>
                <td className="text-warning fw-semibold">Pending</td>
                <td>30 Jan 2026</td>
              </tr>
              <tr>
                <td>2</td>
                <td>Amit</td>
                <td>Tree Plantation</td>
                <td className="text-success fw-semibold">Completed</td>
                <td>29 Jan 2026</td>
              </tr>
              <tr>
                <td>3</td>
                <td>Neha</td>
                <td>Garden Design</td>
                <td className="text-success fw-semibold">Completed</td>
                <td>28 Jan 2026</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
