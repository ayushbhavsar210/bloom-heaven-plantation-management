import React, { useState, useEffect } from "react";
import {
  Link,
  Outlet,
  useLocation,
  useOutletContext,
} from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { Packages } from "../page/Packages";
import { Plantation } from "../page/Plantation";
import { Services } from "../page/Services";
import { Wishlist } from "../page/Wishlist";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  Legend,
} from "recharts";
import "./user.css";

/* ========== REUSABLE GRID TABLE ========== */
const GridTable = ({
  columns = [],
  data = [],
  rowKey = (row, idx) => row?.id ?? idx,
  emptyText = "No data found.",
  renderActions,
  actionsHeader = "Actions",
}) => {
  return (
    <div className="grid-table-wrap">
      <table className="grid-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.header}>{c.header}</th>
            ))}
            {renderActions && <th>{actionsHeader}</th>}
          </tr>
        </thead>

        <tbody>
          {(!data || data.length === 0) ? (
            <tr>
              <td
                colSpan={columns.length + (renderActions ? 1 : 0)}
                className="grid-table-empty"
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr key={rowKey(row, idx)}>
                {columns.map((c) => (
                  <td key={c.header}>
                    {c.render ? c.render(row) : String(row?.[c.accessor] ?? "")}
                  </td>
                ))}
                {renderActions && <td className="grid-table-actions">{renderActions(row)}</td>}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

/* ========== MAINTENANCE CALENDAR (GRID TABLE ADDED) ========== */
export const MaintenanceCalendar = () => {
  const maintenance = [
    { id: 1, task: "Lawn Trimming", date: "25 Feb 2026", frequency: "One-time" },
    { id: 2, task: "Watering", date: "Every Monday", frequency: "Weekly" },
    { id: 3, task: "Fertilizing", date: "1 March 2026", frequency: "One-time" },
  ];

  return (
    <>
      <h2>Maintenance Schedule</h2>
      <GridTable
        columns={[
          { header: "Task", accessor: "task" },
          { header: "Schedule", accessor: "date" },
          { header: "Frequency", accessor: "frequency" },
        ]}
        data={maintenance}
        rowKey={(r) => r.id}
      />
    </>
  );
};

/* ========== MY BOOKINGS (GRID TABLE ADDED) ========== */
export const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const loadBookings = () => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser"));
    const allBookings = JSON.parse(localStorage.getItem("bookings")) || [];

    if (currentUser) {
      const userBookings = allBookings.filter(
        (b) => b.user === currentUser.username
      );
      setBookings(userBookings);
    } else {
      setBookings([]);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const cancelBooking = (id) => {
    const allBookings = JSON.parse(localStorage.getItem("bookings")) || [];

    const updated = allBookings.map((b) =>
      b.id === id ? { ...b, status: "Cancelled" } : b
    );

    localStorage.setItem("bookings", JSON.stringify(updated));
    loadBookings();
  };

  const filteredBookings = bookings.filter((b) => {
    const matchSearch = b.service
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchStatus = statusFilter === "All" || b.status === statusFilter;

    return matchSearch && matchStatus;
  });

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Garden Booking Report", 14, 15);

    const tableColumn = ["ID", "Service", "Date", "Status", "Amount"];
    const tableRows = filteredBookings.map((b) => [
      b.id,
      b.service,
      b.date,
      b.status,
      "₹ " + b.amount,
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });

    doc.save("Bookings.pdf");
  };

  const pending = bookings.filter((b) => b.status === "Pending").length;
  const completed = bookings.filter((b) => b.status === "Completed").length;
  const cancelled = bookings.filter((b) => b.status === "Cancelled").length;

  return (
    <div className="booking-page">
      <h2 className="page-title">🌿 My Bookings</h2>

      <div className="booking-summary">
        <div className="summary-card">
          <h3>{bookings.length}</h3>
          <p>Total Bookings</p>
        </div>

        <div className="summary-card pending">
          <h3>{pending}</h3>
          <p>Pending</p>
        </div>

        <div className="summary-card completed">
          <h3>{completed}</h3>
          <p>Completed</p>
        </div>

        <div className="summary-card cancelled">
          <h3>{cancelled}</h3>
          <p>Cancelled</p>
        </div>
      </div>

      <div className="booking-controls">
        <input
          placeholder="Search service..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-box"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-box"
        >
          <option value="All">All</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <button onClick={exportPDF} className="export-btn">
          Export PDF
        </button>
      </div>

      <GridTable
        columns={[
          { header: "Booking ID", accessor: "id" },
          { header: "Service", accessor: "service" },
          { header: "Date", accessor: "date" },
          {
            header: "Status",
            accessor: "status",
            render: (r) => (
              <span className={`status ${String(r.status).toLowerCase()}`}>
                {r.status}
              </span>
            ),
          },
          { header: "Amount", accessor: "amount", render: (r) => `₹ ${r.amount}` },
        ]}
        data={filteredBookings}
        rowKey={(r) => r.id}
        emptyText="No bookings found"
        renderActions={(r) =>
          r.status === "Pending" ? (
            <button onClick={() => cancelBooking(r.id)} className="cancel-btn">
              Cancel
            </button>
          ) : (
            <span style={{ color: "#777" }}>—</span>
          )
        }
      />
    </div>
  );
};

/* ========== PAYMENT HISTORY (GRID TABLE ADDED) ========== */
export const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const storedPayments = JSON.parse(localStorage.getItem("payments")) || [];
    setPayments(storedPayments);
  }, []);

  const filteredPayments = payments.filter(
    (p) =>
      String(p.date).toLowerCase().includes(search.toLowerCase()) ||
      String(p.id).includes(search)
  );

  const totalAmount = payments.reduce((sum, p) => sum + Number(p.amount), 0);

  const downloadInvoice = (payment) => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Garden Service Invoice", 14, 20);

    doc.setFontSize(12);
    doc.text(`Invoice ID: ${payment.id}`, 14, 40);
    doc.text(`Date: ${payment.date}`, 14, 50);
    doc.text(`Amount Paid: ₹ ${payment.amount}`, 14, 60);

    doc.text("Thank you for your payment!", 14, 80);

    doc.save(`Invoice-${payment.id}.pdf`);
  };

  return (
    <div className="payment-page" style={{ padding: "20px" }}>
      <h2>💳 Payment History</h2>

      <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
        <div className="summary-card">
          <h3>{payments.length}</h3>
          <p>Total Payments</p>
        </div>

        <div className="summary-card">
          <h3>₹ {totalAmount}</h3>
          <p>Total Amount Paid</p>
        </div>
      </div>

      <input
        type="text"
        placeholder="Search by date or ID..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ padding: "8px", width: "250px", marginBottom: "20px" }}
      />

      <GridTable
        columns={[
          { header: "Invoice ID", accessor: "id" },
          { header: "Date", accessor: "date" },
          { header: "Amount", accessor: "amount", render: (r) => `₹ ${r.amount}` },
        ]}
        data={filteredPayments}
        rowKey={(r) => r.id}
        emptyText="No payment records found."
        renderActions={(r) => (
          <button
            onClick={() => downloadInvoice(r)}
            style={{
              padding: "8px 12px",
              backgroundColor: "#2e7d32",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Download
          </button>
        )}
        actionsHeader="Invoice"
      />
    </div>
  );
};

/* ========== SERVICE REQUEST (GRID TABLE ADDED) ========== */
export const ServiceRequest = () => {
  const [service, setService] = useState("");
  const [requests, setRequests] = useState([]);

  const load = () => {
    const stored = JSON.parse(localStorage.getItem("serviceRequests")) || [];
    setRequests(stored);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = () => {
    if (!service.trim()) {
      alert("Please enter a service name");
      return;
    }

    const newReq = {
      id: "SR" + Date.now(),
      service: service.trim(),
      date: new Date().toLocaleString(),
      status: "Submitted",
    };

    const next = [...requests, newReq];
    localStorage.setItem("serviceRequests", JSON.stringify(next));
    setRequests(next);

    alert("Service Request Submitted!");
    setService("");
  };

  return (
    <div style={{ padding: 10 }}>
      <h2>Request New Service</h2>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        <input
          type="text"
          placeholder="Enter service name"
          value={service}
          onChange={(e) => setService(e.target.value)}
          className="input-box"
        />
        <button onClick={handleSubmit} className="primary-btn">
          Submit
        </button>
      </div>

      <GridTable
        columns={[
          { header: "Request ID", accessor: "id" },
          { header: "Service", accessor: "service" },
          { header: "Date", accessor: "date" },
          { header: "Status", accessor: "status" },
        ]}
        data={[...requests].slice().reverse()}
        rowKey={(r) => r.id}
        emptyText="No service requests yet."
      />
    </div>
  );
};

/* ========== SUPPORT / COMPLAINT (GRID TABLE ADDED) ========== */
export const Support = () => {
  const [message, setMessage] = useState("");
  const [complaints, setComplaints] = useState([]);

  const load = () => {
    const stored = JSON.parse(localStorage.getItem("complaints")) || [];
    setComplaints(stored);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSend = () => {
    if (!message.trim()) {
      alert("Please write your complaint before submitting");
      return;
    }

    const newComplaint = {
      id: "C" + Date.now(),
      message: message.trim(),
      date: new Date().toLocaleString(),
      status: "Open",
    };

    const next = [...complaints, newComplaint];
    localStorage.setItem("complaints", JSON.stringify(next));
    setComplaints(next);

    alert("Complaint Submitted!");
    setMessage("");
  };

  return (
    <div style={{ padding: 10 }}>
      <h2>Support / Complaint</h2>

      <div style={{ marginBottom: 14 }}>
        <textarea
          placeholder="Write your complaint..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="input-box"
          rows={4}
        />
        <button onClick={handleSend} className="primary-btn">
          Submit
        </button>
      </div>

      <GridTable
        columns={[
          { header: "Ticket ID", accessor: "id" },
          { header: "Date", accessor: "date" },
          { header: "Status", accessor: "status" },
          { header: "Message", accessor: "message" },
        ]}
        data={[...complaints].slice().reverse()}
        rowKey={(r) => r.id}
        emptyText="No complaints submitted."
      />
    </div>
  );
};

/* ========== USER DASHBOARD ========== */
const monthlyData = [
  { name: "Jan", bookings: 2, spending: 3000 },
  { name: "Feb", bookings: 3, spending: 4500 },
  { name: "Mar", bookings: 4, spending: 6000 },
];

const upcomingServices = [
  { id: 1, service: "Lawn Maintenance", date: "28 Feb 2026", status: "Scheduled" },
  { id: 2, service: "Tree Pruning", date: "05 Mar 2026", status: "Pending" },
];

const dashboardNotifications = [
  "Your garden maintenance is scheduled for 28 Feb.",
  "Invoice #INV1023 has been generated.",
  "New seasonal plant packages available 🌿",
];

export const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");

  const totalBookings = monthlyData.reduce((acc, cur) => acc + cur.bookings, 0);
  const totalSpent = monthlyData.reduce((acc, cur) => acc + cur.spending, 0);

  const cardStyle = {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    textAlign: "center",
  };

  const buttonStyle = (tab) => ({
    padding: "10px 18px",
    marginRight: "10px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "500",
    background: activeTab === tab ? "#2e7d32" : "#e0e0e0",
    color: activeTab === tab ? "#fff" : "#000",
  });

  const actionBtn = {
    padding: "8px 14px",
    borderRadius: "6px",
    border: "none",
    background: "#2e7d32",
    color: "#fff",
    cursor: "pointer",
    marginRight: "10px",
    marginTop: "10px",
  };

  return (
    <div style={{ padding: "30px", background: "#f4f7f6", minHeight: "100vh" }}>
      <h2 style={{ marginBottom: "20px", color: "#2e7d32" }}>
        🌿 Landscape & Gardening Dashboard
      </h2>

      <div style={{ marginBottom: "25px" }}>
        <button style={buttonStyle("overview")} onClick={() => setActiveTab("overview")}>
          Overview
        </button>
        <button style={buttonStyle("services")} onClick={() => setActiveTab("services")}>
          My Services
        </button>
        <button style={buttonStyle("notifications")} onClick={() => setActiveTab("notifications")}>
          Notifications
        </button>
      </div>

      {activeTab === "overview" && (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "20px",
            }}
          >
            <div style={cardStyle}>
              <p>Total Bookings</p>
              <h3>{totalBookings}</h3>
            </div>
            <div style={cardStyle}>
              <p>Total Spent</p>
              <h3>₹ {totalSpent}</h3>
            </div>
            <div style={cardStyle}>
              <p>Upcoming Services</p>
              <h3>{upcomingServices.length}</h3>
            </div>
            <div style={cardStyle}>
              <p>Active Plans</p>
              <h3>2</h3>
            </div>
          </div>

          <h3 style={{ marginTop: "40px" }}>Booking Statistics</h3>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "12px" }}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="bookings" fill="#2e7d32" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <h3 style={{ marginTop: "40px" }}>Spending Overview</h3>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "12px" }}>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="spending" stroke="#ff9800" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {activeTab === "services" && (
        <>
          <h3>Upcoming Services</h3>
          {upcomingServices.map((item) => (
            <div
              key={item.id}
              style={{
                background: "#ffffff",
                padding: "20px",
                marginTop: "15px",
                borderRadius: "10px",
                boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
              }}
            >
              <h4>{item.service}</h4>
              <p>Date: {item.date}</p>
              <p>
                Status: <strong>{item.status}</strong>
              </p>

              <div>
                <button style={actionBtn}>Reschedule</button>
                <button style={{ ...actionBtn, background: "#d32f2f" }}>Cancel</button>
                <button style={{ ...actionBtn, background: "#1976d2" }}>View Invoice</button>
              </div>
            </div>
          ))}
        </>
      )}

      {activeTab === "notifications" && (
        <>
          <h3>Notifications</h3>
          {dashboardNotifications.map((note, index) => (
            <div
              key={index}
              style={{
                background: "#e8f5e9",
                padding: "12px",
                marginBottom: "10px",
                borderRadius: "8px",
              }}
            >
              {note}
            </div>
          ))}
        </>
      )}
    </div>
  );
};

/* ========== USER PROFILE ========== */
export const UserProfile = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("gardenUser"));
    if (storedUser) setUser(storedUser);
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const reader = new FileReader();
    reader.onload = () => {
      const updatedUser = { ...user, profileImage: reader.result };
      localStorage.setItem("gardenUser", JSON.stringify(updatedUser));
      setUser(updatedUser);
    };
    reader.readAsDataURL(file);
  };

  if (!user) return <p>Loading...</p>;

  return (
    <>
      <h2 className="page-heading">My Profile</h2>

      <div className="profile-box">
        <img
          src={user.profileImage || "https://via.placeholder.com/120"}
          alt="Profile"
          className="profile-img"
        />

        <input type="file" onChange={handleImageUpload} />

        <p>
          <strong>Name:</strong> {user.name}
        </p>
        <p>
          <strong>Email:</strong> {user.email}
        </p>
        <p>
          <strong>Phone:</strong> {user.phone}
        </p>
        <p>
          <strong>Username:</strong> {user.username}
        </p>
      </div>
    </>
  );
};

/* ========== USER LAYOUT (UPDATED TO ROW NAVIGATION) ========== */

/* ========== USER LAYOUT (UPDATED) ========== */
export const UserLayout = () => {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("gardenUser")) || null;

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNotifications((prev) => [
        ...prev,
        { id: Date.now(), message: "🌿 New service update received!" },
      ]);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <div className={`layout-row ${darkMode ? "dark" : ""}`}>
      {/* Top Navigation Bar */}
      <nav className="navbar">
        <div className="navbar-logo">
          <Link to="/user">
            <img
              src="/img/bloom.JPG"
              alt="Logo"
              style={{ height: "50px", display: "block" }}
            />
          </Link>
        </div>
        
        {/* ALL LINKS CONSOLIDATED HERE */}
        <Link to="/user" className={isActive("/user") ? "active" : ""}>
            
          </Link>
        <div className="navbar-links">
          

          <Link to="/user/bookings" className={isActive("/user/bookings") ? "active" : ""}>
            My Bookings
          </Link>

          <Link to="/user/packages" className={isActive("/user/packages") ? "active" : ""}>
            Packages
          </Link>

          <Link to="/user/plantation" className={isActive("/user/plantation") ? "active" : ""}>
            Plantation
          </Link>

          

          <Link to="/user/services" className={isActive("/user/services") ? "active" : ""}>
            Services
          </Link>

         <Link to="/user/wishlist" className={isActive("/user/wishlist") ? "active" : ""}>
            Wishlist
          </Link>

          

          <Link to="/user/payments" className={isActive("/user/payments") ? "active" : ""}>
            Payments
          </Link>

          {/* MOVED INSIDE navbar-links TO GET THE BUTTON STYLE */}
          <Link to="/user/maintenance" className={isActive("/user/maintenance") ? "active" : ""}>
            Maintenance Calendar
          </Link>

          <Link to="/user/support" className={isActive("/user/support") ? "active" : ""}>
            Support / Complaint
          </Link>
          
         <Link to="/user/profile" className={isActive("/user/profile") ? "active" : ""}>
            My Profile
          </Link>
        </div>


        <div className="navbar-actions">
          <button onClick={() => setDarkMode(!darkMode)} className="mode-toggle">
            {darkMode ? "☀" : "🌙"}
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("gardenUser");
              window.location.href = "/login";
            }}
            className="logout-btn"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="main-content">
        <div className="welcome-bar">
          <h2>Welcome {user?.name || user?.username || "User"} 🌿</h2>
        </div>

        <div className="page-container">
          <Outlet context={{ notifications, setNotifications }} />
        </div>
      </div>
    </div>
  );
};

export default UserLayout;