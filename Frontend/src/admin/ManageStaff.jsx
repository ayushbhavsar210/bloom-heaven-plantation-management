import React, { useState } from "react";

const ManageStaff = () => {
  const [staff, setStaff] = useState([
    {
      id: 1,
      name: "Ramesh Patel",
      email: "ramesh@gmail.com",
      phone: "9876543210",
      role: "Gardener",
      status: "Active",
    },
    {
      id: 2,
      name: "Suresh Kumar",
      email: "suresh@gmail.com",
      phone: "9123456780",
      role: "Supervisor",
      status: "Inactive",
    },
  ]);

  const [newStaff, setNewStaff] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    status: "Active",
  });

  const handleChange = (e) => {
    setNewStaff({ ...newStaff, [e.target.name]: e.target.value });
  };

  const addStaff = (e) => {
    e.preventDefault();

    if (!newStaff.name || !newStaff.email || !newStaff.phone || !newStaff.role) {
      alert("Please fill all fields");
      return;
    }

    setStaff([...staff, { id: staff.length + 1, ...newStaff }]);

    setNewStaff({
      name: "",
      email: "",
      phone: "",
      role: "",
      status: "Active",
    });
  };

  const toggleStatus = (id) => {
    setStaff(
      staff.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === "Active" ? "Inactive" : "Active",
            }
          : item
      )
    );
  };

  const deleteStaff = (id) => {
    if (window.confirm("Are you sure you want to delete this staff?")) {
      setStaff(staff.filter((item) => item.id !== id));
    }
  };

  return (
    <div>
      <h2 className="fw-bold mb-1">Manage Staff</h2>
      <p className="text-muted mb-4">Add, view and manage staff members</p>

      {/* ADD STAFF FORM */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="fw-bold mb-3">Add New Staff</h5>

          <form onSubmit={addStaff} className="row g-3">
            <div className="col-md-3">
              <input
                type="text"
                className="form-control"
                placeholder="Name"
                name="name"
                value={newStaff.name}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-3">
              <input
                type="email"
                className="form-control"
                placeholder="Email"
                name="email"
                value={newStaff.email}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-2">
              <input
                type="text"
                className="form-control"
                placeholder="Phone"
                name="phone"
                value={newStaff.phone}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-2">
              <input
                type="text"
                className="form-control"
                placeholder="Role"
                name="role"
                value={newStaff.role}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-2 d-grid">
              <button className="btn btn-success">Add Staff</button>
            </div>
          </form>
        </div>
      </div>

      {/* GRID VIEW */}
      <div className="row">
        {staff.length === 0 ? (
          <p className="text-center text-muted">No staff found</p>
        ) : (
          staff.map((item) => (
            <div className="col-xl-3 col-lg-4 col-md-6 mb-4" key={item.id}>
              <div className="card h-100 shadow-sm border-0">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="fw-bold mb-0">{item.name}</h6>
                    <span
                      className={`badge ${
                        item.status === "Active"
                          ? "bg-success"
                          : "bg-secondary"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <p className="mb-1">
                    <strong>Email:</strong> {item.email}
                  </p>
                  <p className="mb-1">
                    <strong>Phone:</strong> {item.phone}
                  </p>
                  <p className="mb-3">
                    <strong>Role:</strong> {item.role}
                  </p>

                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-warning w-50"
                      onClick={() => toggleStatus(item.id)}
                    >
                      Toggle
                    </button>
                    <button
                      className="btn btn-sm btn-danger w-50"
                      onClick={() => deleteStaff(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ManageStaff;
