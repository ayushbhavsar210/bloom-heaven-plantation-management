import React, { useState, useEffect, useCallback } from "react";
import {
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import jsPDF from "jspdf";
import { useAuth } from "../auth/AuthContext";
import autoTable from "jspdf-autotable";
import Topbar from "../components/Topbar";
import Footer from "../components/Footer";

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
import { API_BASE } from "../utils/apiBase";
import { apiFetch } from "../utils/apiFetch";
import {
  getCartKey,
  getWishlistKey,
  readCartItems,
  readWishlistItems,
  getSavedUser,
} from "../utils/storageHelpers";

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
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadMaintenance = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_BASE}/maintenance`);
        const result = await response.json();
        
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to load maintenance schedule");
        }
        
        setMaintenance(result.data || []);
      } catch (err) {
        setError(err.message || "Unable to load maintenance schedule");
        setMaintenance([]);
      } finally {
        setLoading(false);
      }
    };

    loadMaintenance();
  }, []);

  return (
    <>
      <h2>Maintenance Schedule</h2>
      {loading && <p>Loading maintenance schedule...</p>}
      {error && <p style={{ color: "#dc3545" }}>{error}</p>}
      {!loading && !error && maintenance.length === 0 && (
        <p style={{ color: "#777", textAlign: "center", padding: "20px" }}>No maintenance tasks scheduled</p>
      )}
      {!loading && !error && maintenance.length > 0 && (
        <GridTable
          columns={[
            { header: "Task", accessor: "task" },
            { header: "Schedule", accessor: "date" },
            { header: "Frequency", accessor: "frequency" },
          ]}
          data={maintenance}
          rowKey={(r) => r._id || r.id}
        />
      )}
    </>
  );
};

/* ========== MY BOOKINGS (GRID TABLE ADDED) ========== */
export const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const normalizeAmount = (rawValue) => {
    if (rawValue === null || rawValue === undefined) return 0;
    if (typeof rawValue === "number" && !Number.isNaN(rawValue)) return rawValue;
    const cleaned = String(rawValue)
      .replace(/[₹\s]/g, "")
      .replace(/,/g, "")
      .replace(/[^0-9.\-]/g, "");
    const amount = Number(cleaned);
    return Number.isNaN(amount) ? 0 : amount;
  };

  const normalizeBooking = (order) => ({
    id: order.orderId || `ORD${String(order._id || "").slice(-6)}`,
    dbId: order._id,
    service:
      order.packageName ||
      order.service ||
      order.items?.map((item) => item.title).filter(Boolean).join(", ") ||
      "-",
    date: order.date || new Date(order.createdAt).toLocaleDateString("en-IN"),
    status: order.status || "Pending",
    amount: normalizeAmount(order.amount),
    paymentStatus: order.paymentStatus || "Unpaid",
    remainingDays:
      order.remainingDays === null || order.remainingDays === undefined
        ? null
        : Number(order.remainingDays),
    isExpiringSoon: Boolean(order.isExpiringSoon),
    isExpired: Boolean(order.isExpired),
    subscriptionEndDate: order.subscriptionEndDate || null,
  });

  const loadBookings = useCallback(async () => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser"));
    if (!currentUser?.username) {
      setBookings([]);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await apiFetch(
        `/api/orders?username=${encodeURIComponent(currentUser.username)}`
      );
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load orders");
      }
      setBookings((result.data || []).map(normalizeBooking));
    } catch (err) {
      setError(err.message || "Unable to load orders");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const cancelBooking = async (dbId) => {
    try {
      const response = await apiFetch(`/api/orders/${dbId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "Cancelled" }),
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to cancel order");
      }
      await loadBookings();
    } catch (err) {
      alert(err.message || "Unable to cancel order");
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchSearch = b.service
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchStatus = statusFilter === "All" || b.status === statusFilter;

    return matchSearch && matchStatus;
  });

  const expiringSoonBookings = bookings.filter(
    (b) => b.isExpiringSoon && b.status === "Completed"
  );

  const formatCountdownLabel = (booking) => {
    if (booking.remainingDays === null) return "-";
    if (booking.isExpired) return "Expired";
    if (booking.remainingDays === 0) return "Expires today";
    return `${booking.remainingDays} day(s) left`;
  };

  const exportPDF = () => {
    const doc = new jsPDF();

    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Bloom Heaven - Garden Booking Report", 105, 15, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("123 Street AV Road, Anand", 105, 21, { align: "center" });
    doc.text("Phone: 7041054335 | Email: bloomheaven2533@gmail.com", 105, 26, {
      align: "center",
    });

    // Draw a line below header
    doc.setDrawColor(27, 94, 32);
    doc.setLineWidth(0.5);
    doc.line(14, 30, 196, 30);

    const tableColumn = ["ID", "Service", "Date", "Status", "Amount"];
    const tableRows = filteredBookings.map((b) => {
      const normalizedAmount = normalizeAmount(b.amount);
      const integerAmount = Math.round(normalizedAmount);
      return [
        b.id,
        b.service,
        b.date,
        b.status,
        `₹ ${integerAmount.toLocaleString("en-IN")}`,
      ];
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 36,
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [27, 94, 32], textColor: 255 },
      columnStyles: { 0: { cellWidth: 35 }, 1: { cellWidth: 70 }, 2: { cellWidth: 34 }, 3: { cellWidth: 35 }, 4: { cellWidth: 40 } },
    });

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text("Bloom Heaven | Thank you for your business", 14, 287);
      doc.text(`Page ${i}/${pageCount}`, 196, 287, { align: "right" });
    }

    doc.save("Bookings.pdf");
  };

  const downloadOrderInvoice = (booking) => {
    if (booking.status !== "Completed") {
      alert("Invoice is available only after order is completed.");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Bloom Haven - Order Invoice", 14, 20);

    doc.setFontSize(12);
    doc.text(`Invoice ID: ${booking.id}`, 14, 36);
    doc.text(`Date: ${booking.date}`, 14, 44);
    doc.text(`Status: ${booking.status}`, 14, 52);
    doc.text(`Payment: ${booking.paymentStatus}`, 14, 60);

    autoTable(doc, {
      startY: 70,
      head: [["Service", "Amount"]],
      body: [[booking.service, `₹ ${booking.amount}`]],
    });

    doc.text(
      `Grand Total: ₹ ${booking.amount}`,
      14,
      doc.lastAutoTable.finalY + 10
    );

    doc.save(`Invoice-${booking.id}.pdf`);
  };

  const pending = bookings.filter((b) => b.status === "Pending").length;
  const completed = bookings.filter((b) => b.status === "Completed").length;
  const cancelled = bookings.filter((b) => b.status === "Cancelled").length;

  return (
    <div className="booking-page">
      <h2 className="page-title">🌿 My Bookings</h2>

  {loading && <p>Loading bookings...</p>}
  {error && <p style={{ color: "#dc3545" }}>{error}</p>}

      {expiringSoonBookings.length > 0 && (
        <div style={{ marginBottom: "12px" }}>
          {expiringSoonBookings.map((booking) => (
            <p
              key={booking.id}
              style={{
                background: "#fff3cd",
                border: "1px solid #ffe69c",
                color: "#664d03",
                padding: "10px 12px",
                borderRadius: "8px",
                marginBottom: "8px",
              }}
            >
              Notice: Your {booking.service} plan (Order {booking.id}) will expire in {booking.remainingDays} day(s).
            </p>
          ))}
        </div>
      )}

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
          {
            header: "Countdown",
            accessor: "remainingDays",
            render: (r) => formatCountdownLabel(r),
          },
          { header: "Amount", accessor: "amount", render: (r) => `₹ ${normalizeAmount(r.amount).toLocaleString("en-IN")}` },
        ]}
        data={filteredBookings}
        rowKey={(r) => r.id}
        emptyText="No bookings found"
      />
    </div>
  );
};

/* ========== MY SERVICES (API DYNAMIC) ========== */
export const MyServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isPackageOrService = (item = {}) => {
    // Show all items from orders
    return true;
  };

  const getItemType = (item = {}) => {
    const rawType = String(item.itemType || item.type || "").trim();
    if (rawType) return rawType;
    if (item.packageName || String(item.title || "").toLowerCase().includes("package")) return "Package";
    return "Service";
  };

  const normalizeRows = (orders = []) => {
    const rows = [];

    orders.forEach((order) => {
      const items = Array.isArray(order.items) ? order.items : [];
      items
        .filter(isPackageOrService)
        .forEach((item, index) => {
          const endDate = order.subscriptionEndDate ? new Date(order.subscriptionEndDate) : null;

          rows.push({
            id: `${order._id || order.orderId}-${index}`,
            orderId: order.orderId || `ORD${String(order._id || "").slice(-6)}`,
            title: item.title || item.packageName || item.name || "-",
            type: getItemType(item),
            quantity: Number(item.quantity || 1),
            status: order.status || "Pending",
            purchaseDate:
              order.date ||
              (order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN") : "-"),
            expiryDate: endDate ? endDate.toLocaleDateString("en-IN") : "-",
            remainingDays:
              order.remainingDays === null || order.remainingDays === undefined
                ? null
                : Number(order.remainingDays),
            isExpiringSoon:
              Number(order.remainingDays || 0) >= 0 && Number(order.remainingDays || 0) <= 5,
            isExpired: Boolean(order.isExpired),
          });
        });
    });

    return rows;
  };

  const loadMyServices = useCallback(async () => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser"));
    if (!currentUser?.username) {
      setServices([]);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await apiFetch(
        `/api/orders?username=${encodeURIComponent(currentUser.username)}`
      );
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load services");
      }

      let rows = normalizeRows(result.data || []);

      const subResponse = await apiFetch(
        `/api/subscriptions?username=${encodeURIComponent(currentUser.username)}`
      );
      const subResult = await subResponse.json();
      if (subResponse.ok && subResult?.success) {
        const nowDate = new Date();
        const subRows = (subResult.data || []).map((sub) => {
          const endDateObj = sub.endDate ? new Date(sub.endDate) : null;
          const remainingDays = endDateObj
            ? Math.ceil((endDateObj.getTime() - nowDate.getTime()) / (24 * 60 * 60 * 1000))
            : null;

          return {
            id: sub.subscriptionId || sub._id,
            orderId: sub.subscriptionId || `SUB${String(sub._id || "").slice(-6)}`,
            title: sub.title || sub.packageName || "Package",
            type: sub.itemType || "Package",
            quantity: Number(sub.quantity || 1),
            status: sub.status || "Active",
            purchaseDate: sub.startDate ? new Date(sub.startDate).toLocaleDateString("en-IN") : "-",
            expiryDate: endDateObj ? endDateObj.toLocaleDateString("en-IN") : "-",
            remainingDays,
            isExpiringSoon: remainingDays !== null && remainingDays >= 0 && remainingDays <= 5,
            isExpired: remainingDays !== null ? remainingDays < 0 : false,
          };
        });

        rows = [...rows, ...subRows];
      }

      rows.sort((a, b) => {
        const aDate = new Date(a.purchaseDate).getTime() || 0;
        const bDate = new Date(b.purchaseDate).getTime() || 0;
        return bDate - aDate;
      });

      setServices(rows);
    } catch (err) {
      setError(err.message || "Unable to load my services");
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyServices();
  }, [loadMyServices]);

  const formatCountdown = (row) => {
    if (row.remainingDays === null) return "-";
    if (row.isExpired) return "Expired";
    if (row.remainingDays === 0) return "Expires today";
    if (row.remainingDays > 0 && row.remainingDays <= 5) return `${row.remainingDays} day(s) left (⚠️ Expiring soon)`;
    return `${row.remainingDays} day(s) left`;
  };

  const activeCount = services.filter((s) => !s.isExpired && s.status === "Completed").length;
  const expiringCount = services.filter((s) => s.isExpiringSoon && !s.isExpired).length;

  return (
    <div className="booking-page">
      <h2 className="page-title">My Services</h2>

      {loading && <p>Loading my services...</p>}
      {error && <p style={{ color: "#dc3545" }}>{error}</p>}

      <div className="booking-summary">
        <div className="summary-card">
          <h3>{services.length}</h3>
          <p>Total Plans</p>
        </div>
        <div className="summary-card completed">
          <h3>{activeCount}</h3>
          <p>Active</p>
        </div>
        <div className="summary-card pending">
          <h3>{expiringCount}</h3>
          <p>Expiring Soon</p>
        </div>
      </div>

      <GridTable
        columns={[
          { header: "Order ID", accessor: "orderId" },
          { header: "Item", accessor: "title" },
          { header: "Type", accessor: "type" },
          { header: "Qty", accessor: "quantity" },
          { header: "Purchase Date", accessor: "purchaseDate" },
          { header: "Expiry Date", accessor: "expiryDate" },
          {
            header: "Countdown",
            accessor: "remainingDays",
            render: (r) => formatCountdown(r),
          },
          { header: "Order Status", accessor: "status" },
        ]}
        data={services}
        rowKey={(r) => r.id}
        emptyText="No purchased services/packages found."
      />
    </div>
  );
};

/* ========== PAYMENT HISTORY (GRID TABLE ADDED) ========== */
export const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [paymentsError, setPaymentsError] = useState("");

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("gardenUser") || "null");
    } catch {
      return null;
    }
  })();
  const currentUsername = String(currentUser?.username || "").trim().toLowerCase();

  useEffect(() => {
    const fetchPayments = async () => {
      setLoadingPayments(true);
      setPaymentsError("");
      try {
        const response = await apiFetch(`/api/payments`);
        const data = await response.json();

        if (!response.ok || !data?.success) {
          throw new Error(data?.message || "Failed to fetch payments");
        }

        const normalized = (data.data || [])
          .filter((p) => {
            if (!currentUsername) return true;
            return String(p.username || "").trim().toLowerCase() === currentUsername;
          })
          .map((p) => ({
          id: p._id || p.id || p.paymentId || "",
          date: p.createdAt ? new Date(p.createdAt).toLocaleString() : "",
          amount: Number(String(p.amount || "").replace(/[^0-9.\-]/g, "")) || 0,
          status: p.status || "",
          paymentType: p.paymentType || "",
          paymentMethod: p.paymentMethod || "",
          paymentMethodDetails: p.paymentMethodDetails || "",
          username: p.username || "",
          razorpayOrderId: p.razorpayOrderId || p.orderId || "",
          razorpayPaymentId: p.razorpayPaymentId || "",
          itemNames: Array.isArray(p.itemNames) ? p.itemNames : [],
          itemDetails: Array.isArray(p.itemDetails) ? p.itemDetails : [],
          }));

        setPayments(normalized);
      } catch (err) {
        console.error("Failed to load payments:", err);
        setPaymentsError(err.message || "Cannot load payment history");
      } finally {
        setLoadingPayments(false);
      }
    };

    fetchPayments();
  }, []);

  const normalizeAmount = (rawValue) => {
    if (rawValue === null || rawValue === undefined) return 0;
    if (typeof rawValue === "number" && !Number.isNaN(rawValue)) return rawValue;

    // Strip out non-numeric spaces and symbols (₹, commas, etc.) and preserve decimals
    const cleaned = String(rawValue)
      .replace(/[₹₹\s]/g, "")
      .replace(/,/g, "")
      .replace(/[^0-9.\-]/g, "");

    const amount = Number(cleaned);
    return Number.isNaN(amount) ? 0 : amount;
  };

  const formatAmount = (rawValue) => {
    const num = normalizeAmount(rawValue);
    const formatted = num.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `₹ ${formatted}`;
  };

  const filteredPayments = payments.filter(
    (p) =>
      String(p.date).toLowerCase().includes(search.toLowerCase()) ||
      String(p.id).includes(search)
  );

  const totalAmount = payments.reduce((sum, p) => sum + normalizeAmount(p.amount), 0);

  const getPaymentMethodLabel = (payment) => {
    const rawType = String(payment.paymentType || "").toLowerCase();
    const rawMethod = String(payment.paymentMethod || "").toLowerCase();
    const details = String(payment.paymentMethodDetails || "").trim();

    if (details) return details;

    if (rawMethod === "card") return "Card (Razorpay)";
    if (rawMethod === "netbanking") return "Net Banking";
    if (rawMethod === "upi") return "UPI";
    if (rawMethod === "wallet") return "Wallet";
    if (rawMethod === "cash") return "Cash";

    if (rawType.includes("credit_card") || rawType.includes("credit card")) return "Credit Card";
    if (rawType.includes("debit_card") || rawType.includes("debit card")) return "Debit Card";
    if (rawType.includes("net_banking") || rawType.includes("net banking")) return "Net Banking";
    if (rawType.includes("gpay") || rawType.includes("phonepay") || rawType.includes("paytm") || rawType.includes("upi")) return "UPI/Wallet";
    if (rawType.includes("cash")) return "Cash";
    if (rawType.includes("cart_checkout")) return "Cart Checkout (Razorpay)";
    if (rawType.includes("buy_now")) return "Buy Now (Razorpay)";
    if (rawType.includes("razorpay")) return "Razorpay";

    return payment.paymentType || payment.paymentMethod || "Unknown";
  };

  const downloadInvoice = async (payment) => {
    const doc = new jsPDF();
    const now = new Date().toLocaleString("en-IN");

    const company = {
      name: "Bloom Heaven",
      phone: "7041054335",
      email: "bloomheaven2533@gmail.com",
      address: "123 Street AV Road, Anand",
      logoPath: "/img/bloom.JPG", // existing logo path used in admin layout
    };

    const loadImageDataUrl = (path) =>
      new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        };
        img.onerror = () => resolve(null);
        img.src = path;
      });

    const logoDataUrl = await loadImageDataUrl(company.logoPath);
    // Add stamp from Steamp image in public/img folder
    const stampImagePath = "/img/Steamp.png";
    const stampDataUrl = await loadImageDataUrl(stampImagePath);
    // Prefer a dynamic signature image URL, fallback to the same Steamp image
    const signatureImagePath = payment.signatureUrl || "/img/Steamp.png";
    const signatureDataUrl = await loadImageDataUrl(signatureImagePath);

    doc.setDrawColor(27, 94, 32);
    doc.setLineWidth(0.4);
    doc.line(10, 10, 200, 10);

    if (logoDataUrl) {
      doc.addImage(logoDataUrl, "JPEG", 95, 13, 20, 20);
    }

    // Stamp in top right (screenshot of seal)
    if (stampDataUrl) {
      doc.addImage(stampDataUrl, "PNG", 140, 14, 45, 45);
    }

    doc.setFont("helvetica", "bold");
    doc.setTextColor(17, 70, 52);
    doc.setFontSize(18);
    doc.text(company.name, 105, 38, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.text(`Phone: ${company.phone}`, 105, 44, { align: "center" });
    doc.text(`Email: ${company.email}`, 105, 48, { align: "center" });
    doc.text(`Address: ${company.address}`, 105, 52, { align: "center" });

    doc.setDrawColor(210, 210, 210);
    doc.line(10, 57, 200, 57);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text("Payment Invoice", 105, 70, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(`Generated on: ${now}`, 105, 76, { align: "center" });

    const invoiceAmount = normalizeAmount(payment.amount);
    const formattedInvoiceAmount = `₹ ${invoiceAmount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
    const safeInvoiceAmount = formattedInvoiceAmount
      .replace(/&/g, "")
      .replace(/[^0-9₹.,\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    autoTable(doc, {
      startY: 84,
      head: [["Field", "Value"]],
      body: [
        ["Invoice ID", payment.id || "-"],
        ["Username", payment.username || "-"],
        ["Method", getPaymentMethodLabel(payment)],
        ["Order ID", payment.razorpayOrderId || "-"],
        ["Transaction ID", payment.razorpayPaymentId || "-"],
        [
          "Items",
          (Array.isArray(payment.itemDetails) && payment.itemDetails.length
            ? payment.itemDetails
                .map((item) => `${item.title || "Item"} (x${Number(item.quantity || 1)})`)
                .join("\n")
            : Array.isArray(payment.itemNames) && payment.itemNames.length
              ? payment.itemNames.join("\n")
              : "-"
          ),
        ],
        ["Date", payment.date || "-"],
        ["Status", payment.status || "-"],
        ["Total Amount", safeInvoiceAmount || "₹ 0.00"],
      ],
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [27, 94, 32], textColor: 255 },
      columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 130 } },
    });

    const finalY = doc.lastAutoTable?.finalY || 120;
    const cleanTotalPaidAmount = invoiceAmount;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text("Total Paid:", 14, finalY + 12);
    doc.text(`INR ${cleanTotalPaidAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 45, finalY + 12);

    // Add Authorization Signature Line
    const signatureY = finalY + 30;
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    doc.text("Authorized Signature", 14, signatureY - 4);
    doc.setDrawColor(120, 120, 120);
    doc.line(14, signatureY, 80, signatureY);

    // (No signature image below Total Paid; keep only signature line)

    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(
        "Bloom Heaven | Thank you for your business",
        14,
        283
      );
      doc.text(`Page ${page} of ${pageCount}`, 190, 283, { align: "right" });
    }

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
          <h3>{formatAmount(totalAmount)}</h3>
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

      {loadingPayments ? (
        <p>Loading payment history...</p>
      ) : paymentsError ? (
        <p style={{ color: "#dc3545" }}>{paymentsError}</p>
      ) : (
        <GridTable
          columns={[
            { header: "Invoice ID", accessor: "id" },
            { header: "Date", accessor: "date" },
            { header: "Amount", accessor: "amount", render: (r) => formatAmount(r.amount) },
            { header: "Status", accessor: "status" },
            { header: "Order ID", accessor: "razorpayOrderId" },
            {
              header: "Items",
              accessor: "itemNames",
              render: (r) =>
                (Array.isArray(r.itemNames) && r.itemNames.length
                  ? r.itemNames.join(", ")
                  : "-"
                ),
            },
            {
              header: "Method",
              accessor: "paymentMethodDetails",
              render: (r) => getPaymentMethodLabel(r),
            },
            { header: "Txn ID", accessor: "razorpayPaymentId" },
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
      )}
    </div>
  );
};

/* ========== SERVICE REQUEST (GRID TABLE ADDED) ========== */
export const ServiceRequest = () => {
  const [service, setService] = useState("");
  const [requests, setRequests] = useState([]);

  const load = () => {
    // Removed loading from localStorage
    setRequests([]);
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
    // Removed localStorage.setItem for serviceRequests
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

/* ========== SUPPORT / COMPLAINT (DYNAMIC API) ========== */
export const Support = () => {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("General");
  const [message, setMessage] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("gardenUser")) || {};

  const loadComplaints = useCallback(async () => {
    if (!currentUser?.username) {
      setComplaints([]);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await apiFetch(`/api/complaints?username=${encodeURIComponent(currentUser.username)}`);
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load complaints");
      }

      setComplaints(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to load complaints");
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  }, [currentUser.username]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const handleSubmit = async () => {
    if (!subject.trim() || !message.trim()) {
      alert("Please fill in subject and message");
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiFetch(`/api/complaints`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: currentUser.username,
          subject: subject.trim(),
          category,
          message: message.trim(),
        }),
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to submit complaint");
      }

      alert("Support request submitted successfully!");
      setSubject("");
      setMessage("");
      setCategory("General");
      await loadComplaints();
    } catch (err) {
      alert(err.message || "Failed to submit complaint");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: "30px", background: "#f4f7f6", minHeight: "100vh" }}>
      <h2 style={{ marginBottom: "30px", color: "#2e7d32", fontSize: "28px", fontWeight: "700" }}>
        📞 Support & Complaints
      </h2>

      {/* Submit Form */}
      <div
        style={{
          maxWidth: "700px",
          margin: "0 auto 30px",
          background: "#ffffff",
          borderRadius: "12px",
          padding: "30px",
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.1)",
        }}
      >
        <h3 style={{ marginBottom: "20px", color: "#2e7d32", fontSize: "20px", fontWeight: "600" }}>
          ✉️ Submit a Support Request
        </h3>

        {/* Subject Field */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#2e7d32", fontWeight: "600" }}>
            Subject *
          </label>
          <input
            type="text"
            placeholder="Brief subject of your issue..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              border: "2px solid #e0e0e0",
              borderRadius: "6px",
              fontSize: "15px",
              boxSizing: "border-box",
              fontFamily: "inherit",
            }}
          />
        </div>

        {/* Category Field */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#2e7d32", fontWeight: "600" }}>
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              border: "2px solid #e0e0e0",
              borderRadius: "6px",
              fontSize: "15px",
              boxSizing: "border-box",
              fontFamily: "inherit",
            }}
          >
            <option value="General">General</option>
            <option value="Order">Order Issue</option>
            <option value="Payment">Payment Issue</option>
            <option value="Delivery">Delivery Issue</option>
            <option value="Product">Product Quality</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Message Field */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#2e7d32", fontWeight: "600" }}>
            Message *
          </label>
          <textarea
            placeholder="Describe your issue in detail..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            style={{
              width: "100%",
              padding: "12px",
              border: "2px solid #e0e0e0",
              borderRadius: "6px",
              fontSize: "15px",
              boxSizing: "border-box",
              fontFamily: "inherit",
              resize: "vertical",
            }}
          />
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            width: "100%",
            padding: "14px",
            background: submitting ? "#ccc" : "#2e7d32",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: submitting ? "not-allowed" : "pointer",
            transition: "all 0.3s",
          }}
          onMouseEnter={(e) => {
            if (!submitting) e.target.style.background = "#1b5e20";
          }}
          onMouseLeave={(e) => {
            if (!submitting) e.target.style.background = "#2e7d32";
          }}
        >
          {submitting ? "Submitting..." : "Submit Request"}
        </button>
      </div>

      {/* Complaints List */}
      <div
        style={{
          maxWidth: "700px",
          margin: "0 auto",
          background: "#ffffff",
          borderRadius: "12px",
          padding: "30px",
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.1)",
        }}
      >
        <h3 style={{ marginBottom: "20px", color: "#2e7d32", fontSize: "20px", fontWeight: "600" }}>
          📋 Your Support Requests
        </h3>

        {loading && <p style={{ textAlign: "center", color: "#666" }}>Loading requests...</p>}
        {error && <p style={{ color: "#dc3545", textAlign: "center" }}>{error}</p>}

        {!loading && !error && complaints.length === 0 && (
          <p style={{ textAlign: "center", color: "#999", padding: "40px 0" }}>
            No support requests yet. Submit one above if you need help!
          </p>
        )}

        {!loading && !error && complaints.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
            {complaints.map((complaint) => (
              <div
                key={complaint._id}
                style={{
                  border: "2px solid #e8f5e9",
                  borderRadius: "8px",
                  padding: "20px",
                  background: complaint.status === "Resolved" ? "#f1f8f5" : "#fff",
                  transition: "all 0.3s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div>
                    <h4 style={{ margin: "0 0 6px", color: "#2e7d32", fontSize: "16px", fontWeight: "600" }}>
                      {complaint.subject}
                    </h4>
                    <p style={{ margin: "0", fontSize: "12px", color: "#999" }}>
                      {new Date(complaint.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <span
                      style={{
                        padding: "6px 12px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: "600",
                        background:
                          complaint.status === "Open"
                            ? "#fff3cd"
                            : complaint.status === "Resolved"
                            ? "#d4edda"
                            : "#f8d7da",
                        color:
                          complaint.status === "Open"
                            ? "#856404"
                            : complaint.status === "Resolved"
                            ? "#155724"
                            : "#721c24",
                      }}
                    >
                      {complaint.status}
                    </span>
                    <span
                      style={{
                        padding: "6px 12px",
                        borderRadius: "20px",
                        fontSize: "11px",
                        fontWeight: "600",
                        background: "#e3f2fd",
                        color: "#1565c0",
                      }}
                    >
                      {complaint.category}
                    </span>
                  </div>
                </div>

                {/* Message */}
                <p style={{ margin: "12px 0", color: "#333", fontSize: "14px", lineHeight: "1.6" }}>
                  {complaint.message}
                </p>

                {/* Admin Reply */}
                {complaint.adminReply && (
                  <div
                    style={{
                      marginTop: "15px",
                      padding: "15px",
                      background: "#f5f5f5",
                      borderLeft: "4px solid #2e7d32",
                      borderRadius: "4px",
                    }}
                  >
                    <p style={{ margin: "0 0 8px", fontSize: "12px", fontWeight: "600", color: "#2e7d32" }}>
                      👨‍💼 Admin Response:
                    </p>
                    <p style={{ margin: "0", color: "#333", fontSize: "14px" }}>
                      {complaint.adminReply}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ========== USER DASHBOARD ========== */
export const UserDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [myServices, setMyServices] = useState([]);
  const [myServicesLoading, setMyServicesLoading] = useState(false);
  const [myServicesError, setMyServicesError] = useState("");
  const [selectedServiceDetail, setSelectedServiceDetail] = useState(null);
  const [deletingService, setDeletingService] = useState(false);

  const [monthlyData, setMonthlyData] = useState([]);
  const [totalBookings, setTotalBookings] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);

  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [selectedPlantImage, setSelectedPlantImage] = useState(null);
  const [plantScanLoading, setPlantScanLoading] = useState(false);
  const [plantScanError, setPlantScanError] = useState("");
  const [plantScanResult, setPlantScanResult] = useState(null);

  const getDeletedServiceStorageKey = () => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser") || "null");
    const username = String(currentUser?.username || "").trim();
    return username ? `deletedMyServices_${username}` : "deletedMyServices";
  };

  const readDeletedServiceIds = () => {
    try {
      const raw = localStorage.getItem(getDeletedServiceStorageKey()) || "[]";
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map((id) => String(id)) : [];
    } catch {
      return [];
    }
  };

  const markServiceDeletedLocally = (itemId) => {
    const serviceId = String(itemId || "").trim();
    if (!serviceId) return;

    const existing = readDeletedServiceIds();
    if (!existing.includes(serviceId)) {
      localStorage.setItem(
        getDeletedServiceStorageKey(),
        JSON.stringify([...existing, serviceId])
      );
    }

    setMyServices((prev) => prev.filter((row) => String(row.id) !== serviceId));
    setSelectedServiceDetail(null);
  };

  const loadMyServices = useCallback(async () => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser"));
    if (!currentUser?.username) {
      setMyServices([]);
      return;
    }

    setMyServicesLoading(true);
    setMyServicesError("");
    try {
      const response = await apiFetch(
        `/api/orders?username=${encodeURIComponent(currentUser.username)}`
      );
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load my services");
      }

      const normalizeOrderDate = (order) => {
        const raw = order.createdAt || order.updatedAt || order.date || new Date().toISOString();

        if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
          return raw;
        }

        const text = String(raw || "").trim();

        const dmyMatch = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (dmyMatch) {
          const day = Number(dmyMatch[1]);
          const month = Number(dmyMatch[2]) - 1;
          const year = Number(dmyMatch[3]);
          const parsed = new Date(year, month, day);
          if (!Number.isNaN(parsed.getTime())) {
            return parsed;
          }
        }

        const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (isoMatch) {
          const year = Number(isoMatch[1]);
          const month = Number(isoMatch[2]) - 1;
          const day = Number(isoMatch[3]);
          const parsed = new Date(year, month, day);
          if (!Number.isNaN(parsed.getTime())) {
            return parsed;
          }
        }

        const fallback = new Date(text);
        if (!Number.isNaN(fallback.getTime())) {
          return fallback;
        }

        return new Date();
      };

      const parseDurationDays = (value) => {
        const raw = String(value || "").trim().toLowerCase();
        if (!raw) return 0;
        if (raw === "month" || raw === "1 month") return 30;

        const numeric = Number(raw);
        if (!Number.isNaN(numeric) && numeric > 0) return Math.floor(numeric);

        const dayMatch = raw.match(/(\d+)\s*day/);
        if (dayMatch) return Number(dayMatch[1] || 0);

        const weekMatch = raw.match(/(\d+)\s*week/);
        if (weekMatch) return Number(weekMatch[1] || 0) * 7;

        const monthMatch = raw.match(/(\d+)\s*month/);
        if (monthMatch) return Number(monthMatch[1] || 0) * 30;

        return 0;
      };

      const deriveLifecycle = (baseDate, rawDurationDays, rawStatus) => {
        const status = String(rawStatus || "Pending").trim();
        const isCancelled = status === "Cancelled";
        const durationDays = Math.max(0, Number(rawDurationDays || 0));

        if (isCancelled || durationDays === 0) {
          return {
            remainingDays: null,
            isExpired: false,
            isExpiringSoon: false,
            expiryDate: "-",
            status,
            durationDays,
          };
        }

        const expiry = new Date(baseDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
        const expiryBoundary = new Date(expiry);
        expiryBoundary.setHours(23, 59, 59, 999);

        const now = new Date();
        const remainingDays = Math.ceil((expiryBoundary.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
        const isExpired = expiryBoundary.getTime() < now.getTime();

        return {
          remainingDays,
          isExpired,
          isExpiringSoon: remainingDays >= 0 && remainingDays <= 5,
          expiryDate: expiry.toLocaleDateString("en-IN"),
          status: isExpired ? "Completed" : "Active",
          durationDays,
        };
      };

      const rows = [];
      (result.data || []).forEach((order) => {
        const items = Array.isArray(order.items) ? order.items : [];
        items
          .filter((item) => {
            const type = String(item.itemType || "").toLowerCase();
            return type === "package" || type === "service";
          })
          .forEach((item, index) => {
            const orderDate = normalizeOrderDate(order);
            const itemDurationDays = Number(
              item.durationDays || parseDurationDays(item.duration || order.duration || 0)
            ) || 0;
            const lifecycle = deriveLifecycle(orderDate, itemDurationDays, order.status);

            rows.push({
              id: `${order._id || order.orderId}-${index}`,
              orderDbId: order._id || "",
              orderId: order.orderId || `ORD${String(order._id || "").slice(-6)}`,
              service: item.title || "-",
              type: item.itemType || "Service",
              quantity: Number(item.quantity || 1),
              status: lifecycle.status,
              date: orderDate.toLocaleDateString("en-IN"),
              remainingDays: lifecycle.remainingDays,
              isExpiringSoon: lifecycle.isExpiringSoon,
              isExpired: lifecycle.isExpired,
              expiryDate: lifecycle.expiryDate,
              durationDays: lifecycle.durationDays,
              createdAtTs: orderDate.getTime(),
            });
          });
      });

      try {
        const subResponse = await apiFetch(
          `/api/subscriptions?username=${encodeURIComponent(currentUser.username)}`
        );

        let subResult = null;
        try {
          subResult = await subResponse.json();
        } catch {
          subResult = null;
        }

        if (subResponse.ok && subResult?.success) {
          (subResult.data || []).forEach((sub) => {
            rows.push({
              id: sub.subscriptionId || sub._id,
              subscriptionDbId: sub._id || "",
              subscriptionId: sub.subscriptionId || "",
              orderId: sub.subscriptionId || `SUB${String(sub._id || "").slice(-6)}`,
              service: sub.title || sub.packageName || "Package",
              type: sub.itemType || "Package",
              quantity: 1,
              status: sub.status || "Active",
              date: sub.startDate
                ? new Date(sub.startDate).toLocaleDateString("en-IN")
                : "-",
              remainingDays:
                sub.remainingDays === null || sub.remainingDays === undefined
                  ? null
                  : Number(sub.remainingDays),
              isExpiringSoon: Boolean(sub.isExpiringSoon),
              isExpired: Boolean(sub.isExpired),
              expiryDate: sub.endDate
                ? new Date(sub.endDate).toLocaleDateString("en-IN")
                : "-",
              durationDays: Number(sub.durationDays || 0),
              createdAtTs: new Date(sub.createdAt || sub.startDate || Date.now()).getTime(),
            });
          });
        }
      } catch {
        // Keep orders-based data visible even if subscriptions API fails.
      }

      let assignedStaffByTask = {};
      try {
        const staffResponse = await apiFetch(`/api/staff`);
        const staffResult = await staffResponse.json();
        if (staffResponse.ok && staffResult?.success) {
          (staffResult.data || []).forEach((staff) => {
            const assignedTaskValue = String(staff.assignedTask || "").trim();
            if (!assignedTaskValue) return;

            assignedTaskValue
              .split(",")
              .map((task) => task.trim())
              .filter(Boolean)
              .forEach((taskId) => {
                assignedStaffByTask[taskId] = staff.name || staff.username || "Assigned";
              });
          });
        }
      } catch {
        assignedStaffByTask = {};
      }

      rows.sort((a, b) => {
        const aIsPackage = String(a.type || "").toLowerCase() === "package" ? 1 : 0;
        const bIsPackage = String(b.type || "").toLowerCase() === "package" ? 1 : 0;

        if (aIsPackage !== bIsPackage) {
          return bIsPackage - aIsPackage;
        }

        return Number(b.createdAtTs || 0) - Number(a.createdAtTs || 0);
      });

      const deletedIds = new Set(readDeletedServiceIds());
      const visibleRows = rows
        .filter((row) => !deletedIds.has(String(row.id)))
        .map((row) => ({
          ...row,
          assignedStaff: assignedStaffByTask[row.orderId] || "Will be assigned soon",
        }));

      setMyServices(visibleRows);

      // Set overall totals for Overview cards
      const amountTotal = (result.data || []).reduce(
        (sum, order) => sum + (Number(order.amount) || 0),
        0
      );

      const bookingsCount = (result.data || []).length;

      const parseOrderDate = (order) => normalizeOrderDate(order);

      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthlyStatsMap = months.reduce((map, name) => {
        map[name] = { name, bookings: 0, spending: 0 };
        return map;
      }, {});

      (result.data || []).forEach((order) => {
        const dt = parseOrderDate(order);
        const monthName = dt.toLocaleString("en-US", { month: "short" });
        if (!monthlyStatsMap[monthName]) {
          monthlyStatsMap[monthName] = { name: monthName, bookings: 0, spending: 0 };
        }

        monthlyStatsMap[monthName].bookings += 1;
        monthlyStatsMap[monthName].spending += Number(order.amount || 0);
      });

      const monthlyStats = months.map((name) => monthlyStatsMap[name] || { name, bookings: 0, spending: 0 });

      setTotalBookings(bookingsCount);
      setTotalSpent(amountTotal);
      setMonthlyData(monthlyStats);

    } catch (err) {
      setMyServicesError(err.message || "Unable to load my services");
      setMyServices([]);
      setTotalBookings(0);
      setTotalSpent(0);
      setMonthlyData([]);
    } finally {
      setMyServicesLoading(false);
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser"));
    if (!currentUser?.username) {
      setNotifications([]);
      return;
    }

    setNotificationsLoading(true);
    try {
      const response = await apiFetch(`/api/notifications?username=${encodeURIComponent(currentUser.username)}`);
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load notifications");
      }

      setNotifications(result.data || []);
    } catch (err) {
      console.error("Notifications load error:", err);
      setNotifications([]);
    } finally {
      setNotificationsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyServices();
  }, [loadMyServices]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const activePlans = myServices.filter(
    (item) => ["Completed", "Active"].includes(String(item.status || "")) && !item.isExpired
  ).length;
  const expiringSoonCount = myServices.filter(
    (item) => item.isExpiringSoon && !item.isExpired
  ).length;

  const spendingTotal = totalSpent || 0;

  const formatCountdown = (item) => {
    if (item.remainingDays === null) return "-";
    if (item.isExpired) return "Expired";
    if (item.remainingDays === 0) return "Expires today";
    return `${item.remainingDays} day(s) left`;
  };

  const shouldShowRenew = (item) => {
    const days = Number(item?.remainingDays);
    return [5, 3, 1].includes(days) && !item?.isExpired;
  };

  const goToRenewPage = (item) => {
    const isPackage = String(item?.type || "").toLowerCase() === "package";
    navigate(isPackage ? "/user/packages" : "/user/services");
  };

  const handlePlantImageChange = (event) => {
    const file = event?.target?.files?.[0] || null;
    setSelectedPlantImage(file);
    setPlantScanError("");
  };

  const handlePlantHealthScan = async () => {
    if (!selectedPlantImage) {
      setPlantScanError("Please choose a plant image first.");
      return;
    }

    const accessToken = localStorage.getItem("accessToken") || localStorage.getItem("refreshToken") || "";
    if (!accessToken) {
      setPlantScanError("Please login again. Access token is missing.");
      return;
    }

    try {
      setPlantScanLoading(true);
      setPlantScanError("");

      const formData = new FormData();
      formData.append("plantImage", selectedPlantImage);

      const response = await apiFetch(`/api/plant-health/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!response) {
        throw new Error("Session expired. Please login again.");
      }

      const result = await response.json().catch(() => null);
      
      if (!response.ok) {
        const errorMsg = result?.message || `Server error: ${response.status}`;
        throw new Error(errorMsg);
      }

      if (!result?.success) {
        throw new Error(result?.message || "Unable to analyze plant image");
      }

      if (!result.data) {
        throw new Error("No analysis data received from server");
      }

      // Verify required fields are present
      const { plantName, disease } = result.data;
      if (!plantName || plantName === "Plant detected (name not available)") {
        console.warn("Plant name extraction issue - using fallback data");
      }
      if (!disease || disease === "No disease data available") {
        console.warn("Disease data not found - plant may be healthy");
      }

      setPlantScanResult(result.data);
    } catch (err) {
      const errorMsg = err.message || "Unable to analyze plant image";
      setPlantScanError(errorMsg);
      setPlantScanResult(null);
      console.error("[Plant Health Error]", errorMsg);
    } finally {
      setPlantScanLoading(false);
    }
  };

  const handleDeleteService = async (item) => {
    if (!item) return;

    const confirmationText =
      item.type === "Package"
        ? "Are you sure you want to delete this package entry?"
        : "Are you sure you want to delete this service entry?";

    if (!window.confirm(confirmationText)) {
      return;
    }

    try {
      setDeletingService(true);

      const isPackage = String(item.type || "").toLowerCase() === "package";
      const endpoint = isPackage
        ? `${API_BASE}/subscriptions/${item.subscriptionDbId || item.subscriptionId || item.orderId}`
        : `${API_BASE}/orders/${item.orderDbId || String(item.id || "").split("-")[0]}`;

      const response = await fetch(endpoint, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      let result = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to delete service");
      }

      markServiceDeletedLocally(item.id);
      alert("Service deleted successfully!");
    } catch (err) {
      // Fallback: even if backend is unavailable, hide deleted item locally.
      markServiceDeletedLocally(item.id);
      alert("Deleted locally. It will stay removed on this device.");
    } finally {
      setDeletingService(false);
    }
  };

  const cardStyle = {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    textAlign: "center",
    minWidth: "200px",
    flex: "1 1 220px",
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
      <div
        style={{
          background: "#ffffff",
          borderRadius: "12px",
          padding: "18px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          marginBottom: "20px",
          maxWidth: "860px",
        }}
      >
        <h3 style={{ marginBottom: "10px", color: "#2e7d32", fontSize: "34px" }}>Plant Health Scanner</h3>
        <p style={{ margin: "0 0 12px", color: "#5c6b63", fontSize: "14px" }}>
          Upload plant photo and get instant AI health details.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
          <input type="file" accept="image/*" onChange={handlePlantImageChange} />

          <button
            type="button"
            onClick={handlePlantHealthScan}
            disabled={plantScanLoading}
            style={{
              borderRadius: "8px",
              border: "none",
              background: plantScanLoading ? "#90a4ae" : "#2e7d32",
              color: "#fff",
              padding: "10px 18px",
              fontWeight: "600",
              cursor: plantScanLoading ? "not-allowed" : "pointer",
            }}
          >
            {plantScanLoading ? "Analyzing..." : "Analyze Plant"}
          </button>
        </div>

        {selectedPlantImage && (
          <p style={{ marginTop: "10px", marginBottom: "0", color: "#555" }}>
            Selected: {selectedPlantImage.name}
          </p>
        )}

        {plantScanError && (
          <p
            style={{
              marginTop: "12px",
              background: "#f8d7da",
              color: "#842029",
              borderRadius: "8px",
              padding: "10px",
            }}
          >
            {plantScanError}
          </p>
        )}

        {plantScanResult && (
          <div
            style={{
              marginTop: "16px",
              border: "1px solid #e0e0e0",
              borderRadius: "10px",
              padding: "14px",
              background: "#f8fff9",
            }}
          >
            <h4 style={{ marginBottom: "12px", color: "#1b5e20" }}>AI Result</h4>

            {plantScanResult?.imageUrl && (
              <img
                src={plantScanResult.imageUrl}
                alt="Uploaded Plant"
                style={{
                  width: "140px",
                  maxWidth: "100%",
                  borderRadius: "8px",
                  marginBottom: "12px",
                  border: "1px solid #d8d8d8",
                }}
              />
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "10px",
              }}
            >
              <p style={{ margin: 0 }}><strong>Plant Name:</strong> {plantScanResult.plantName || "N/A"}</p>
              <p style={{ margin: 0 }}><strong>Probability:</strong> {plantScanResult.probability || "N/A"}</p>
              <p style={{ margin: 0 }}><strong>Health Status:</strong> {plantScanResult.healthStatus || "N/A"}</p>
              <p style={{ margin: 0 }}><strong>Health Probability:</strong> {plantScanResult.healthProbability || "N/A"}</p>
              <p style={{ margin: 0, fontSize: "12px", color: plantScanResult.confidence?.includes("High") ? "#2e7d32" : "#ff8c00" }}>
                <strong>Confidence:</strong> {plantScanResult.confidence || "Standard"}
              </p>
              <p style={{ margin: 0 }}><strong>Water Info:</strong> {plantScanResult.waterInfo || "N/A"}</p>
              <p style={{ margin: 0 }}><strong>Disease/Health:</strong> {plantScanResult.disease || "N/A"}</p>
              <p style={{ margin: 0 }}><strong>Disease Probability:</strong> {plantScanResult.diseaseProbability || "N/A"}</p>
              {plantScanResult.diseaseScientific && (
                <p style={{ margin: 0, fontSize: "12px", color: "#555" }}>
                  <em>Scientific: {plantScanResult.diseaseScientific}</em>
                </p>
              )}
              <p style={{ gridColumn: "1 / -1", margin: 0 }}>
                <strong>Health Suggestion:</strong> {plantScanResult.healthSuggestion || "N/A"}
              </p>
            </div>
          </div>
        )}
      </div>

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
              display: "flex",
              flexWrap: "wrap",
              gap: "20px",
              justifyContent: "space-between",
            }}
          >
            <div style={cardStyle}>
              <p>Total Bookings</p>
              <h3>{totalBookings}</h3>
            </div>
            <div style={cardStyle}>
              <p>Total Spent</p>
              <h3>₹ {spendingTotal}</h3>
            </div>
            <div style={cardStyle}>
              <p>Upcoming Services</p>
              <h3>{expiringSoonCount}</h3>
            </div>
            <div style={cardStyle}>
              <p>Active Plans</p>
              <h3>{activePlans}</h3>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", marginTop: "40px" }}>
            <div style={{ flex: "1 1 48%", minWidth: "320px", background: "#fff", padding: "20px", borderRadius: "12px" }}>
              <h3>Booking Statistics</h3>
              {monthlyData.length === 0 ? (
                <p>No booking data to display yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="bookings" fill="#2e7d32" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div style={{ flex: "1 1 48%", minWidth: "320px", background: "#fff", padding: "20px", borderRadius: "12px" }}>
              <h3>Spending Overview</h3>
              {monthlyData.length === 0 ? (
                <p>No spending data to display yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="spending" stroke="#ff9800" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === "services" && (
        <>
          <h3 style={{ marginBottom: "20px", color: "#2e7d32" }}>🌿 My Services & Packages</h3>
          {myServicesLoading && <p>Loading your services...</p>}
          {myServicesError && <p style={{ color: "#dc3545", padding: "10px", background: "#f8d7da", borderRadius: "8px" }}>{myServicesError}</p>}
          {!myServicesLoading && !myServicesError && myServices.length === 0 && (
            <p style={{ textAlign: "center", padding: "40px", color: "#777" }}>No services or packages found. Start by purchasing a package!</p>
          )}

          {!myServicesLoading && !myServicesError && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))", gap: "20px" }}>
              {myServices.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: "#ffffff",
                    padding: "20px",
                    borderRadius: "12px",
                    boxShadow: "0 6px 15px rgba(0,0,0,0.1)",
                    border: item.isExpired ? "2px solid #dc3545" : item.isExpiringSoon ? "2px solid #ff9800" : "2px solid #e8f5e9",
                    transition: "transform 0.2s",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
                  onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                    <h4 style={{ margin: 0, color: "#2e7d32", fontSize: "18px" }}>{item.service}</h4>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: "bold",
                        color: "#fff",
                        background: item.status === "Active" ? "#4caf50" : item.status === "Completed" ? "#2196f3" : "#9e9e9e",
                      }}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "15px" }}>
                    <div>
                      <strong>Type:</strong> {item.type}
                    </div>
                    <div>
                      <strong>Purchase Date:</strong> {item.date}
                    </div>
                    <div>
                      <strong>Expiry Date:</strong> {item.expiryDate}
                    </div>
                    <div>
                      <strong>Order ID:</strong> {item.orderId}
                    </div>
                    <div>
                      <strong>Assigned Staff:</strong> {item.assignedStaff}
                    </div>
                  </div>

                  <div style={{ marginBottom: "15px", padding: "10px", background: item.isExpiringSoon ? "#fff3cd" : "#f0f8ff", borderRadius: "8px" }}>
                    <p style={{ margin: 0, color: item.remainingDays !== null && item.remainingDays <= 5 && item.remainingDays >= 0 ? "#c62828" : "#333", fontWeight: "bold" }}>
                      ⏳ {formatCountdown(item)}
                    </p>
                    {item.remainingDays !== null && item.remainingDays > 0 && item.remainingDays <= 5 && (
                      <p style={{ margin: "5px 0 0 0", color: "#c62828", fontWeight: 700, fontSize: "14px" }}>
                        ⚠️ Expiring soon! Renew now to avoid interruption.
                      </p>
                    )}
                    {item.isExpired && (
                      <p style={{ margin: "5px 0 0 0", color: "#dc3545", fontWeight: 700, fontSize: "14px" }}>
                        ❌ Expired. Renew to continue services.
                      </p>
                    )}
                  </div>

                  <button
                    style={{
                      width: "100%",
                      padding: "10px",
                      background: "#2e7d32",
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "bold",
                      transition: "background 0.3s",
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#1b5e20"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "#2e7d32"}
                    onClick={() => setSelectedServiceDetail(item)}
                  >
                    View Details
                  </button>

                  {shouldShowRenew(item) && (
                    <button
                      style={{
                        width: "100%",
                        padding: "10px",
                        marginTop: "10px",
                        background: "#ff9800",
                        color: "#fff",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                      onClick={() => goToRenewPage(item)}
                    >
                      Renew Now
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {selectedServiceDetail && (
            <div
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px",
                zIndex: 1100,
              }}
            >
              <div
                style={{
                  width: "100%",
                  maxWidth: "520px",
                  background: "#fff",
                  borderRadius: "12px",
                  padding: "22px",
                  boxShadow: "0 12px 30px rgba(0,0,0,0.2)",
                }}
              >
                <h4 style={{ margin: "0 0 14px", color: "#2e7d32" }}>Service Details</h4>
                <p style={{ margin: "6px 0" }}><strong>Service:</strong> {selectedServiceDetail.service}</p>
                <p style={{ margin: "6px 0" }}><strong>Type:</strong> {selectedServiceDetail.type}</p>
                <p style={{ margin: "6px 0" }}><strong>Purchase Date:</strong> {selectedServiceDetail.date}</p>
                <p style={{ margin: "6px 0" }}><strong>Expiry Date:</strong> {selectedServiceDetail.expiryDate}</p>
                <p style={{ margin: "6px 0" }}><strong>Status:</strong> {selectedServiceDetail.status}</p>
                <p style={{ margin: "6px 0" }}><strong>Order ID:</strong> {selectedServiceDetail.orderId}</p>
                <p style={{ margin: "6px 0" }}><strong>Assigned Staff:</strong> {selectedServiceDetail.assignedStaff}</p>
                <p style={{ margin: "6px 0 16px" }}><strong>Countdown:</strong> {formatCountdown(selectedServiceDetail)}</p>

                {shouldShowRenew(selectedServiceDetail) && (
                  <button
                    type="button"
                    onClick={() => goToRenewPage(selectedServiceDetail)}
                    style={{
                      width: "100%",
                      marginBottom: "14px",
                      padding: "10px 14px",
                      border: "none",
                      background: "#ff9800",
                      color: "#fff",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: 700,
                    }}
                  >
                    Renew Now
                  </button>
                )}

                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedServiceDetail(null)}
                    style={{
                      padding: "9px 14px",
                      border: "1px solid #ccc",
                      background: "#fff",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                    disabled={deletingService}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteService(selectedServiceDetail)}
                    style={{
                      padding: "9px 14px",
                      border: "none",
                      background: deletingService ? "#9ca3af" : "#dc3545",
                      color: "#fff",
                      borderRadius: "8px",
                      cursor: deletingService ? "not-allowed" : "pointer",
                      fontWeight: 600,
                    }}
                    disabled={deletingService}
                  >
                    {deletingService ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === "notifications" && (
        <>
          <h3 style={{ marginBottom: "20px", color: "#2e7d32" }}>🔔 Notifications</h3>
          {notificationsLoading && <p>Loading notifications...</p>}
          {!notificationsLoading && notifications.length === 0 && (
            <p style={{ textAlign: "center", padding: "40px", color: "#777" }}>No notifications yet. Stay tuned for updates!</p>
          )}
          {!notificationsLoading && notifications.map((note, index) => (
            <div
              key={note._id || index}
              style={{
                background: note.isRead ? "#f0f0f0" : "#e8f5e9",
                padding: "15px",
                marginBottom: "10px",
                borderRadius: "8px",
                borderLeft: "4px solid #2e7d32",
                cursor: "pointer",
              }}
              onClick={async () => {
                if (!note.isRead) {
                  try {
                    await apiFetch(`/api/notifications/${note._id}`, {
                      method: "PUT",
                    });
                    // Update local state
                    setNotifications(prev => prev.map(n => n._id === note._id ? { ...n, isRead: true } : n));
                  } catch (err) {
                    console.error("Mark as read error:", err);
                  }
                }
              }}
            >
              <h5 style={{ margin: "0 0 5px 0", color: "#2e7d32" }}>{note.title}</h5>
              <p style={{ margin: 0, color: "#555" }}>{note.message}</p>
              <small style={{ color: "#777" }}>
                {new Date(note.createdAt).toLocaleString("en-IN")}
              </small>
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
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loadingImg, setLoadingImg] = useState(false);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("gardenUser"));
    if (storedUser) {
      setUser(storedUser);
      setFormData(storedUser);
    }
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setLoadingImg(true);
    const reader = new FileReader();
    reader.onload = () => {
      const updatedUser = { ...user, profileImage: reader.result };
      localStorage.setItem("gardenUser", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setFormData(updatedUser);
      setLoadingImg(false);
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    localStorage.setItem("gardenUser", JSON.stringify(formData));
    setUser(formData);
    setIsEditing(false);
    alert("Profile updated successfully!");
  };

  if (!user) return <p style={{ textAlign: "center", padding: "40px" }}>Loading...</p>;

  return (
    <div style={{ padding: "30px", background: "#f4f7f6", minHeight: "100vh" }}>
      <h2 style={{ marginBottom: "30px", color: "#2e7d32", fontSize: "28px", fontWeight: "700" }}>
        👤 My Profile
      </h2>

      <div
        style={{
          maxWidth: "600px",
          margin: "0 auto",
          background: "#ffffff",
          borderRadius: "12px",
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.1)",
          overflow: "hidden",
        }}
      >
        {/* Profile Header Section */}
        <div
          style={{
            background: "linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)",
            padding: "40px 30px",
            textAlign: "center",
            color: "#fff",
          }}
        >
          <div style={{ position: "relative", display: "inline-block", marginBottom: "20px" }}>
            <img
              src={formData.profileImage || "https://via.placeholder.com/150?text=Profile"}
              alt="Profile"
              style={{
                width: "150px",
                height: "150px",
                borderRadius: "50%",
                border: "4px solid #fff",
                objectFit: "cover",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
              }}
            />
            <label
              style={{
                position: "absolute",
                bottom: "10px",
                right: "10px",
                background: "#ff9800",
                borderRadius: "50%",
                width: "40px",
                height: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                fontSize: "18px",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
              }}
              title="Upload new profile picture"
            >
              📷
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={loadingImg}
                style={{ display: "none" }}
              />
            </label>
          </div>
          <h3 style={{ margin: "15px 0 5px", fontSize: "24px", fontWeight: "700" }}>
            {formData.name || "User"}
          </h3>
          <p style={{ margin: "0", fontSize: "14px", opacity: "0.9" }}>
            @{formData.username || "username"}
          </p>
        </div>

        {/* Profile Content Section */}
        <div style={{ padding: "40px 30px" }}>
          {/* Name Field */}
          <div style={{ marginBottom: "25px" }}>
            <label style={{ display: "block", marginBottom: "8px", color: "#2e7d32", fontWeight: "600", fontSize: "14px" }}>
              Full Name
            </label>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={formData.name || ""}
                onChange={handleInputChange}
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "2px solid #2e7d32",
                  borderRadius: "6px",
                  fontSize: "15px",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                }}
              />
            ) : (
              <div
                style={{
                  padding: "12px",
                  background: "#f5f5f5",
                  borderRadius: "6px",
                  color: "#333",
                  fontSize: "15px",
                }}
              >
                {formData.name || "Not provided"}
              </div>
            )}
          </div>

          {/* Email Field */}
          <div style={{ marginBottom: "25px" }}>
            <label style={{ display: "block", marginBottom: "8px", color: "#2e7d32", fontWeight: "600", fontSize: "14px" }}>
              Email Address
            </label>
            {isEditing ? (
              <input
                type="email"
                name="email"
                value={formData.email || ""}
                onChange={handleInputChange}
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "2px solid #2e7d32",
                  borderRadius: "6px",
                  fontSize: "15px",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                }}
              />
            ) : (
              <div
                style={{
                  padding: "12px",
                  background: "#f5f5f5",
                  borderRadius: "6px",
                  color: "#333",
                  fontSize: "15px",
                }}
              >
                {formData.email || "Not provided"}
              </div>
            )}
          </div>

          {/* Phone Field */}
          <div style={{ marginBottom: "25px" }}>
            <label style={{ display: "block", marginBottom: "8px", color: "#2e7d32", fontWeight: "600", fontSize: "14px" }}>
              Phone Number
            </label>
            {isEditing ? (
              <input
                type="tel"
                name="phone"
                value={formData.phone || ""}
                onChange={handleInputChange}
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "2px solid #2e7d32",
                  borderRadius: "6px",
                  fontSize: "15px",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                }}
              />
            ) : (
              <div
                style={{
                  padding: "12px",
                  background: "#f5f5f5",
                  borderRadius: "6px",
                  color: "#333",
                  fontSize: "15px",
                }}
              >
                {formData.phone || "Not provided"}
              </div>
            )}
          </div>

          {/* Username Field (Read-only) */}
          <div style={{ marginBottom: "30px" }}>
            <label style={{ display: "block", marginBottom: "8px", color: "#2e7d32", fontWeight: "600", fontSize: "14px" }}>
              Username
            </label>
            <div
              style={{
                padding: "12px",
                background: "#f5f5f5",
                borderRadius: "6px",
                color: "#666",
                fontSize: "15px",
                fontStyle: "italic",
              }}
            >
              {formData.username}
            </div>
            <p style={{ marginTop: "6px", fontSize: "12px", color: "#999" }}>
              Username cannot be changed
            </p>
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
            {isEditing ? (
              <>
                <button
                  onClick={() => {
                    setFormData(user);
                    setIsEditing(false);
                  }}
                  style={{
                    padding: "12px 24px",
                    borderRadius: "6px",
                    border: "2px solid #ddd",
                    background: "#fff",
                    color: "#333",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "15px",
                    transition: "all 0.3s",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = "#f5f5f5";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = "#fff";
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  style={{
                    padding: "12px 24px",
                    borderRadius: "6px",
                    border: "none",
                    background: "#2e7d32",
                    color: "#fff",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "15px",
                    transition: "all 0.3s",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = "#1b5e20";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = "#2e7d32";
                  }}
                >
                  Save Changes
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                style={{
                  padding: "12px 24px",
                  borderRadius: "6px",
                  border: "none",
                  background: "#2e7d32",
                  color: "#fff",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "15px",
                  transition: "all 0.3s",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#1b5e20";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#2e7d32";
                }}
              >
                ✏️ Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Additional Info Card */}
      <div
        style={{
          maxWidth: "600px",
          margin: "30px auto 0",
          background: "#ffffff",
          borderRadius: "12px",
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.1)",
          padding: "25px",
        }}
      >
        <h4 style={{ margin: "0 0 15px", color: "#2e7d32", fontSize: "18px", fontWeight: "600" }}>
          ℹ️ Account Information
        </h4>
        <p style={{ margin: "10px 0", fontSize: "14px", color: "#666" }}>
          <strong>Role:</strong> <span style={{ color: "#2e7d32", fontWeight: "600" }}>User</span>
        </p>
        <p style={{ margin: "10px 0", fontSize: "14px", color: "#666" }}>
          <strong>Account Status:</strong> <span style={{ color: "#4caf50", fontWeight: "600" }}>Active</span>
        </p>
        <p style={{ margin: "10px 0", fontSize: "14px", color: "#666" }}>
          <strong>Member Since:</strong> <span>{new Date().toLocaleDateString("en-IN")}</span>
        </p>
      </div>
    </div>
  );
};

/* ========== USER LAYOUT (UPDATED TO ROW NAVIGATION) ========== */

/* ========== USER LAYOUT (UPDATED) ========== */
export const UserLayout = () => {
  const location = useLocation();
  const { currentUser, logout } = useAuth();
  const user = currentUser || JSON.parse(localStorage.getItem("gardenUser")) || null;
  const [notifications, setNotifications] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  const getCartCount = useCallback(() => {
    const items = readCartItems();
    return items.reduce((sum, item) => sum + Math.max(1, Number(item.quantity || 1)), 0);
  }, []);

  const getWishlistCount = useCallback(() => {
    const items = readWishlistItems();
    return items.length;
  }, []);

  const refreshCounts = useCallback(async () => {
    const user = getSavedUser();
    if (user && user.username) {
      // Try server fetch first for robustness
      try {
        const cartRes = await apiFetch("/api/user/cart");
        const wishlistRes = await apiFetch("/api/user/wishlist");

        if (cartRes.ok && wishlistRes.ok) {
          const cartData = await cartRes.json();
          const wishlistData = await wishlistRes.json();

          if (cartData.success && wishlistData.success) {
            setCartCount((cartData.data || []).reduce((sum, item) => sum + Math.max(1, Number(item.quantity || 1)), 0));
            setWishlistCount((wishlistData.data || []).length);
            return;
          }
        }
      } catch (err) {
        // server might be unavailable; keep fallback local storage behavior
      }
    }

    // Fallback to local storage (user-specific key supports per-user data)
    setCartCount(getCartCount());
    setWishlistCount(getWishlistCount());
  }, [getCartCount, getWishlistCount]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNotifications((prev) => [
        ...prev,
        { id: Date.now(), message: "🌿 New service update received!" },
      ]);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    refreshCounts();

    const onStorage = (event) => {
      if (!event.key || event.key.startsWith("gardenCart")) {
        refreshCounts();
      }
      if (!event.key || event.key.startsWith("wishlist")) {
        refreshCounts();
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("cartUpdated", refreshCounts);
    window.addEventListener("wishlistUpdated", refreshCounts);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("cartUpdated", refreshCounts);
      window.removeEventListener("wishlistUpdated", refreshCounts);
    };
  }, [refreshCounts, location.pathname]);

  const isActive = (path) => location.pathname === path;

  const navLinkBase = {
    position: "relative",
    fontSize: "15px",
    fontWeight: "600",
    padding: "6px 10px",
    color: "#0f5132",
    textDecoration: "none",
    transition: "0.3s",
    whiteSpace: "nowrap",
  };

  const activeNavLink = {
    color: "#348E38",
    borderBottom: "3px solid #348E38",
    paddingBottom: "6px",
  };

  return (
    <div className="layout-row">
      <Topbar />

      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 1020,
          backgroundColor: "#ffffff",
          padding: "15px 0",
          borderBottom: "1px solid #e5e5e5",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
        }}
      >
        <div
          style={{
            width: "100%",
            padding: "0 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "18px",
          }}
        >
          <Link
            to="/user"
            style={{
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              minWidth: "fit-content",
            }}
          >
            <img
              src="/img/bloom.JPG"
              alt="Logo"
              style={{ height: "55px", borderRadius: "4px" }}
            />

            <h1
              style={{
                margin: "0 0 0 8px",
                fontSize: "38px",
                fontWeight: "700",
                color: "#0f5132",
                letterSpacing: "1px",
                lineHeight: 1,
              }}
            >
              Bloom Heaven
            </h1>
          </Link>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              overflowX: "auto",
              paddingBottom: "4px",
              marginLeft: "auto",
            }}
          >
            <Link
              to="/user"
              style={isActive("/user") ? { ...navLinkBase, ...activeNavLink } : navLinkBase}
            >
              Home
            </Link>

            <Link
              to="/user/bookings"
              style={isActive("/user/bookings") ? { ...navLinkBase, ...activeNavLink } : navLinkBase}
            >
              My Bookings
            </Link>

            <Link
              to="/user/packages"
              style={isActive("/user/packages") ? { ...navLinkBase, ...activeNavLink } : navLinkBase}
            >
              Packages
            </Link>

            <Link
              to="/user/plantation"
              style={isActive("/user/plantation") ? { ...navLinkBase, ...activeNavLink } : navLinkBase}
            >
              Plantation
            </Link>

            <Link
              to="/user/services"
              style={isActive("/user/services") ? { ...navLinkBase, ...activeNavLink } : navLinkBase}
            >
              Services
            </Link>

            <Link
              to="/user/wishlist"
              style={{
                ...(isActive("/user/wishlist") ? { ...navLinkBase, ...activeNavLink } : navLinkBase),
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <span>❤️</span>
              <span>Wishlist</span>
              {wishlistCount > 0 && (
                <span
                  style={{
                    minWidth: "20px",
                    height: "20px",
                    borderRadius: "999px",
                    background: "#dc3545",
                    color: "#fff",
                    fontSize: "12px",
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 6px",
                  }}
                >
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/user/payments"
              style={isActive("/user/payments") ? { ...navLinkBase, ...activeNavLink } : navLinkBase}
            >
              Payments
            </Link>

            <Link
              to="/user/support"
              style={isActive("/user/support") ? { ...navLinkBase, ...activeNavLink } : navLinkBase}
            >
              Support
            </Link>

            <Link
              to="/user/cart"
              style={
                isActive("/user/cart")
                  ? { ...navLinkBase, ...activeNavLink, display: "flex", alignItems: "center", gap: "6px" }
                  : { ...navLinkBase, display: "flex", alignItems: "center", gap: "6px" }
              }
              title="Cart"
            >
              <span style={{ fontSize: "18px", lineHeight: 1 }}>🛒</span>
              <span
                style={{
                  minWidth: "20px",
                  height: "20px",
                  borderRadius: "999px",
                  background: "#198754",
                  color: "#fff",
                  fontSize: "12px",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 6px",
                }}
              >
                {cartCount}
              </span>
            </Link>

            <Link
              to="/user/profile"
              style={{
                marginLeft: "10px",
                textDecoration: "none",
                color: "#0f5132",
                fontWeight: "600",
                minWidth: "fit-content",
              }}
            >
              👤 {user?.name || user?.username || "User"}
            </Link>

            <button
              onClick={() => {
                logout();
                localStorage.removeItem("gardenUser");
                window.location.href = "/login";
              }}
              style={{
                borderRadius: "4px",
                padding: "10px 18px",
                backgroundColor: "#0f5132",
                color: "#ffffff",
                fontWeight: "700",
                border: "none",
                minWidth: "fit-content",
              }}
            >
              Logout
            </button>
          </div>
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

      <Footer />
    </div>
  );
};

export default UserLayout;