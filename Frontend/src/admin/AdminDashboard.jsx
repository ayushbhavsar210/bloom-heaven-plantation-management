import React, { useState } from "react";
import CommonTable from "../components/CommonTable";

const AdminDashboard = () => {
  /* DASHBOARD STATS */
  const stats = [
    { title: "Packages", value: 3 },
    { title: "Staff", value: 2 },
    { title: "Users", value: 3 },
    { title: "Pending Orders", value: 1 },
    { title: "Completed Orders", value: 2 },
    { title: "Total Revenue", value: "₹ 23,000" },
  ];

  /* GRID COLUMNS */
  const activityColumns = [
    { accessorKey: "id", header: "ID" },
    { accessorKey: "user", header: "User" },
    { accessorKey: "service", header: "Service" },
    { accessorKey: "status", header: "Status" },
    { accessorKey: "date", header: "Date" },
  ];

  /* ORIGINAL DATA */
  const activityData = [
    { id: 1, user: "Rahul", service: "Lawn Maintenance", status: "Pending", date: "30 Jan 2026" },
    { id: 2, user: "Amit", service: "Tree Plantation", status: "Completed", date: "29 Jan 2026" },
    { id: 3, user: "Neha", service: "Garden Design", status: "Completed", date: "28 Jan 2026" },
    { id: 4, user: "Rohit", service: "Hedge Trimming", status: "Pending", date: "27 Jan 2026" },
    { id: 5, user: "Pooja", service: "Lawn Maintenance", status: "Completed", date: "26 Jan 2026" },
    { id: 6, user: "Suresh", service: "Irrigation Setup", status: "Pending", date: "25 Jan 2026" },
  ];

  /* PAGINATION & FILTER SETUP */
  const [currentPage, setCurrentPage] = useState(1);
  const [filterText, setFilterText] = useState("");
  const itemsPerPage = 10;
  const totalPages = 50;

  // Generate full data for all pages WITHOUT adding numbers to user name
  const totalData = [];
  for (let i = 0; i < totalPages * itemsPerPage; i++) {
    const item = activityData[i % activityData.length];
    totalData.push({
      ...item,
      id: i + 1,
      // Keep original user name
      user: item.user,
      date: `Jan ${30 - (i % 30)} 2026`,
    });
  }

  // FILTER DATA
  const filteredData = totalData.filter(
    (item) =>
      item.user.toLowerCase().includes(filterText.toLowerCase()) ||
      item.service.toLowerCase().includes(filterText.toLowerCase())
  );

  // PAGINATION SLICING
  const pageCount = Math.ceil(filteredData.length / itemsPerPage);
  const firstIndex = (currentPage - 1) * itemsPerPage;
  const lastIndex = firstIndex + itemsPerPage;
  const currentData = filteredData.slice(firstIndex, lastIndex);

  // COMPACT PAGINATION GENERATION
  const getPagination = () => {
    const pages = [];
    const start = Math.max(2, currentPage - 2);
    const end = Math.min(pageCount - 1, currentPage + 0);

    if (pageCount === 0) return pages;

    pages.push(1);
    if (start > 2) pages.push("...");

    for (let i = start; i <= end; i++) pages.push(i);

    if (end < pageCount - 1) pages.push("...");
    if (pageCount > 1) pages.push(pageCount);

    return pages;
  };

  const paginationNumbers = getPagination();

  // RESET PAGE IF FILTER CHANGES
  const handleFilterChange = (e) => {
    setFilterText(e.target.value);
    setCurrentPage(1);
  };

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

      {/* FILTER INPUT */}
      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Filter by User or Service..."
          value={filterText}
          onChange={handleFilterChange}
        />
      </div>

      {/* GRID VIEW SECTION */}
      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="fw-bold mb-3">Recent Activities</h5>

          <CommonTable columns={activityColumns} data={currentData} />

          {/* COMPACT PAGINATION */}
          <div className="d-flex justify-content-center align-items-center mt-3 flex-wrap">
            <button
              className="btn btn-sm btn-outline-primary me-2 mb-1"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Previous
            </button>

            {paginationNumbers.map((page, index) =>
              page === "..." ? (
                <span key={index} className="mx-1 mb-1">...</span>
              ) : (
                <button
                  key={index}
                  className={`btn btn-sm me-1 mb-1 ${
                    currentPage === page ? "btn-primary" : "btn-outline-primary"
                  }`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              )
            )}

            <button
              className="btn btn-sm btn-outline-primary ms-2 mb-1"
              disabled={currentPage === pageCount || pageCount === 0}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </button>
          </div>

          {filteredData.length === 0 && (
            <p className="text-center mt-3 text-muted">No data found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
