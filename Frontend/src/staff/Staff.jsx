// src/Staff.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { API_BASE } from "../utils/apiBase";
import "./Staff.css";
import CountUp from "react-countup";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import CommonTable from "../components/CommonTable";

/* =========================
   LocalStorage Keys
   ========================= */
const LS_KEYS = {
  staffAuth: "staff",
  profile: "staffProfile",
  tasks: "staffTasks",
  orders: "staffOrders",
  chat: "staffAdminChat", // Admin panel can read/write the same key for chat
};

/* =========================
   Helpers
   ========================= */
const safeParse = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const isoDate = () => new Date().toISOString().slice(0, 10);

const getImageUrlFromProfile = (imagePath) => {
  if (!imagePath) return "";

  const trimmed = String(imagePath).trim();

  // Already absolute URL
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  // If backend path includes /uploads, serve it from origin
  if (trimmed.startsWith("/")) {
    return `${window.location.origin}${trimmed}`;
  }

  // Relative path fallback
  return `${window.location.origin}/${trimmed}`;
};

const formatDuration = (ms = 0) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
};

const statusToPillClass = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "completed") return "pill pill--success";
  if (s === "in progress") return "pill pill--info";
  if (s === "accepted") return "pill pill--accent";
  if (s === "new" || s === "pending") return "pill pill--warn";
  return "pill";
};

// Fetch staff-assigned bookings for the staff user dashboard
const normalizeBookingStatusToTaskStatus = (bookingStatus) => {
  const normalized = String(bookingStatus || "").toLowerCase().trim();
  if (normalized === "pending") return "New";
  if (normalized === "confirmed" || normalized === "approved") return "Accepted";
  if (normalized === "in progress" || normalized === "active") return "In Progress";
  if (normalized === "completed") return "Completed";
  if (normalized === "cancelled" || normalized === "canceled") return "Cancelled";
  return "New";
};

const loadStaffWork = async (
  staffUsername,
  staffName = "Staff",
  staffId = "",
  staffEmail = "",
  accessToken = ""
) => {
  if (!staffUsername && !staffId && !staffName && !staffEmail) return { orders: [], tasks: [] };

  const fallbackToken =
    accessToken ||
    (typeof window !== "undefined" ? String(localStorage.getItem("accessToken") || "") : "");

  const authHeaders = {
    "Content-Type": "application/json",
    ...(fallbackToken ? { Authorization: `Bearer ${fallbackToken}` } : {}),
  };

  try {
    let assignedBookings = [];
    if (staffUsername) {
      try {
        const response = await fetch(
          `${API_BASE}/bookings/staff/${encodeURIComponent(staffUsername)}`,
          { headers: authHeaders }
        );
        const json = await response.json();

        if (response.ok && json?.success) {
          assignedBookings = Array.isArray(json.data) ? json.data : [];
        } else {
          console.warn("Failed to fetch staff assigned bookings", json);
        }
      } catch (bookingErr) {
        console.warn("Error while fetching staff bookings", bookingErr);
      }
    }

    let assignedOrdersRaw = [];
    try {
      const params = new URLSearchParams();
      const normalizedStaffId = String(staffId || "").trim();
      const normalizedUsername = String(staffUsername || "").trim();
      const normalizedName = String(staffName || "").trim();
      const normalizedEmail = String(staffEmail || "").trim().toLowerCase();

      if (normalizedUsername) {
        params.set("assignedStaffUsername", normalizedUsername);
      } else if (normalizedEmail) {
        params.set("assignedStaffEmail", normalizedEmail);
      } else if (normalizedName) {
        params.set("assignedStaff", normalizedName);
      } else if (normalizedStaffId) {
        params.set("assignedStaffId", normalizedStaffId);
      }

      const queryString = params.toString();
      const ordersUrl = queryString ? `${API_BASE}/orders?${queryString}` : `${API_BASE}/orders`;

      const filterAssignedOrders = (allOrders = []) => {
        const normalizedUsernameLower = normalizedUsername.toLowerCase();
        const normalizedNameLower = normalizedName.toLowerCase();

        return allOrders.filter((order) => {
          const assignedStaffId = String(order.assignedStaffId || "").trim();
          const assignedStaffUsername = String(order.assignedStaffUsername || "").trim().toLowerCase();
          const assignedStaffEmail = String(order.assignedStaffEmail || "").trim().toLowerCase();
          const assignedStaffName = String(order.assignedStaff || "").trim().toLowerCase();

          if (normalizedStaffId && assignedStaffId && assignedStaffId === normalizedStaffId) {
            return true;
          }

          if (normalizedUsernameLower && assignedStaffUsername === normalizedUsernameLower) {
            return true;
          }
          if (normalizedEmail && assignedStaffEmail === normalizedEmail) {
            return true;
          }

          if (!assignedStaffName) {
            return false;
          }

          return (
            (normalizedUsernameLower && assignedStaffName === normalizedUsernameLower) ||
            (normalizedNameLower && assignedStaffName === normalizedNameLower) ||
            (normalizedUsernameLower && assignedStaffName.includes(normalizedUsernameLower)) ||
            (normalizedNameLower && assignedStaffName.includes(normalizedNameLower)) ||
            (normalizedNameLower && normalizedNameLower.includes(assignedStaffName))
          );
        });
      };

      const ordersResponse = await fetch(ordersUrl, { headers: authHeaders });
      const ordersJson = await ordersResponse.json();
      if (ordersResponse.ok && ordersJson?.success) {
        const filteredOrders = Array.isArray(ordersJson.data) ? ordersJson.data : [];
        assignedOrdersRaw = filterAssignedOrders(filteredOrders);

        // If strict query returns empty, fallback to all orders and local match.
        if (!assignedOrdersRaw.length && queryString) {
          const allOrdersResponse = await fetch(`${API_BASE}/orders`, { headers: authHeaders });
          const allOrdersJson = await allOrdersResponse.json();
          if (allOrdersResponse.ok && allOrdersJson?.success) {
            assignedOrdersRaw = filterAssignedOrders(
              Array.isArray(allOrdersJson.data) ? allOrdersJson.data : []
            );
          }
        }
      }
    } catch (orderErr) {
      console.warn("Failed to fetch assigned orders for staff", orderErr);
    }

    const orders = assignedBookings.map((b) => ({
      id: b.bookingId || `BK-${b._id || Date.now()}`,
      bookingDbId: b._id,
      bookingId: b.bookingId || `BK-${b._id || Date.now()}`,
      customerName: b.customerName || b.username || "Unknown",
      totalAmount: Number(b.amount || 0),
      status: b.status || "Pending",
      package: b.service || b.packageName || "",
      createdAt: b.date || b.createdAt || isoDate(),
      paymentStatus: b.paymentStatus || "Unpaid",
      paidAt: b.paymentStatus === "Paid" ? b.updatedAt || b.date || null : null,
    }));

    const bookingTasks = assignedBookings.map((b) => {
      const taskStatus = normalizeBookingStatusToTaskStatus(b.status);
      return {
        id: b.bookingId || String(b._id || `TASK-${Date.now()}`),
        bookingId: b.bookingId || String(b._id || ""),
        task: b.service || b.packageName || "Assigned Service",
        location: b.customerName || b.username || "Client",
        status: taskStatus,
        priority: "Medium",
        dueDate: b.date || "",
        createdAt: b.date || b.createdAt || isoDate(),
        acceptedBy:
          b.assignedStaffDetails?.name || b.assignedStaff || staffName || "",
        acceptedAt: b.updatedAt ? new Date(b.updatedAt).toLocaleString() : "",
        timer: { running: false, startedAtTs: null, elapsedMs: 0 },
        proofImages: [],
        notes: b.notes || "",
        customerDetails: {
          ...(b.customerDetails || {}),
          customerName: b.customerName || b.username || "",
          username: b.username || "",
          email: b.email || "",
          phone: b.phone || b.phoneNumber || "",
          address: b.address || "",
        },
      };
    });

    const assignedOrders = assignedOrdersRaw.map((order) => ({
      id: order.orderId || `ORD-${String(order._id || "").slice(-6)}`,
      orderDbId: order._id,
      customerName: order.customerName || order.username || "Unknown",
      totalAmount: Number(order.amount || 0),
      status: order.status || "Pending",
      package:
        order.packageName ||
        order.service ||
        (Array.isArray(order.items)
          ? order.items.map((item) => item.title).filter(Boolean).join(", ")
          : ""),
      createdAt: order.date || order.createdAt || isoDate(),
      paymentStatus: order.paymentStatus || "Unpaid",
      paidAt: order.paymentStatus === "Paid" ? order.updatedAt || order.date || null : null,
      assignedStaff: order.assignedStaff || "",
      assignedStaffId: order.assignedStaffId || "",
      username: order.username || "",
      email: order.email || "",
      address: order.address || "",
      phone: order.phone || order.phoneNumber || "",
      notes: order.notes || "",
      source: "order",
    }));

    const orderTasks = assignedOrders.map((o) => ({
      id: `ORD-TASK-${o.id}`,
      bookingId: o.id,
      task: o.package || "Assigned Service",
      location: o.customerName || "Client",
      status: normalizeBookingStatusToTaskStatus(o.status),
      priority: "Medium",
      dueDate: o.createdAt || "",
      createdAt: o.createdAt || isoDate(),
      acceptedBy: staffName || "",
      acceptedAt: "",
      timer: { running: false, startedAtTs: null, elapsedMs: 0 },
      proofImages: [],
      notes: o.notes || "",
      customerDetails: {
        customerName: o.customerName || "",
        username: o.username || "",
        email: o.email || "",
        phone: o.phone || "",
        address: o.address || "",
      },
    }));

    return { orders: [...orders, ...assignedOrders], tasks: [...bookingTasks, ...orderTasks] };
  } catch (err) {
    console.error("Error loading staff work", err);
    return { orders: [], tasks: [] };
  }
};

const paymentToPillClass = (paymentStatus) => {
  const p = String(paymentStatus || "").toLowerCase();
  if (p === "paid") return "pill pill--success";
  return "pill pill--warn";
};

/* =========================
   Initial Data
   ========================= */
const initialOrders = [
  {
    id: "ORD-1001",
    customerName: "Rahul",
    totalAmount: 1500,
    status: "Pending",
    package: "Silver",
    createdAt: "2024-02-20",
    paymentStatus: "Unpaid",
    paidAt: null,
  },
  {
    id: "ORD-1002",
    customerName: "Priya",
    totalAmount: 2200,
    status: "In Progress",
    package: "Gold",
    createdAt: "2024-02-18",
    paymentStatus: "Unpaid",
    paidAt: null,
  },
];

const initialServices = [
  {
    id: 1,
    title: "Garden Maintenance",
    price: 5000,
    steps: ["Inspect plants", "Remove weeds", "Water plants"],
  },
  {
    id: 2,
    title: "Lawn Care",
    price: 4000,
    steps: ["Mow grass", "Trim edges", "Apply fertilizers"],
  },
];

/**
 * Task model (new features):
 * - accept tasks
 * - timer { running, startedAtTs, elapsedMs }
 * - proofImages [{ id, dataUrl, addedAt }]
 */
const initialTasks = [
  {
    id: 1,
    task: "Trim Hedges",
    location: "Rahul's Garden",
    status: "New", // New -> Accepted -> In Progress -> Completed
    priority: "Medium",
    dueDate: "",
    createdAt: "2024-02-20",

    acceptedBy: null,
    acceptedAt: null,

    timer: { running: false, startedAtTs: null, elapsedMs: 0 },
    proofImages: [],
    notes: "",
  },
  {
    id: 2,
    task: "Plant Maintenance",
    location: "Priya's Home",
    status: "In Progress",
    priority: "High",
    dueDate: "",
    createdAt: "2024-02-18",

    acceptedBy: "Staff Member",
    acceptedAt: "2024-02-18",

    timer: { running: true, startedAtTs: Date.now() - 1000 * 60 * 8, elapsedMs: 1000 * 60 * 14 },
    proofImages: [],
    notes: "",
  },
];

/* =========================
   Staff Panel Component
   ========================= */
function Staff() {
  const navigate = useNavigate();
  const { currentUser, accessToken, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("dashboard");

  const [profile, setProfile] = useState({
    name: currentUser?.name || "Staff Member",
    id: currentUser?.id || "",
    username: currentUser?.username || "",
    email: currentUser?.email || "",
    staffRole: "Gardener",
    status: "Active",
    phone: "",
    avatar: "",
    image: "",
  });

  const [orders, setOrders] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [services] = useState(initialServices);
  const [loading, setLoading] = useState(true);

  // Re-render tick for running timers
  const [nowTick, setNowTick] = useState(Date.now());

  // Task list controls
  const [taskSearch, setTaskSearch] = useState("");
  const [taskStatusFilter, setTaskStatusFilter] = useState("All");
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  // Orders controls
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");

  // Add Task form
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskForm, setTaskForm] = useState({
    task: "",
    location: "",
    priority: "Medium",
    dueDate: "",
    notes: "",
  });

  // Proof uploads
  const fileInputRefs = useRef({}); // taskId -> input element

  // ========================================
  // CHAT
  // ========================================
  const [chatMessages, setChatMessages] = useState([]);
  const [chatText, setChatText] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  /**
   * Load chat messages with admin
   */
  const loadChatMessages = async () => {
    if (!profile.id) {
      console.warn("Cannot load chat - profile.id not set", { profileId: profile.id, profile });
      return;
    }

    try {
      const staffIdStr = String(profile.id).trim();
      const queryUrl = `${API_BASE}/staff/chat?staffId=${encodeURIComponent(staffIdStr)}`;
      
      console.log("Loading chat messages for staffId:", staffIdStr, "URL:", queryUrl);

      const response = await fetch(queryUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
      });

      const result = await response.json();
      
      console.log("Load messages response:", { status: response.status, ok: response.ok, dataCount: result?.data?.length });

      if (response.ok && result?.success) {
        setChatMessages(Array.isArray(result.data) ? result.data : []);
      } else {
        console.warn("Unable to load chat messages", { status: response.status, result });
      }
    } catch (err) {
      console.error("Failed to load chat messages:", err);
    }
  };

  useEffect(() => {
    if (profile.id && activeTab === "chat") {
      loadChatMessages();
      // Poll for new messages every 2 seconds
      const interval = setInterval(loadChatMessages, 2000);
      return () => clearInterval(interval);
    }
  }, [profile.id, activeTab]);

  /* =========================
     Auth Check & Load Staff Profile
     ========================= */
  useEffect(() => {
    if (!currentUser || currentUser.role !== "staff") {
      navigate("/login", { replace: true });
      return;
    }

    const fetchStaffProfile = async () => {
      try {
        setLoading(true);

        const headers = {
          "Content-Type": "application/json",
        };

        if (accessToken) {
          headers.Authorization = `Bearer ${accessToken}`;
        }

        // Try to fetch staff profile by ID first.
        let staffData = null;
        try {
          const response = await fetch(`${API_BASE}/staff/${currentUser.id}`, { headers });
          const result = await response.json();
          console.log("Staff profile fetch by id:", { status: response.status, result });
          if (response.ok && result?.success && result?.data) {
            staffData = result.data;
          }
        } catch (err) {
          console.warn("Staff profile by id lookup failed", err);
        }

        // Fallback lookup by username/email from staff list when auth id differs from staff _id.
        if (!staffData) {
          try {
            const listResponse = await fetch(`${API_BASE}/staff`, { headers });
            const listResult = await listResponse.json();
            if (listResponse.ok && listResult?.success) {
              const staffList = Array.isArray(listResult.data) ? listResult.data : [];
              const currentUsername = String(currentUser.username || "").trim().toLowerCase();
              const currentEmail = String(currentUser.email || "").trim().toLowerCase();

              staffData =
                staffList.find(
                  (s) => String(s.username || "").trim().toLowerCase() === currentUsername
                ) ||
                staffList.find(
                  (s) => currentEmail && String(s.email || "").trim().toLowerCase() === currentEmail
                ) ||
                null;
            }
          } catch (err) {
            console.warn("Staff profile list lookup failed", err);
          }
        }

        if (!staffData) {
          console.warn("Staff record not found, using currentUser data instead");
          staffData = {
            _id: currentUser.id || currentUser._id || "",
            name: currentUser.name || "Staff",
            username: currentUser.username || "",
            email: currentUser.email || "",
            staffRole: "Staff",
            status: "Active",
          };
        }

        const username = String(staffData.username || currentUser.username || "").trim();
        const staffId = String(staffData._id || staffData.id || currentUser.id || currentUser._id || "").trim();
        const staffName = String(staffData.name || currentUser.name || "Staff").trim();
        const staffEmail = String(staffData.email || currentUser.email || "").trim();

        console.log("Setting profile with staffId:", staffId);

        setProfile({
          name: staffName,
          id: staffId,
          username,
          email: staffEmail,
          staffRole: staffData.staffRole || "Staff",
          status: staffData.status || "Active",
          phone: staffData.phoneNumber || "",
          avatar: staffData.avatar || "",
          image: staffData.image || "",
          salary: staffData.salary || 0,
          assignedTask: staffData.assignedTask || "",
        });

        // Load dynamic orders/tasks for this staff
        const { orders: dynamicOrders, tasks: dynamicTasks } = await loadStaffWork(
          username,
          staffName,
          staffId,
          staffEmail,
          accessToken
        );
        setOrders(dynamicOrders);
        setTasks(dynamicTasks);
      } catch (err) {
        console.error("Failed to load staff profile:", err);
        // Even on error, set a minimal profile so chat can work
        setProfile({
          name: currentUser.name || "Staff",
          id: currentUser.id,
          username: currentUser.username || "",
          email: currentUser.email || "",
          staffRole: "Staff",
          status: "Active",
          phone: "",
          avatar: "",
          image: "",
          salary: 0,
          assignedTask: "",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStaffProfile();
  }, [currentUser, navigate, accessToken]);

  /* =========================
     Timer tick (for live display)
     ========================= */
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  /* =========================
     Sidebar Tabs
     ========================= */
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "tasks", label: "My Tasks", icon: "🧑‍🌾" },
    { id: "orders", label: "Orders", icon: "🧾" },
    { id: "chat", label: "Chat with Admin", icon: "💬" },
    { id: "profile", label: "Profile", icon: "👤" },
  ];

  /* =========================
     Derived: task timer helpers
     ========================= */
  const getTaskElapsedMs = (task) => {
    const base = Number(task?.timer?.elapsedMs || 0);
    const running = Boolean(task?.timer?.running);
    const startedAtTs = task?.timer?.startedAtTs;

    if (!running || !startedAtTs) return base;
    return base + (nowTick - startedAtTs);
  };

  /* =========================
     Task: Accept
     ========================= */
  const acceptTask = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        if (t.status !== "New" && t.status !== "Pending") return t;

        return {
          ...t,
          status: "Accepted",
          acceptedBy: profile.name,
          acceptedAt: isoDate(),
        };
      })
    );
  };

  /* =========================
     Task: Timer controls
     ========================= */
  const startWork = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;

        // If not accepted, accept automatically
        const acceptedPatch =
          t.acceptedBy
            ? {}
            : { acceptedBy: profile.name, acceptedAt: isoDate(), status: "Accepted" };

        // Set status to In Progress + start timer
        const alreadyRunning = t.timer?.running;
        if (alreadyRunning) {
          return { ...t, ...acceptedPatch, status: "In Progress" };
        }

        return {
          ...t,
          ...acceptedPatch,
          status: "In Progress",
          timer: {
            running: true,
            startedAtTs: Date.now(),
            elapsedMs: Number(t.timer?.elapsedMs || 0),
          },
        };
      })
    );
  };

  const pauseTimer = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        if (!t.timer?.running || !t.timer?.startedAtTs) return t;

        const elapsed =
          Number(t.timer.elapsedMs || 0) + (Date.now() - t.timer.startedAtTs);

        return {
          ...t,
          timer: { running: false, startedAtTs: null, elapsedMs: elapsed },
        };
      })
    );
  };

  const resumeTimer = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        if (t.timer?.running) return t;

        return {
          ...t,
          timer: {
            running: true,
            startedAtTs: Date.now(),
            elapsedMs: Number(t.timer?.elapsedMs || 0),
          },
        };
      })
    );
  };

  const resetTimer = (taskId) => {
    if (!window.confirm("Reset timer to 00:00:00?")) return;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, timer: { running: false, startedAtTs: null, elapsedMs: 0 } }
          : t
      )
    );
  };

  /* =========================
     Task: Complete
     ========================= */
  const completeTask = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;

        // stop timer safely
        let elapsed = Number(t.timer?.elapsedMs || 0);
        if (t.timer?.running && t.timer?.startedAtTs) {
          elapsed += Date.now() - t.timer.startedAtTs;
        }

        return {
          ...t,
          status: "Completed",
          timer: { running: false, startedAtTs: null, elapsedMs: elapsed },
        };
      })
    );
  };

  /* =========================
     Task: Add / Edit / Delete
     ========================= */
  const addTask = () => {
    if (!taskForm.task.trim() || !taskForm.location.trim()) {
      alert("Please enter Task and Location.");
      return;
    }
    const newTask = {
      id: Date.now(),
      task: taskForm.task.trim(),
      location: taskForm.location.trim(),
      status: "New",
      priority: taskForm.priority,
      dueDate: taskForm.dueDate,
      createdAt: isoDate(),
      acceptedBy: null,
      acceptedAt: null,
      timer: { running: false, startedAtTs: null, elapsedMs: 0 },
      proofImages: [],
      notes: taskForm.notes?.trim() || "",
    };
    setTasks((prev) => [newTask, ...prev]);
    setTaskForm({ task: "", location: "", priority: "Medium", dueDate: "", notes: "" });
    setShowAddTask(false);
  };

  const editTask = (task) => {
    const newTaskName = prompt("Edit Task", task.task);
    if (newTaskName === null) return;

    const newLocation = prompt("Edit Location", task.location);
    if (newLocation === null) return;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? { ...t, task: newTaskName.trim(), location: newLocation.trim() }
          : t
      )
    );
  };

  const deleteTask = (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (selectedTaskId === taskId) setSelectedTaskId(null);
  };

  /* =========================
     Proof Upload (images)
     ========================= */
  const triggerProofUpload = (taskId) => {
    fileInputRefs.current[taskId]?.click?.();
  };

  const handleProofFiles = (taskId, fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (!file.type.startsWith("image/")) return;

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;

        setTasks((prev) =>
          prev.map((t) => {
            if (t.id !== taskId) return t;
            const next = {
              id: "IMG-" + Date.now() + "-" + Math.random().toString(16).slice(2),
              dataUrl,
              addedAt: new Date().toLocaleString(),
              name: file.name,
            };
            return { ...t, proofImages: [next, ...(t.proofImages || [])] };
          })
        );
      };
      reader.readAsDataURL(file);
    });
  };

  const removeProofImage = (taskId, imageId) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, proofImages: (t.proofImages || []).filter((img) => img.id !== imageId) }
          : t
      )
    );
  };

  /* =========================
     Orders: Update status + mark paid
     ========================= */
  const updateOrderStatus = (id, status) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const markOrderPaid = (id) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        if (o.paymentStatus === "Paid") return o;
        return { ...o, paymentStatus: "Paid", paidAt: isoDate() };
      })
    );
  };

  const handleBackendBookingUpdate = async (order, fieldUpdates) => {
    const isOrderRecord = Boolean(order?.orderDbId);
    const isBookingRecord = Boolean(order?.bookingDbId);

    if (!isOrderRecord && !isBookingRecord) {
      console.warn("Cannot update record without bookingDbId/orderDbId", order);
      return;
    }

    const payload = { ...fieldUpdates };

    try {
      const headers = { "Content-Type": "application/json" };
      if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

      const endpoint = isOrderRecord
        ? `${API_BASE}/orders/${order.orderDbId}`
        : `${API_BASE}/bookings/${order.bookingDbId}`;

      const response = await fetch(endpoint, {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        console.warn("Failed to update task on backend", result);
        return;
      }

      if (payload.status) updateOrderStatus(order.id, payload.status);
      if (payload.paymentStatus === "Paid") markOrderPaid(order.id);
    } catch (err) {
      console.error("Error updating task on backend", err);
    }
  };

  const changeOrderStatus = async (order, status) => {
    setLoading(true);
    await handleBackendBookingUpdate(order, { status });
    setLoading(false);
  };

  const payOrder = async (order) => {
    setLoading(true);
    await handleBackendBookingUpdate(order, { paymentStatus: "Paid" });
    setLoading(false);
  };

  /* =========================
     Chat with Admin
     ========================= */
  /**
   * Send chat message to admin
   */
  const sendChat = async () => {
    const text = String(chatText).trim();
    if (!text) {
      alert("Please type a message");
      return;
    }

    if (!profile.id) {
      alert("Error: Unable to identify you as a staff member. Please refresh the page.");
      console.error("Cannot send chat - profile.id is not set", profile);
      return;
    }

    try {
      setChatLoading(true);
      setChatError("");

      const staffIdStr = String(profile.id).trim();

      const payload = {
        senderType: "staff",
        senderName: profile.name || "Staff",
        senderUsername: profile.username || currentUser?.username || "staff",
        text,
        staffId: staffIdStr,
      };

      console.log("Sending chat message with payload:", payload, "| staffId type:", typeof staffIdStr, "| staffId length:", staffIdStr.length);

      const response = await fetch(`${API_BASE}/staff/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      
      console.log("Chat endpoint response:", { status: response.status, ok: response.ok, body: result });

      if (!response.ok) {
        throw new Error(result?.message || `Server error: ${response.status}`);
      }

      if (!result?.success) {
        throw new Error(result?.message || "Server returned failure status");
      }

      setChatMessages((prev) => [...prev, result.data]);
      setChatText("");
    } catch (err) {
      console.error("Failed to send chat:", err);
      setChatError(err.message || "Failed to send message. Please try again.");
      setTimeout(() => setChatError(""), 5000);
    } finally {
      setChatLoading(false);
    }
  };

  /* =========================
     Dashboard Stats
     ========================= */
  const stats = useMemo(() => {
    const totalTasks = tasks.length;
    const newTasks = tasks.filter((t) => t.status === "New").length;
    const acceptedTasks = tasks.filter((t) => t.status === "Accepted").length;
    const inProgressTasks = tasks.filter((t) => t.status === "In Progress").length;
    const completedTasks = tasks.filter((t) => t.status === "Completed").length;

    const totalOrders = orders.length;
    const completedOrders = orders.filter((o) => o.status === "Completed").length;
    const paidOrders = orders.filter((o) => o.paymentStatus === "Paid").length;

    return {
      totalTasks,
      newTasks,
      acceptedTasks,
      inProgressTasks,
      completedTasks,
      totalOrders,
      completedOrders,
      paidOrders,
    };
  }, [tasks, orders]);

  /* =========================
     Chart Data (dynamic last 12 months)
     ========================= */
  const chartData = useMemo(() => {
    const parseChartDate = (rawValue) => {
      if (rawValue instanceof Date && !Number.isNaN(rawValue.getTime())) {
        return rawValue;
      }

      const text = String(rawValue || "").trim();
      if (!text) return null;

      // Prefer Indian-style dd/mm/yyyy for slash dates.
      const dmyMatch = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (dmyMatch) {
        const day = Number(dmyMatch[1]);
        const month = Number(dmyMatch[2]) - 1;
        const year = Number(dmyMatch[3]);
        const parsed = new Date(year, month, day);
        if (!Number.isNaN(parsed.getTime())) return parsed;
      }

      const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (isoMatch) {
        const year = Number(isoMatch[1]);
        const month = Number(isoMatch[2]) - 1;
        const day = Number(isoMatch[3]);
        const parsed = new Date(year, month, day);
        if (!Number.isNaN(parsed.getTime())) return parsed;
      }

      const fallback = new Date(text);
      return Number.isNaN(fallback.getTime()) ? null : fallback;
    };

    const monthMap = {};
    tasks.forEach((t) => {
      const d = t.createdAt || isoDate();
      const dt = parseChartDate(d);
      if (!dt) return;
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      monthMap[key] = (monthMap[key] || 0) + 1;
    });

    const now = new Date();
    const data = [];

    for (let i = 11; i >= 0; i -= 1) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      data.push({
        month: dt.toLocaleString("en-US", { month: "short" }),
        tasks: monthMap[key] || 0,
      });
    }

    return data;
  }, [tasks]);

  /* =========================
     Filters
     ========================= */
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const taskText = String(t.task || "").toLowerCase();
      const locationText = String(t.location || "").toLowerCase();
      const searchText = taskSearch.toLowerCase();

      const matchesSearch =
        taskText.includes(searchText) || locationText.includes(searchText);

      const matchesStatus =
        taskStatusFilter === "All" || t.status === taskStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tasks, taskSearch, taskStatusFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const orderIdText = String(o.id || "").toLowerCase();
      const customerText = String(o.customerName || "").toLowerCase();
      const searchText = orderSearch.toLowerCase();

      const matchesSearch =
        orderIdText.includes(searchText) || customerText.includes(searchText);

      const matchesStatus =
        orderStatusFilter === "All" || o.status === orderStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  /* =========================
     Logout
     ========================= */
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  /* =========================
     Table Columns
     ========================= */
  const taskColumns = useMemo(
    () => [
      { accessorKey: "task", header: "Task" },
      { accessorKey: "location", header: "Location" },
      { accessorKey: "priority", header: "Priority" },
      {
        accessorKey: "status",
        header: "Status",
        Cell: ({ row }) => (
          <span className={statusToPillClass(row.original.status)}>
            {row.original.status}
          </span>
        ),
      },
      {
        header: "Timer",
        Cell: ({ row }) => formatDuration(getTaskElapsedMs(row.original)),
      },
      {
        header: "Proof",
        Cell: ({ row }) => (row.original.proofImages?.length || 0),
      },
      {
        id: "actions",
        header: "Actions",
        Cell: ({ row }) => {
          const t = row.original;
          const isNew = t.status === "New" || t.status === "Pending";
          const isAccepted = t.status === "Accepted";
          const isInProgress = t.status === "In Progress";
          const isCompleted = t.status === "Completed";
          const running = Boolean(t.timer?.running);

          return (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button onClick={() => setSelectedTaskId(t.id)}>Details</button>

              <button disabled={!isNew} onClick={() => acceptTask(t.id)}>
                Accept
              </button>

              <button disabled={isCompleted} onClick={() => startWork(t.id)}>
                Start Work
              </button>

              {!running ? (
                <button disabled={!isInProgress} onClick={() => resumeTimer(t.id)}>
                  Resume
                </button>
              ) : (
                <button disabled={!isInProgress} onClick={() => pauseTimer(t.id)}>
                  Pause
                </button>
              )}

              <button disabled={!isInProgress && !isAccepted} onClick={() => completeTask(t.id)}>
                Complete
              </button>

              <button onClick={() => triggerProofUpload(t.id)}>Upload Proof</button>

              <button onClick={() => editTask(t)}>Edit</button>
              <button onClick={() => deleteTask(t.id)}>Delete</button>

              {/* Hidden input for proof upload */}
              <input
                ref={(el) => (fileInputRefs.current[t.id] = el)}
                type="file"
                accept="image/*"
                multiple
                style={{ display: "none" }}
                onChange={(e) => handleProofFiles(t.id, e.target.files)}
              />
            </div>
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nowTick, profile.name, selectedTaskId]
  );

  const orderColumns = useMemo(
    () => [
      { accessorKey: "id", header: "Order ID" },
      { accessorKey: "customerName", header: "Customer" },
      { accessorKey: "package", header: "Package" },
      {
        accessorKey: "totalAmount",
        header: "Amount",
        Cell: ({ row }) => `₹${Number(row.original.totalAmount).toLocaleString("en-IN")}`,
      },
      {
        accessorKey: "status",
        header: "Status",
        Cell: ({ row }) => (
          <span className={statusToPillClass(row.original.status)}>
            {row.original.status}
          </span>
        ),
      },
      {
        accessorKey: "paymentStatus",
        header: "Payment",
        Cell: ({ row }) => (
          <span className={paymentToPillClass(row.original.paymentStatus)}>
            {row.original.paymentStatus}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Update",
        Cell: ({ row }) => {
          const o = row.original;
          const canMarkPaid = o.status === "Completed" && o.paymentStatus !== "Paid";

          return (
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <select
                value={o.status}
                onChange={(e) => changeOrderStatus(o, e.target.value)}
              >
                <option>Pending</option>
                <option>Accepted</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>

              <button
                disabled={!canMarkPaid || o.paymentStatus === "Paid"}
                onClick={() => payOrder(o)}
              >
                Mark Paid
              </button>
            </div>
          );
        },
      },
    ],
    []
  );

  /* =========================
     Profile: Save to API
     ========================= */
  const saveProfileToServer = async () => {
    if (!profile?.id) {
      alert("Staff ID missing; cannot save profile.");
      return;
    }

    setLoading(true);

    try {
      const headers = {
        "Content-Type": "application/json",
      };
      if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

      const response = await fetch(`${API_BASE}/staff/${profile.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          name: profile.name,
          staffRole: profile.staffRole,
          status: profile.status,
          phoneNumber: profile.phone,
          email: profile.email,
          salary: profile.salary || 0,
          image: profile.image || profile.avatar || "",
        }),
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        console.error("Failed to save profile", result);
        alert("Unable to save profile. Please try again.");
        return;
      }

      alert("Profile saved successfully to server.");

      // Refresh profile from server after save
      const reload = await fetch(`${API_BASE}/staff/${profile.id}`, { headers });
      const reloadJson = await reload.json();
      if (reload.ok && reloadJson?.success) {
        const staffData = reloadJson.data;
        setProfile((p) => ({
          ...p,
          name: staffData.name || p.name,
          email: staffData.email || p.email,
          staffRole: staffData.staffRole || p.staffRole,
          status: staffData.status || p.status,
          phone: staffData.phoneNumber || p.phone,
          salary: staffData.salary || p.salary,
          image: staffData.image || p.image || p.avatar,
          avatar: staffData.image || p.avatar,
        }));
      }
    } catch (error) {
      console.error("Error saving profile to server", error);
      alert("Error saving profile. Please check console for details.");
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     Profile: avatar upload
     ========================= */
  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfile((p) => ({ ...p, avatar: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  /* =========================
     UI
     ========================= */
  return (
    <div className="staff-panel">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand" title="Staff Dashboard">
          <div className="brandIcon">
            <img
              src="/img/bloom.JPG"
              alt="Bloom Heaven Logo"
              className="brandLogoImg"
            />
          </div>
          <div>
            <h2>Bloom Heaven</h2>
            <p>Staff Panel</p>
          </div>
        </div>

        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? "active" : ""}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon} {tab.label}
          </button>
        ))}

        <button className="logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      {/* Main */}
      <main className="main-content">
        {/* Dashboard */}
        {activeTab === "dashboard" && (
          <div>
            <h2>Welcome {profile.name || currentUser?.name || "Staff"}</h2>

            <div className="stats">
              <div className="card">
                <h3>Total Tasks</h3>
                <span><CountUp end={stats.totalTasks} /></span>
              </div>

              <div className="card">
                <h3>New</h3>
                <span><CountUp end={stats.newTasks} /></span>
              </div>

              <div className="card">
                <h3>Accepted</h3>
                <span><CountUp end={stats.acceptedTasks} /></span>
              </div>

              <div className="card">
                <h3>In Progress</h3>
                <span><CountUp end={stats.inProgressTasks} /></span>
              </div>

              <div className="card">
                <h3>Completed</h3>
                <span><CountUp end={stats.completedTasks} /></span>
              </div>

              <div className="card">
                <h3>Orders</h3>
                <span><CountUp end={stats.totalOrders} /></span>
              </div>

              <div className="card">
                <h3>Completed Orders</h3>
                <span><CountUp end={stats.completedOrders} /></span>
              </div>

              <div className="card">
                <h3>Paid Orders</h3>
                <span><CountUp end={stats.paidOrders} /></span>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="tasks" stroke="#16a34a" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Tasks */}
        {activeTab === "tasks" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div>
                <h2>My Tasks</h2>
                <p style={{ margin: "4px 0", color: "#555" }}>
                  Role: {profile.staffRole} · Status: {profile.status}
                </p>
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  onClick={async () => {
                    setLoading(true);
                    const { orders: dynamicOrders, tasks: dynamicTasks } = await loadStaffWork(
                      profile.username,
                      profile.name,
                      profile.id,
                      profile.email,
                      accessToken
                    );
                    setOrders(dynamicOrders);
                    setTasks(dynamicTasks);
                    setLoading(false);
                  }}
                >
                  Refresh Tasks
                </button>
                <button onClick={() => setShowAddTask((p) => !p)}>
                  {showAddTask ? "Close" : "Add Task"}
                </button>
              </div>
            </div>

            <div className="filters-row">
              <input
                placeholder="Search task or location..."
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
              />

              <select
                value={taskStatusFilter}
                onChange={(e) => setTaskStatusFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="New">New</option>
                <option value="Accepted">Accepted</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {showAddTask && (
              <div className="service-card" style={{ marginBottom: 14 }}>
                <h3 style={{ marginTop: 0 }}>Add Task</h3>
                <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                  <input
                    placeholder="Task"
                    value={taskForm.task}
                    onChange={(e) => setTaskForm((p) => ({ ...p, task: e.target.value }))}
                  />
                  <input
                    placeholder="Location"
                    value={taskForm.location}
                    onChange={(e) => setTaskForm((p) => ({ ...p, location: e.target.value }))}
                  />
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm((p) => ({ ...p, priority: e.target.value }))}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm((p) => ({ ...p, dueDate: e.target.value }))}
                  />
                  <textarea
                    placeholder="Notes (optional)"
                    value={taskForm.notes}
                    onChange={(e) => setTaskForm((p) => ({ ...p, notes: e.target.value }))}
                    rows={3}
                  />
                </div>

                <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button onClick={addTask}>Save</button>
                  <button onClick={() => setShowAddTask(false)}>Cancel</button>
                </div>
              </div>
            )}

            {loading ? (
              <div style={{ marginTop: 16 }}>Loading tasks...</div>
            ) : filteredTasks.length ? (
              <>
                <div className="service-card" style={{ marginBottom: 12 }}>
                  <h3 style={{ marginTop: 0 }}>Assigned Task Details</h3>
                  <div style={{ overflowX: "auto" }}>
                    <table className="table table-bordered" style={{ marginBottom: 0 }}>
                      <thead>
                        <tr>
                          <th>Task ID</th>
                          <th>Task</th>
                          <th>Customer</th>
                          <th>Username</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>Address</th>
                          <th>Status</th>
                          <th>Priority</th>
                          <th>Due Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTasks.map((t) => {
                          const details = t.customerDetails || {};
                          return (
                            <tr key={`detail-${t.id}`}>
                              <td>{t.bookingId || t.id}</td>
                              <td>{t.task || "-"}</td>
                              <td>{details.customerName || t.location || "-"}</td>
                              <td>{details.username || "-"}</td>
                              <td>{details.email || "-"}</td>
                              <td>{details.phone || "-"}</td>
                              <td>{details.address || "-"}</td>
                              <td>{t.status || "-"}</td>
                              <td>{t.priority || "-"}</td>
                              <td>{t.dueDate || "-"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <CommonTable data={filteredTasks} columns={taskColumns} showSelection={false} />
              </>
            ) : (
              <div style={{ marginTop: 16, padding: 14, border: "1px solid #ddd", borderRadius: 8 }}>
                <h4>No assigned tasks yet</h4>
                <p>
                  Once the admin confirms a booking and assigns you, your tasks will appear
                  here automatically. Click "Refresh Tasks" to retry.
                </p>
              </div>
            )}

            {/* Task Details + Proof Gallery */}
            {selectedTask && (
              <div className="service-card" style={{ marginTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <h3 style={{ margin: 0 }}>Task Details</h3>
                  <button onClick={() => setSelectedTaskId(null)}>Close</button>
                </div>

                <p style={{ marginTop: 10 }}>
                  <b>Task:</b> {selectedTask.task}
                </p>
                <p>
                  <b>Location:</b> {selectedTask.location}
                </p>
                <p>
                  <b>Status:</b>{" "}
                  <span className={statusToPillClass(selectedTask.status)}>{selectedTask.status}</span>
                </p>
                <p>
                  <b>Accepted By:</b> {selectedTask.acceptedBy || "-"}{" "}
                  <b style={{ marginLeft: 10 }}>Accepted At:</b> {selectedTask.acceptedAt || "-"}
                </p>
                <p>
                  <b>Timer:</b> {formatDuration(getTaskElapsedMs(selectedTask))}
                </p>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
                  <button disabled={selectedTask.status !== "New"} onClick={() => acceptTask(selectedTask.id)}>
                    Accept
                  </button>
                  <button disabled={selectedTask.status === "Completed"} onClick={() => startWork(selectedTask.id)}>
                    Start Work
                  </button>
                  <button
                    disabled={selectedTask.status !== "In Progress" || !selectedTask.timer?.running}
                    onClick={() => pauseTimer(selectedTask.id)}
                  >
                    Pause
                  </button>
                  <button
                    disabled={selectedTask.status !== "In Progress" || selectedTask.timer?.running}
                    onClick={() => resumeTimer(selectedTask.id)}
                  >
                    Resume
                  </button>
                  <button onClick={() => resetTimer(selectedTask.id)}>Reset Timer</button>
                  <button
                    disabled={selectedTask.status === "Completed"}
                    onClick={() => completeTask(selectedTask.id)}
                  >
                    Complete
                  </button>
                  <button onClick={() => triggerProofUpload(selectedTask.id)}>
                    Upload Proof Images
                  </button>
                </div>

                <input
                  ref={(el) => (fileInputRefs.current[selectedTask.id] = el)}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: "none" }}
                  onChange={(e) => handleProofFiles(selectedTask.id, e.target.files)}
                />

                <h4 style={{ marginTop: 16, marginBottom: 8 }}>Proof Images</h4>
                {selectedTask.proofImages?.length ? (
                  <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))" }}>
                    {selectedTask.proofImages.map((img) => (
                      <div key={img.id} style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: 8 }}>
                        <img
                          src={img.dataUrl}
                          alt={img.name || "proof"}
                          style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: 10 }}
                        />
                        <div style={{ fontSize: 12, opacity: 0.75, marginTop: 6 }}>
                          {img.addedAt}
                        </div>
                        <button style={{ marginTop: 6 }} onClick={() => removeProofImage(selectedTask.id, img.id)}>
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ margin: 0 }}>No proof uploaded yet.</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Orders */}
        {activeTab === "orders" && (
          <div>
            <h2>Orders</h2>
            <p style={{ marginTop: 0, color: "#555" }}>
              Manage all your assigned bookings here with live update support.
            </p>

            <div className="filters-row">
              <input
                placeholder="Search by order ID or customer..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
              />

              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <button
                onClick={async () => {
                  setLoading(true);
                  const { orders: refreshedOrders } = await loadStaffWork(
                    profile.username,
                    profile.name,
                    profile.id,
                    profile.email,
                    accessToken
                  );
                  setOrders(refreshedOrders);
                  setLoading(false);
                }}
              >
                Refresh Orders
              </button>
            </div>

            {loading ? (
              <div style={{ marginTop: 12 }}>Loading orders...</div>
            ) : filteredOrders.length ? (
              <CommonTable data={filteredOrders} columns={orderColumns} showSelection={false} />
            ) : (
              <div style={{ marginTop: 12, padding: 14, border: "1px solid #ddd", borderRadius: 8 }}>
                No orders found for your account. Confirm assignment from admin and click refresh.
              </div>
            )}
          </div>
        )}


        {/* Chat */}
        {activeTab === "chat" && (
          <div>
            <h2>💬 Chat with Admin</h2>
            <p style={{ marginTop: "0", color: "#666" }}>
              Send messages to your admin. All messages are saved in the database.
            </p>

            <div
              className="service-card"
              style={{
                marginBottom: 12,
                padding: 14,
                background: "#f8fafc",
                border: "1px solid #e5e7eb",
                display: "flex",
                flexDirection: "column",
                minHeight: 400,
              }}
            >
              {/* Messages Display */}
              <div
                style={{
                  maxHeight: 360,
                  overflowY: "auto",
                  paddingRight: 8,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  flex: 1,
                }}
              >
                {chatLoading && (
                  <p
                    style={{
                      textAlign: "center",
                      color: "#6b7280",
                      margin: "auto",
                    }}
                  >
                    Loading messages...
                  </p>
                )}
                {chatError && (
                  <p
                    style={{
                      textAlign: "center",
                      color: "#dc3545",
                      margin: "auto",
                    }}
                  >
                    {chatError}
                  </p>
                )}
                {chatMessages.length === 0 && !chatLoading ? (
                  <div
                    style={{
                      textAlign: "center",
                      color: "#6b7280",
                      marginTop: 50,
                    }}
                  >
                    <p style={{ margin: 0 }}>No conversation yet.</p>
                    <p style={{ margin: 0, fontSize: 12 }}>
                      Start by saying hello to your admin.
                    </p>
                  </div>
                ) : (
                  chatMessages.map((m, idx) => (
                    <div
                      key={m._id || idx}
                      style={{
                        display: "flex",
                        justifyContent:
                          m.senderType === "staff"
                            ? "flex-end"
                            : "flex-start",
                        marginBottom: 4,
                      }}
                    >
                      <div
                        style={{
                          maxWidth: "75%",
                          padding: "10px 12px",
                          borderRadius: "16px",
                          background:
                            m.senderType === "staff"
                              ? "#dcfce7"
                              : "#dbeafe",
                          border:
                            m.senderType === "staff"
                              ? "1px solid #a7f3d0"
                              : "1px solid #93c5fd",
                          color:
                            m.senderType === "staff"
                              ? "#065f46"
                              : "#1d4ed8",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent:
                              "space-between",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <span style={{ fontSize: 12, fontWeight: 600 }}>
                            {m.senderName ||
                              (m.senderType === "staff" ? "You" : "Admin")}
                          </span>
                          <span style={{ fontSize: 10, color: "#6b7280" }}>
                            {new Date(
                              m.createdAt
                            ).toLocaleTimeString()}
                          </span>
                        </div>
                        <p
                          style={{
                            margin: "6px 0 0",
                            whiteSpace: "pre-wrap",
                            wordBreak: "break-word",
                          }}
                        >
                          {m.text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Message Input */}
            <div
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                marginTop: 8,
              }}
            >
              <input
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid #d1d5db",
                }}
                placeholder="Type your message..."
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendChat();
                }}
                disabled={chatLoading}
              />
              <button
                style={{
                  padding: "10px 16px",
                  background: "#16a34a",
                  color: "white",
                  border: "none",
                  borderRadius: 10,
                  cursor: "pointer",
                  opacity: chatLoading ? 0.6 : 1,
                }}
                onClick={sendChat}
                disabled={chatLoading}
              >
                {chatLoading ? "Sending..." : "Send"}
              </button>
            </div>

            <p
              style={{
                fontSize: 12,
                opacity: 0.7,
                marginTop: 10,
                color: "#666",
              }}
            >
              <strong>💾 Info:</strong> All messages are stored in the database
              and will persist across sessions.
            </p>
          </div>
        )}

        {/* Profile */}
        {activeTab === "profile" && (
          <div>
            <h2>My Profile</h2>
            <p style={{ marginTop: 0, color: "#555" }}>
              Update your personal information and profile picture.
            </p>

            <div className="service-card" style={{ maxWidth: 600, margin: "0 auto" }}>
              {/* Profile Header */}
              <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap", marginBottom: 20 }}>
                <div style={{ position: "relative" }}>
                  <img
                    src={
                      profile.image
                        ? getImageUrlFromProfile(profile.image)
                        : (profile.avatar || "https://via.placeholder.com/120")
                    }
                    alt="staff profile"
                    style={{ width: 120, height: 120, borderRadius: 20, objectFit: "cover", border: "3px solid #e5e7eb" }}
                  />
                  <label
                    htmlFor="avatar-upload"
                    style={{
                      position: "absolute",
                      bottom: 5,
                      right: 5,
                      background: "#16a34a",
                      color: "white",
                      borderRadius: "50%",
                      width: 30,
                      height: 30,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      fontSize: 14
                    }}
                  >
                    ✏️
                  </label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    style={{ display: "none" }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: 0, fontSize: 24 }}>{profile.name || "Staff Member"}</h3>
                  <p style={{ margin: 5, color: "#666", fontSize: 16 }}>{profile.staffRole || "Gardener"}</p>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 8 }}>
                    <span className={`pill ${profile.status === "Active" ? "pill--success" : "pill--warn"}`}>
                      {profile.status || "Active"}
                    </span>
                    <span style={{ fontSize: 14, color: "#888" }}>
                      Username: {profile.username || profile.id}
                    </span>
                  </div>
                </div>
              </div>

              {/* Profile Details */}
              <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>Full Name</label>
                  <input
                    value={profile.name}
                    onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Enter your full name"
                    style={{ width: "100%", padding: 10, border: "1px solid #d1d5db", borderRadius: 8 }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>Role</label>
                  <select
                    value={profile.staffRole}
                    onChange={(e) => setProfile((p) => ({ ...p, staffRole: e.target.value }))}
                    style={{ width: "100%", padding: 10, border: "1px solid #d1d5db", borderRadius: 8 }}
                  >
                    <option>Gardener</option>
                    <option>Lawn Care Specialist</option>
                    <option>Plant Care Expert</option>
                    <option>Supervisor</option>
                    <option>Manager</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>Email</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                    placeholder="Enter your email"
                    style={{ width: "100%", padding: 10, border: "1px solid #d1d5db", borderRadius: 8 }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>Phone Number</label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="Enter your phone number"
                    style={{ width: "100%", padding: 10, border: "1px solid #d1d5db", borderRadius: 8 }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>Username</label>
                  <input
                    type="text"
                    value={profile.username || ""}
                    readOnly
                    style={{ width: "100%", padding: 10, border: "1px solid #d1d5db", borderRadius: 8, backgroundColor: "#f9f9f9" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>Salary</label>
                  <input
                    type="number"
                    value={profile.salary || ""}
                    readOnly
                    style={{ width: "100%", padding: 10, border: "1px solid #d1d5db", borderRadius: 8, backgroundColor: "#f9f9f9" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>Status</label>
                  <select
                    value={profile.status}
                    onChange={(e) => setProfile((p) => ({ ...p, status: e.target.value }))}
                    style={{ width: "100%", padding: 10, border: "1px solid #d1d5db", borderRadius: 8 }}
                  >
                    <option>Active</option>
                    <option>Busy</option>
                    <option>Inactive</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>Assigned Task</label>
                  <input
                    type="text"
                    value={profile.assignedTask || ""}
                    readOnly
                    placeholder="No task assigned"
                    style={{ width: "100%", padding: 10, border: "1px solid #d1d5db", borderRadius: 8, backgroundColor: "#f9f9f9" }}
                  />
                </div>
              </div>

              {/* Save Button */}
              <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
                <button
                  style={{
                    background: "#16a34a",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontWeight: 600
                  }}
                  onClick={saveProfileToServer}
                >
                  Save Changes
                </button>
                <button
                  style={{
                    background: "#f3f4f6",
                    color: "#374151",
                    border: "1px solid #d1d5db",
                    padding: "10px 20px",
                    borderRadius: 8,
                    cursor: "pointer"
                  }}
                  onClick={() => {
                    // Reset to original values if needed
                    setProfile((p) => ({ ...p, name: "", email: "", phone: "", staffRole: "Gardener", status: "Active", salary: 0 }));
                  }}
                >
                  Reset
                </button>
              </div>

              <p style={{ fontSize: 12, opacity: 0.7, marginTop: 15, borderTop: "1px solid #e5e7eb", paddingTop: 10 }}>
                💡 Profile changes are saved to database on Save. Admin can also manage staff from admin panel.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Staff;