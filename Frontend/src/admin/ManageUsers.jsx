import React from "react";

const ManageUsers = () => {
  const users = [
    { id: 1, name: "Rahul", email: "rahul@gmail.com", status: "Active" },
    { id: 2, name: "Neha", email: "neha@gmail.com", status: "Active" },
    { id: 3, name: "Amit", email: "amit@gmail.com", status: "Inactive" },
  ];

  return (
    <div>
      <h2 className="fw-bold mb-3">Manage Users</h2>

      <div className="card shadow-sm">
        <div className="card-body">
          <table className="table table-bordered">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span
                      className={
                        user.status === "Active"
                          ? "text-success fw-semibold"
                          : "text-danger fw-semibold"
                      }
                    >
                      {user.status}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-danger">
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;
