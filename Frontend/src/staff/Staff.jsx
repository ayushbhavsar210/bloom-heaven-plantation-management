// src/Staff.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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
   Chart seed (fallback)
   ========================= */
const FALLBACK_MONTHLY = [
  { month: "Sep", tasks: 10 },
  { month: "Oct", tasks: 15 },
  { month: "Nov", tasks: 12 },
  { month: "Dec", tasks: 18 },
  { month: "Jan", tasks: 16 },
  { month: "Feb", tasks: 22 },
];

/* =========================
   Staff Panel Component
   ========================= */
function Staff() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");

  const [profile, setProfile] = useState({
    name: "Staff Member",
    role: "Gardener",
    status: "Active",
    email: "staff@mail.com",
    phone: "",
    avatar: "",
  });

  const [orders, setOrders] = useState(initialOrders);
  const [tasks, setTasks] = useState(initialTasks);
  const [services] = useState(initialServices);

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

  // Chat
  const [chatMessages, setChatMessages] = useState([]);
  const [chatText, setChatText] = useState("");

  /* =========================
     Auth Check
     ========================= */
  useEffect(() => {
    const staff = localStorage.getItem(LS_KEYS.staffAuth);
    if (!staff) {
      navigate("/staff", { replace: true }); // your staff login route
    }
  }, [navigate]);

  /* =========================
     Load from localStorage
     ========================= */
  useEffect(() => {
    const p = localStorage.getItem(LS_KEYS.profile);
    const t = localStorage.getItem(LS_KEYS.tasks);
    const o = localStorage.getItem(LS_KEYS.orders);
    const c = localStorage.getItem(LS_KEYS.chat);

    if (p) setProfile(safeParse(p, profile));
    if (t) setTasks(safeParse(t, initialTasks));
    if (o) setOrders(safeParse(o, initialOrders));
    if (c) setChatMessages(safeParse(c, []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* =========================
     Persist to localStorage
     ========================= */
  useEffect(() => {
    localStorage.setItem(LS_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.tasks, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.chat, JSON.stringify(chatMessages));
  }, [chatMessages]);

  /* =========================
     Timer tick (for live display)
     ========================= */
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  /* =========================
     Sync chat across tabs/windows
     ========================= */
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === LS_KEYS.chat) {
        const next = safeParse(e.newValue, []);
        setChatMessages(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  /* =========================
     Sidebar Tabs
     ========================= */
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "tasks", label: "My Tasks", icon: "🧑‍🌾" },
    { id: "orders", label: "Orders", icon: "🧾" },
    { id: "services", label: "Services", icon: "🛠️" },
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

  /* =========================
     Chat with Admin
     ========================= */
  const sendChat = () => {
    const text = chatText.trim();
    if (!text) return;

    const msg = {
      id: Date.now(),
      from: "staff",
      name: profile.name,
      text,
      time: new Date().toLocaleString(),
    };

    setChatMessages((prev) => [...prev, msg]);
    setChatText("");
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
     Chart Data (by createdAt month)
     ========================= */
  const chartData = useMemo(() => {
    const monthMap = {};
    tasks.forEach((t) => {
      const d = t.createdAt || isoDate();
      const month = new Date(d).toLocaleString("en-US", { month: "short" });
      monthMap[month] = (monthMap[month] || 0) + 1;
    });

    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const data = months.filter((m) => monthMap[m]).map((m) => ({ month: m, tasks: monthMap[m] }));
    return data.length ? data : FALLBACK_MONTHLY;
  }, [tasks]);

  /* =========================
     Filters
     ========================= */
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSearch =
        t.task.toLowerCase().includes(taskSearch.toLowerCase()) ||
        t.location.toLowerCase().includes(taskSearch.toLowerCase());

      const matchesStatus =
        taskStatusFilter === "All" || t.status === taskStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tasks, taskSearch, taskStatusFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.customerName.toLowerCase().includes(orderSearch.toLowerCase());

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
    localStorage.removeItem(LS_KEYS.staffAuth);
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
                onChange={(e) => updateOrderStatus(o.id, e.target.value)}
              >
                <option>Pending</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>

              <button disabled={!canMarkPaid} onClick={() => markOrderPaid(o.id)}>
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
        <h2>🌿 Staff Panel</h2>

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
            <h2>Dashboard</h2>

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
              <h2>My Tasks</h2>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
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

            <CommonTable data={filteredTasks} columns={taskColumns} showSelection={false} />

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
            </div>

            <CommonTable data={filteredOrders} columns={orderColumns} showSelection={false} />
          </div>
        )}

        {/* Services */}
        {activeTab === "services" && (
          <div>
            <h2>Services</h2>

            {services.map((service) => (
              <div key={service.id} className="service-card">
                <h3>{service.title}</h3>
                <p>₹{service.price}</p>
                <ul>
                  {service.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Chat */}
        {activeTab === "chat" && (
          <div>
            <h2>Chat with Admin</h2>

            <div className="service-card" style={{ marginBottom: 12 }}>
              <div style={{ maxHeight: 360, overflow: "auto", paddingRight: 6 }}>
                {chatMessages.length === 0 ? (
                  <p style={{ margin: 0 }}>No messages yet.</p>
                ) : (
                  chatMessages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        marginBottom: 10,
                        padding: 10,
                        borderRadius: 12,
                        background: m.from === "staff" ? "rgba(34,197,94,0.10)" : "rgba(59,130,246,0.10)",
                        border: "1px solid rgba(0,0,0,0.06)",
                      }}
                    >
                      <div style={{ fontSize: 12, opacity: 0.75 }}>
                        <b>{m.from === "staff" ? (m.name || "Staff") : "Admin"}</b> • {m.time}
                      </div>
                      <div style={{ marginTop: 6 }}>{m.text}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="filters-row" style={{ marginTop: 0 }}>
              <input
                placeholder="Type message..."
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendChat();
                }}
              />
              <button onClick={sendChat}>Send</button>
              <button onClick={() => setChatMessages([])}>Clear</button>
            </div>

            <p style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>
              Note: This chat is stored in <b>localStorage</b> key: <code>{LS_KEYS.chat}</code>. Admin panel can read/write the same key.
            </p>
          </div>
        )}

        {/* Profile */}
        {activeTab === "profile" && (
          <div>
            <h2>My Profile</h2>

            <div className="service-card">
              <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
                <img
                  src={profile.avatar || "https://via.placeholder.com/100"}
                  alt="avatar"
                  style={{ width: 100, height: 100, borderRadius: 16, objectFit: "cover" }}
                />
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{profile.name}</div>
                  <div style={{ opacity: 0.75 }}>{profile.role}</div>
                  <div style={{ opacity: 0.75 }}>Status: {profile.status}</div>
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <input type="file" accept="image/*" onChange={handleAvatarUpload} />
              </div>

              <div style={{ marginTop: 12, display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                <input
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Name"
                />
                <input
                  value={profile.role}
                  onChange={(e) => setProfile((p) => ({ ...p, role: e.target.value }))}
                  placeholder="Role"
                />
                <input
                  value={profile.email}
                  onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Email"
                />
                <input
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="Phone"
                />
              </div>

              <p style={{ fontSize: 12, opacity: 0.7, marginTop: 10 }}>
                Profile auto-saves to localStorage.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Staff;