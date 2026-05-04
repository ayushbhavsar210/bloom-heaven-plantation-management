// src/Admin.js
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "./Admin.css";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import CountUp from "react-countup";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  ResponsiveContainer,
} from "recharts";
import CommonTable from "../components/CommonTable";
import { API_BASE } from "../utils/apiBase";

/* =========================
   Constants & Helpers
   ========================= */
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

const initialServices = [
  {
    id: 1,
    title: "Garden Maintenance",
    price: 5000,
    durationDays: 30,
    img: "img/service-1.jpg",
    steps: [
      "Inspect plants, soil, and garden area",
      "Remove weeds and dry leaves",
      "Water plants and apply organic fertilizers",
    ],
    isActive: true,
  },
  {
    id: 2,
    title: "Lawn Care",
    price: 4000,
    durationDays: 15,
    img: "img/service-2.jpg",
    steps: [
      "Mow grass evenly",
      "Trim edges and remove weeds",
      "Apply fertilizers and pest control if required",
    ],
    isActive: true,
  },
  {
    id: 3,
    title: "Plantation Services",
    price: 6000,
    durationDays: 20,
    img: "img/service-3.jpg",
    steps: [
      "Select suitable plants for the space",
      "Prepare soil with nutrients",
      "Plant and water properly",
    ],
    isActive: true,
  },
  {
    id: 4,
    title: "Irrigation Management",
    price: 7000,
    durationDays: 30,
    img: "img/service-4.jpg",
    steps: [
      "Analyze water requirement",
      "Install drip or sprinkler system",
      "Schedule watering cycles",
    ],
    isActive: true,
  },
  {
    id: 5,
    title: "Pruning & Trimming",
    price: 3500,
    durationDays: 10,
    img: "img/service-5.jpg",
    steps: [
      "Identify damaged branches",
      "Trim plants carefully",
      "Shape plants for better growth",
    ],
    isActive: true,
  },
  {
    id: 6,
    title: "Seasonal Care",
    price: 4500,
    durationDays: 25,
    img: "img/service-6.jpg",
    steps: [
      "Identify seasonal plant needs",
      "Apply season-specific care",
      "Protect plants from climate stress",
    ],
    isActive: true,
  },
];

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const padMonth = (value) => String(value).padStart(2, "0");

const buildYearToDateMonths = (referenceDate = new Date()) => {
  const months = [];

  const year = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth();

  for (let monthIndex = 0; monthIndex <= currentMonth; monthIndex += 1) {
    months.push({
      key: `${year}-${padMonth(monthIndex + 1)}`,
      monthIndex,
      year,
      month: MONTH_NAMES[monthIndex],
      label: MONTH_NAMES[monthIndex],
      shortLabel: MONTH_NAMES[monthIndex],
    });
  }

  return months;
};

const parseOrderDate = (order) => {
  const rawDate = order?.createdAtRaw || order?.createdAt || order?.date || order?.orderDate || order?.placedAt;
  const parsedDate = rawDate ? new Date(rawDate) : null;

  return parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;
};

const EMPTY_REPORT_STATS = {
  totalUsers: 0,
  activeUsers: 0,
  totalStaff: 0,
  activeStaff: 0,
  totalPlants: 0,
  outOfStockPlants: 0,
  totalPackages: 0,
  activePackages: 0,
  totalServices: 0,
  activeServices: 0,
  totalOrders: 0,
  pendingOrders: 0,
  inProgressOrders: 0,
  completedOrders: 0,
  cancelledOrders: 0,
  totalSubscriptions: 0,
  activeSubscriptions: 0,
  revenuePaid: 0,
};

// Validation helpers
const isAlphaSpace = (value) => /^[A-Za-z\s]+$/.test((value || "").trim());

const isPositiveNumber = (value) => {
  const n = Number(value);
  return !Number.isNaN(n) && n > 0;
};

const isNonNegativeInteger = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0;
};

const formatInrAmount = (value) => {
  const amount = Number(value || 0);
  return `Rs ${amount.toLocaleString("en-IN")}`;
};

/* =========================
   Main Admin Component
   ========================= */
function Admin() {
  const navigate = useNavigate();
  const { currentUser, accessToken, logout } = useAuth();

  const apiCall = useCallback(
    async (url, options = {}) => {
      const headers = {
        ...options.headers,
      };

      // Do not force JSON Content-Type for FormData uploads; browser sets multipart boundary automatically.
      if (!(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
      }

      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }

      return fetch(url, {
        ...options,
        headers,
      });
    },
    [accessToken]
  );

  // -----------------------------
  // Theme (Light / Dark)
  // -----------------------------
  const [theme, setTheme] = useState("light");
  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // -----------------------------
  // Auth Check
  // -----------------------------
  useEffect(() => {
    const isAdmin = String(currentUser?.role || "").toLowerCase() === "admin";

    if (!isAdmin || !accessToken) {
      navigate("/login", { replace: true });
    }
  }, [currentUser, accessToken, navigate]);

  // -----------------------------
  // Sidebar Navigation Tabs
  // -----------------------------
  const tabs = [
    { id: "users", label: "Users", icon: "👥" },
    { id: "staff", label: "Staff", icon: "👨‍🌾" },
    { id: "plantation", label: "Plantation", icon: "🌱" },
    { id: "packages", label: "Packages", icon: "📦" },
    { id: "orders", label: "Orders", icon: "🧾" },
    { id: "services", label: "Services", icon: "🛠️" },
    { id: "complaints", label: "Support", icon: "📞" },
    { id: "chat", label: "Chat with Staff", icon: "💬" },
    { id: "reports", label: "Reports", icon: "📄" },
  ];

  const [activeTab, setActiveTab] = useState("dashboard");
  const [reportStats, setReportStats] = useState(EMPTY_REPORT_STATS);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");

  // ========================================
  // IMPROVED CHAT SYSTEM STATE
  // ========================================
  const [chatStaffList, setChatStaffList] = useState([]);
  const [selectedChatStaff, setSelectedChatStaff] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatText, setChatText] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");
  const [unreadCounts, setUnreadCounts] = useState({});
  const chatMessagesContainerRef = useRef(null);
  const previousChatStaffIdRef = useRef(null);
  const previousMessageCountRef = useRef(0);

  const getFriendlyChatError = (error, fallbackMessage) => {
    const rawMessage = String(error?.message || "").toLowerCase();

    if (
      rawMessage.includes("econnrefused") ||
      rawMessage.includes("proxy error") ||
      rawMessage.includes("failed to fetch") ||
      rawMessage.includes("networkerror") ||
      rawMessage.includes("non-json response")
    ) {
      return "Chat service is temporarily unavailable. Please try again in a moment.";
    }

    if (
      rawMessage.includes("token expired") ||
      rawMessage.includes("invalid token") ||
      rawMessage.includes("access denied")
    ) {
      return "Session expired. Please login again.";
    }

    return fallbackMessage;
  };

  const parseJsonResponse = async (response) => {
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      const text = await response.text();
      const parseError = new Error(`Server returned non-JSON response (${response.status}). ${text.slice(0, 140)}`);
      parseError.status = response.status;
      throw parseError;
    }
    return response.json();
  };

  /**
   * Load all staff for chat selection (Admin view)
   */
  const loadChatStaffList = async () => {
    try {
      const response = await fetch(`${API_BASE}/chat/list`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
      });

      const result = await parseJsonResponse(response);
      if (response.ok && result?.success) {
        setChatStaffList(Array.isArray(result.data) ? result.data : []);
      } else {
        console.warn("Unable to load staff list for chat", result);
      }
    } catch (err) {
      console.error("Failed to load chat staff list:", err);
    }
  };

  /**
   * Load chat messages with selected staff member
   */
  const loadChatMessages = async (staffId, options = {}) => {
    if (!staffId) return;

    const { showLoader = true } = options;

    try {
      if (showLoader) {
        setChatLoading(true);
      }
      setChatError("");

      // Convert ObjectId to string if needed
      const staffIdString = staffId.toString ? staffId.toString() : String(staffId);
      console.log("Loading chat for staffId:", staffIdString);

      const response = await fetch(
        `${API_BASE}/staff/chat?staffId=${staffIdString}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
          },
        }
      );

      console.log("Chat response status:", response.status);
      const result = await parseJsonResponse(response);
      console.log("Chat response data:", result);

      if (response.ok && result?.success) {
        setChatMessages(Array.isArray(result.data) ? result.data : []);

        // Mark messages as read
        try {
          await fetch(`${API_BASE}/staff/chat/mark-read`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
            },
            body: JSON.stringify({ staffId: staffIdString }),
          });
        } catch (err) {
          console.error("Failed to mark messages as read:", err);
        }
      } else {
        const errorMsg = getFriendlyChatError(
          new Error(result?.message || ""),
          "Unable to load chat history right now. Please try again."
        );
        setChatError(errorMsg);
        console.warn("Unable to load chat messages", result);
      }
    } catch (err) {
      console.error("Failed to load chat messages:", err);
      setChatError(
        getFriendlyChatError(
          err,
          "Unable to load chat history right now. Please try again."
        )
      );
    } finally {
      if (showLoader) {
        setChatLoading(false);
      }
    }
  };

  /**
   * Load unread message counts
   */
  const loadUnreadCounts = async () => {
    try {
      const response = await fetch(`${API_BASE}/chat/unread`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
      });

      const result = await parseJsonResponse(response);
      if (response.ok && result?.success) {
        const counts = {};
        (result.data || []).forEach((item) => {
          counts[item.staffId] = item.unreadCount;
        });
        setUnreadCounts(counts);
      }
    } catch (err) {
      console.error("Failed to load unread counts:", err);
    }
  };

  /**
   * Handle staff selection for chat
   */
  const handleSelectStaff = (staff) => {
    setSelectedChatStaff(staff);
    previousMessageCountRef.current = 0;
    if (staff._id) {
      loadChatMessages(staff._id);
    }
  };

  useEffect(() => {
    const container = chatMessagesContainerRef.current;
    if (!container) return;

    const currentStaffId = selectedChatStaff?._id || null;
    const isStaffChanged = previousChatStaffIdRef.current !== currentStaffId;
    const hasNewMessages = chatMessages.length > previousMessageCountRef.current;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    const isNearBottom = distanceFromBottom < 80;

    if (isStaffChanged || previousMessageCountRef.current === 0) {
      container.scrollTop = container.scrollHeight;
    } else if (hasNewMessages && isNearBottom) {
      container.scrollTop = container.scrollHeight;
    }

    previousChatStaffIdRef.current = currentStaffId;
    previousMessageCountRef.current = chatMessages.length;
  }, [chatMessages, selectedChatStaff?._id]);

  /**
   * Send chat message to selected staff
   */
  const sendAdminChat = async () => {
    const text = String(chatText || "").trim();
    if (!text || !selectedChatStaff) {
      alert("Please select a staff member and type a message");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/staff/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
        body: JSON.stringify({
          senderType: "admin",
          senderName: currentUser?.name || "Admin",
          senderUsername: currentUser?.username || "admin",
          text,
          staffId: selectedChatStaff._id,
        }),
      });

      const result = await parseJsonResponse(response);
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to send chat message");
      }

      setChatMessages((prev) => [...prev, result.data]);
      setChatText("");
    } catch (err) {
      console.error("Failed to send admin chat:", err);
      setChatError(
        getFriendlyChatError(
          err,
          "Unable to send message right now. Please try again."
        )
      );
      setTimeout(() => setChatError(""), 3000);
    }
  };

  // Load staff list and poll for updates
  useEffect(() => {
    if (activeTab === "chat") {
      loadChatStaffList();
      loadUnreadCounts();

      const staffInterval = setInterval(loadChatStaffList, 5000);
      const unreadInterval = setInterval(loadUnreadCounts, 3000);

      return () => {
        clearInterval(staffInterval);
        clearInterval(unreadInterval);
      };
    }
  }, [activeTab, accessToken]);

  // Poll for new messages from selected staff
  useEffect(() => {
    if (selectedChatStaff?._id && activeTab === "chat") {
      const messageInterval = setInterval(() => {
        loadChatMessages(selectedChatStaff._id, { showLoader: false });
      }, 2000);

      return () => clearInterval(messageInterval);
    }
  }, [selectedChatStaff, activeTab]);

  const handleLogout = () => {
    logout();
    alert("Admin Logged Out Successfully!");
    navigate("/login");
  };

  // -----------------------------
  // Users State & Handlers
  // -----------------------------
  const [users, setUsers] = useState([]);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState("All");
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");

  const formatJoinDate = useCallback((value) => {
    if (!value) return "-";
    const dateObj = new Date(value);
    if (Number.isNaN(dateObj.getTime())) return "-";
    return dateObj.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, []);

  const normalizeUsers = useCallback((rawUsers = []) => {
    const sortedUsers = [...rawUsers].sort((a, b) => {
      const aTime = new Date(a.createdAt || 0).getTime();
      const bTime = new Date(b.createdAt || 0).getTime();
      return bTime - aTime;
    });

    return sortedUsers.map((u, index) => {
      const normalizedStatus = String(u.status || "Active").toLowerCase();
      return {
        id: u._id,
        userId: `U${index + 1}`,
        name: u.name || u.fullName || "User",
        email: u.email || "-",
        phone: u.phone || u.phoneNumber || "-",
        joinDate: formatJoinDate(u.createdAt),
        role: u.role || "User",
        status: normalizedStatus === "inactive" ? "Inactive" : "Active",
      };
    });
  }, [formatJoinDate]);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError("");
    try {
      const response = await apiCall(`${API_BASE}/users?excludeUserType=staff`);
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load users");
      }

      setUsers(normalizeUsers(result.data || []));
    } catch (error) {
      setUsersError(error.message || "Unable to fetch users");
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  }, [normalizeUsers]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const toggleUserStatus = useCallback(async (user) => {
    if (String(user.role || "").toLowerCase() === "admin") {
      alert("Admin user status cannot be changed.");
      return;
    }

    try {
      const nextStatus = user.status === "Active" ? "Inactive" : "Active";
      const response = await apiCall(`${API_BASE}/users/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to update user status");
      }

      await fetchUsers();
    } catch (error) {
      alert(error.message || "Unable to update user status");
    }
  }, [fetchUsers]);

  const deleteUser = useCallback(async (user) => {
    if (String(user.role || "").toLowerCase() === "admin") {
      alert("Admin user cannot be deleted.");
      return;
    }

    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        const response = await apiCall(`${API_BASE}/users/${user.id}`, {
          method: "DELETE",
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to delete user");
        }

        await fetchUsers();
      } catch (error) {
        alert(error.message || "Unable to delete user");
      }
    }
  }, [fetchUsers]);

  const userStats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === "Active").length;
    const inactive = users.filter((u) => u.status === "Inactive").length;
    return { total, active, inactive };
  }, [users]);

  const filteredUsers = useMemo(
    () =>
      users.filter((u) => {
        const matchesSearch =
          u.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
          u.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
          String(u.userId).toLowerCase().includes(userSearchTerm.toLowerCase()) ||
          String(u.phone).toLowerCase().includes(userSearchTerm.toLowerCase());
        const matchesStatus =
          userStatusFilter === "All" || u.status === userStatusFilter;
        return matchesSearch && matchesStatus;
      }),
    [users, userSearchTerm, userStatusFilter]
  );

  // -----------------------------
  // Staff State & Handlers
  // -----------------------------
  const [staffList, setStaffList] = useState([]);
  const [staffForm, setStaffForm] = useState({
    username: "",
    name: "",
    role: "",
    password: "",
    salary: "",
    email: "",
    phoneNumber: "",
    city: "",
    imageFile: null,
    imagePreview: null,
  });
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffError, setStaffError] = useState("");

  const staffTableData = useMemo(() => {
    const sorted = [...staffList].sort((a, b) => {
      const aTime = new Date(a.createdAt || 0).getTime();
      const bTime = new Date(b.createdAt || 0).getTime();
      return bTime - aTime;
    });

    return sorted.map((s) => ({
      ...s,
      staffId: s.id || s._id || "",
      salary: normalizeAmount(s.salary),
    }));
  }, [staffList]);

  const staffStats = useMemo(() => {
    const total = staffList.length;
    const active = staffList.filter((s) => s.isActive).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [staffList]);

  const handleStaffInputChange = (e) => {
    const { name, value } = e.target;
    setStaffForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleStaffImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setStaffForm((prev) => ({
          ...prev,
          imageFile: file,
          imagePreview: ev.target?.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const normalizeStaff = useCallback((rawStaff = []) =>
    rawStaff.map((s) => {
      const status = s.status;
      const isActive =
        typeof status === "boolean"
          ? status
          : String(status || (s.isActive ? "Active" : "Inactive")).toLowerCase() !== "inactive";

      return {
        id: s._id,
        username: s.username || "",
        name: s.name || s.fullName || "-",
        role: s.role || "-",
        email: s.email || "-",
        phoneNumber: s.phoneNumber || "-",
        city: s.city || "-",
        image: s.image || "",
        assignedTask: s.assignedTask || "",
        salary: normalizeAmount(s.salary || 0),
        isActive,
        lastPaidOn: s.lastPaidOn || "-",
        createdAt: s.createdAt || null,
      };
    }), []);

  const fetchStaff = useCallback(async () => {
    setStaffLoading(true);
    setStaffError("");
    try {
      let response = await apiCall(`${API_BASE}/staff`);
      let result = await response.json();

      // Fallback for setups where staff is fetched via users endpoint
      if (!response.ok || !result?.success) {
        response = await apiCall(`${API_BASE}/users?userType=staff`);
        result = await response.json();
      }

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load staff");
      }

      setStaffList(normalizeStaff(result.data || []));
    } catch (error) {
      setStaffError(error.message || "Unable to load staff");
      setStaffList([]);
    } finally {
      setStaffLoading(false);
    }
  }, [normalizeStaff]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const resetStaffForm = () => {
    setStaffForm({
      username: "",
      name: "",
      role: "",
      password: "",
      salary: "",
      email: "",
      phoneNumber: "",
      city: "",
      imageFile: null,
      imagePreview: null,
    });
  };

  const validateStaffForm = () => {
    if (!staffForm.username.trim()) {
      alert("Username is required.");
      return false;
    }
    if (!staffForm.name.trim() || !isAlphaSpace(staffForm.name)) {
      alert("Name is required and should contain only letters and spaces.");
      return false;
    }
    if (!staffForm.role.trim() || !isAlphaSpace(staffForm.role)) {
      alert("Role is required and should contain only letters and spaces.");
      return false;
    }
    if (!staffForm.password || staffForm.password.length < 6) {
      alert("Password is required and must be at least 6 characters.");
      return false;
    }
    if (!isPositiveNumber(staffForm.salary)) {
      alert("Salary must be a positive number.");
      return false;
    }
    if (!staffForm.email.trim()) {
      alert("Email is required.");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(staffForm.email.trim())) {
      alert("Please enter a valid email address.");
      return false;
    }
    if (!staffForm.phoneNumber.trim()) {
      alert("Phone number is required.");
      return false;
    }
    if (!/^\d{10}$/.test(staffForm.phoneNumber.replace(/\D/g, ""))) {
      alert("Please enter a valid 10-digit phone number.");
      return false;
    }
    if (!staffForm.city.trim()) {
      alert("City is required.");
      return false;
    }
    if (!staffForm.imageFile) {
      alert("Please upload a staff image.");
      return false;
    }
    return true;
  };

  const addStaff = async () => {
    if (!validateStaffForm()) return;

    try {
      let imageUrl = "";

      // Upload image first if it exists
      if (staffForm.imageFile) {
        const formData = new FormData();
        formData.append("file", staffForm.imageFile);
        formData.append("folder", "staff");

        const uploadResponse = await apiCall(`${API_BASE}/upload`, {
          method: "POST",
          body: formData,
        });

        let uploadResult;
        const contentType = uploadResponse.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          uploadResult = await uploadResponse.json();
        } else {
          const text = await uploadResponse.text();
          throw new Error(`Upload error (non-JSON response): ${text.substring(0, 500)}`);
        }

        if (!uploadResponse.ok || !uploadResult?.success) {
          throw new Error(uploadResult?.message || "Failed to upload image");
        }

        imageUrl = uploadResult.fileUrl || uploadResult.filename || uploadResult.filepath || "";
      }

      // Then create staff with all fields including image
      const response = await apiCall(`${API_BASE}/staff`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: staffForm.username.trim() || staffForm.name.trim(),
          name: staffForm.name.trim(),
          role: staffForm.role.trim(),
          password: staffForm.password,
          salary: Number(staffForm.salary),
          email: staffForm.email.trim(),
          phoneNumber: staffForm.phoneNumber.trim(),
          city: staffForm.city.trim(),
          image: imageUrl,
        }),
      });

      let result;

      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        result = await response.json();
      } else {
        const text = await response.text();
        throw new Error(`Server error (non-JSON response): ${text.substring(0, 500)}`);
      }

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to create staff");
      }

      alert("Staff created successfully!");
      resetStaffForm();
      await fetchStaff();
    } catch (error) {
      alert(error.message || "Unable to create staff");
    }
  };

  const deleteStaff = useCallback(async (id) => {
    if (window.confirm("Are you sure you want to delete this staff member?")) {
      try {
        const response = await apiCall(`${API_BASE}/staff/${id}`, {
          method: "DELETE",
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to delete staff");
        }

        await fetchStaff();
      } catch (error) {
        alert(error.message || "Unable to delete staff");
      }
    }
  }, [fetchStaff]);

  const toggleStaffActive = useCallback(async (staff) => {
    try {
      const nextStatus = staff.isActive ? "Inactive" : "Active";
      const response = await apiCall(`${API_BASE}/staff/${staff.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to update staff status");
      }

      await fetchStaff();
    } catch (error) {
      alert(error.message || "Unable to update staff status");
    }
  }, [fetchStaff]);

  const markStaffSalaryPaid = useCallback(async (id) => {
    const today = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    try {
      const response = await apiCall(`${API_BASE}/staff/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ lastPaidOn: today }),
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to update salary date");
      }

      await fetchStaff();
    } catch (error) {
      alert(error.message || "Unable to update salary date");
    }
  }, [fetchStaff]);

  // -----------------------------
  // Plantations State & Handlers
  // -----------------------------
  const [plants, setPlants] = useState([]);
  const [plantLoading, setPlantLoading] = useState(false);
  const [plantError, setPlantError] = useState("");
  const [plantForm, setPlantForm] = useState({
    title: "",
    name: "",
    img: "",
    imageFile: null,
    imagePreview: null,
    price: "",
    stock: "",
    ph: "",
    sunlight: "",
    watering: "",
    soil: "",
    maintenance: "",
    astrology: "",
    placement: "",
    benefitsText: "",
  });
  const [plantEditId, setPlantEditId] = useState(null);
  const [plantCategoryFilter, setPlantCategoryFilter] = useState("All");

  const plantTitles = useMemo(
    () => ["All", ...new Set(plants.map((p) => p.title).filter(Boolean))],
    [plants]
  );

  const normalizePlant = useCallback(
    (p) => ({
      id: p._id,
      title: p.title || "Uncategorized",
      name: p.name || "-",
      img: p.img || "",
      price: Number(p.price || 0),
      stock: Number(p.stock || 0),
      ph: p.ph || "-",
      sunlight: p.sunlight || "-",
      watering: p.watering || "-",
      soil: p.soil || "-",
      maintenance: p.maintenance || "-",
      astrology: p.astrology || "",
      placement: p.placement || "",
      benefits: Array.isArray(p.benefits) ? p.benefits : [],
      isAvailable: Number(p.stock || 0) > 0,
    }),
    []
  );

  const fetchPlants = useCallback(async () => {
    setPlantLoading(true);
    setPlantError("");
    try {
      const response = await apiCall(`${API_BASE}/plants`);
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load plants");
      }

      setPlants((result.data || []).map(normalizePlant));
    } catch (error) {
      setPlantError(error.message || "Unable to load plants");
      setPlants([]);
    } finally {
      setPlantLoading(false);
    }
  }, [normalizePlant]);

  useEffect(() => {
    fetchPlants();
  }, [fetchPlants]);

  const handlePlantFormChange = (e) => {
    const { name, value } = e.target;
    setPlantForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlantImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPlantForm((prev) => ({
        ...prev,
        imageFile: file,
        imagePreview: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const resetPlantForm = () => {
    setPlantEditId(null);
    setPlantForm({
      title: "",
      name: "",
      img: "",
      imageFile: null,
      imagePreview: null,
      price: "",
      stock: "",
      ph: "",
      sunlight: "",
      watering: "",
      soil: "",
      maintenance: "",
      astrology: "",
      placement: "",
      benefitsText: "",
    });
  };

  const validatePlantForm = () => {
    if (!plantForm.title.trim()) {
      alert("Title is required.");
      return false;
    }
    if (!plantForm.name.trim()) {
      alert("Plant name is required.");
      return false;
    }
    // Check if there's an image file or existing image URL when editing
    if (!plantEditId && !plantForm.imageFile) {
      alert("Please upload an image.");
      return false;
    }
    if (plantEditId && !plantForm.imageFile && !plantForm.img) {
      alert("Please upload an image or keep the existing one.");
      return false;
    }
    if (!isPositiveNumber(plantForm.price)) {
      alert("Price must be a positive number.");
      return false;
    }
    if (!isNonNegativeInteger(plantForm.stock)) {
      alert("Stock must be a non-negative integer.");
      return false;
    }
    return true;
  };

  const handlePlantSubmit = async (e) => {
    e.preventDefault();
    if (!validatePlantForm()) return;

    try {
      let imageUrl = plantForm.img; // Use existing URL if editing without changing image

      // Upload image if there's a new file
      if (plantForm.imageFile) {
        const formData = new FormData();
        formData.append("file", plantForm.imageFile);

        const uploadResponse = await apiCall(`${API_BASE}/upload`, {
          method: "POST",
          body: formData,
        });

        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok || !uploadResult?.success) {
          throw new Error(uploadResult?.message || "Failed to upload image");
        }

        imageUrl = uploadResult.fileUrl;
      }

      const payload = {
        title: plantForm.title.trim(),
        name: plantForm.name.trim(),
        img: imageUrl,
        price: Number(plantForm.price),
        stock: Number(plantForm.stock),
        ph: plantForm.ph.trim(),
        sunlight: plantForm.sunlight.trim(),
        watering: plantForm.watering.trim(),
        soil: plantForm.soil.trim(),
        maintenance: plantForm.maintenance.trim(),
        astrology: plantForm.astrology.trim(),
        placement: plantForm.placement.trim(),
        benefits: plantForm.benefitsText
          .split(/\r?\n|,/)
          .map((b) => b.trim())
          .filter(Boolean),
      };

      const response = await apiCall(
        plantEditId ? `${API_BASE}/plants/${plantEditId}` : `${API_BASE}/plants`,
        {
          method: plantEditId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to save plant");
      }

      alert(plantEditId ? "Plant updated successfully!" : "Plant added successfully!");
      resetPlantForm();
      await fetchPlants();
    } catch (error) {
      alert(error.message || "Unable to save plant");
    }
  };

  const editPlant = useCallback((plant) => {
    setPlantEditId(plant.id);
    setPlantForm({
      title: plant.title || "",
      name: plant.name || "",
      img: plant.img || "",
      imageFile: null,
      imagePreview: plant.img ? `${API_BASE.replace("/api", "")}${plant.img}` : null,
      price: String(plant.price || ""),
      stock: String(plant.stock || 0),
      ph: plant.ph || "",
      sunlight: plant.sunlight || "",
      watering: plant.watering || "",
      soil: plant.soil || "",
      maintenance: plant.maintenance || "",
      astrology: plant.astrology || "",
      placement: plant.placement || "",
      benefitsText: Array.isArray(plant.benefits) ? plant.benefits.join("\n") : "",
    });
  }, []);

  const deletePlant = useCallback(async (id) => {
    if (window.confirm("Delete this plant?")) {
      try {
        const response = await apiCall(`${API_BASE}/plants/${id}`, {
          method: "DELETE",
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to delete plant");
        }
        await fetchPlants();
      } catch (error) {
        alert(error.message || "Unable to delete plant");
      }
    }
  }, [fetchPlants]);

  const filteredPlants = useMemo(
    () =>
      plantCategoryFilter === "All"
        ? plants
        : plants.filter((p) => p.title === plantCategoryFilter),
    [plants, plantCategoryFilter]
  );

  // -----------------------------
  // Packages State & Handlers
  // -----------------------------
  const [packages, setPackages] = useState([]);
  const [packageLoading, setPackageLoading] = useState(false);
  const [packageError, setPackageError] = useState("");
  const [packageForm, setPackageForm] = useState({
    name: "",
    duration: "month",
    price: "",
    featuresText: "",
    description: "",
    isActive: "Active",
  });
  const [packageEditId, setPackageEditId] = useState(null);

  const resetPackageForm = () => {
    setPackageEditId(null);
    setPackageForm({
      name: "",
      duration: "month",
      price: "",
      featuresText: "",
      description: "",
      isActive: "Active",
    });
  };

  const buildPackageButtonLabel = (name) => {
    const cleanName = String(name || "").trim();
    return cleanName ? `Select ${cleanName}` : "Select Package";
  };

  const normalizePackage = useCallback(
    (pkg) => ({
      id: pkg._id,
      name: pkg.name || "-",
      duration: pkg.duration || "month",
      price: Number(pkg.price || 0),
      features: Array.isArray(pkg.features) ? pkg.features : [],
      description: pkg.description || "",
      buttonLabel: pkg.buttonLabel || "Choose Package",
      isActive: pkg.isActive !== false,
    }),
    []
  );

  const fetchPackages = useCallback(async () => {
    setPackageLoading(true);
    setPackageError("");
    try {
      const response = await apiCall(`${API_BASE}/packages`);
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load packages");
      }
      setPackages((result.data || []).map(normalizePackage));
    } catch (error) {
      setPackageError(error.message || "Unable to load packages");
      setPackages([]);
    } finally {
      setPackageLoading(false);
    }
  }, [normalizePackage]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const handlePackageChange = (e) => {
    const { name, value } = e.target;
    setPackageForm((prev) => ({ ...prev, [name]: value }));
  };

  const validatePackageForm = () => {
    if (!packageForm.name.trim()) {
      alert("Package name is required.");
      return false;
    }
    if (!isPositiveNumber(packageForm.price)) {
      alert("Price must be a positive number.");
      return false;
    }
    if (!packageForm.duration.trim()) {
      alert("Duration is required.");
      return false;
    }
    if (!packageForm.featuresText.trim()) {
      alert("Please add features (one per line or comma separated).");
      return false;
    }
    if (!packageForm.description.trim()) {
      alert("Description is required.");
      return false;
    }
    return true;
  };

  const addOrUpdatePackage = async (e) => {
    e.preventDefault();
    if (!validatePackageForm()) return;

    const payload = {
      name: packageForm.name.trim(),
      duration: packageForm.duration.trim(),
      price: Number(packageForm.price),
      features: packageForm.featuresText
        .split(/\r?\n|,/) 
        .map((f) => f.trim())
        .filter(Boolean),
      description: packageForm.description.trim(),
      buttonLabel: buildPackageButtonLabel(packageForm.name),
      isActive: packageForm.isActive === "Active",
    };

    try {
      const response = await apiCall(
        packageEditId ? `${API_BASE}/packages/${packageEditId}` : `${API_BASE}/packages`,
        {
          method: packageEditId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to save package");
      }

      alert(packageEditId ? "Package updated successfully!" : "Package added successfully!");
      resetPackageForm();
      await fetchPackages();
    } catch (error) {
      alert(error.message || "Unable to save package");
    }
  };

  const editPackage = useCallback((pkg) => {
    setPackageEditId(pkg.id);
    setPackageForm({
      name: pkg.name || "",
      duration: pkg.duration || "month",
      price: String(pkg.price || ""),
      featuresText: Array.isArray(pkg.features) ? pkg.features.join("\n") : "",
      description: pkg.description || "",
      isActive: pkg.isActive ? "Active" : "Inactive",
    });
  }, []);

  const deletePackage = useCallback(
    async (id) => {
      if (!window.confirm("Delete this package?")) return;
      try {
        const response = await apiCall(`${API_BASE}/packages/${id}`, {
          method: "DELETE",
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to delete package");
        }
        await fetchPackages();
      } catch (error) {
        alert(error.message || "Unable to delete package");
      }
    },
    [fetchPackages]
  );

  const togglePackageActive = useCallback(
    async (pkg) => {
      try {
        const response = await apiCall(`${API_BASE}/packages/${pkg.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...pkg,
            isActive: !pkg.isActive,
          }),
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to update status");
        }
        await fetchPackages();
      } catch (error) {
        alert(error.message || "Unable to update status");
      }
    },
    [fetchPackages]
  );
  // -----------------------------
  // Orders State & Handlers
  // -----------------------------
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [orderSearchTerm, setOrderSearchTerm] = useState("");

  const normalizeOrder = useCallback(
    (order) => ({
      id: order.orderId || `ORD${String(order._id || "").slice(-6)}`,
      dbId: order._id,
      customerName: order.customerName || order.username || "-",
      package:
        order.packageName ||
        order.service ||
        order.items?.map((item) => item.title).filter(Boolean).join(", ") ||
        "-",
      itemsCount:
        Number(order.itemsCount || 0) ||
        (Array.isArray(order.items)
          ? order.items.reduce(
              (count, item) => count + Number(item.quantity || 0),
              0
            )
          : 1),
      totalAmount: Number(order.amount || 0),
      status: order.status || "Pending",
      paymentStatus: order.paymentStatus || "Unpaid",
      assignedStaff: order.assignedStaff || "-",
      assignedStaffId: order.assignedStaffId || "",
      createdAtRaw: order.createdAt || order.date || order.orderDate || order.placedAt || null,
      hasAssignableTask:
        Boolean(order.packageName || order.service) ||
        (Array.isArray(order.items)
          ? order.items.some((item) => {
              const itemType = String(item.itemType || item.type || "")
                .trim()
                .toLowerCase();
              return itemType === "package" || itemType === "service";
            })
          : false),
      createdAt: order.date || new Date(order.createdAt).toLocaleDateString("en-IN"),
    }),
    []
  );

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const response = await apiCall(`${API_BASE}/orders`);
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load orders");
      }
      setOrders((result.data || []).map(normalizeOrder));
    } catch (error) {
      setOrdersError(error.message || "Unable to load orders");
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  }, [normalizeOrder]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateOrderStatus = useCallback(
    async (order, status) => {
      try {
        const response = await apiCall(`${API_BASE}/orders/${order.dbId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to update status");
        }
        await fetchOrders();
      } catch (error) {
        alert(error.message || "Unable to update order");
      }
    },
    [fetchOrders]
  );

  const markOrderPaid = useCallback(
    async (order) => {
      try {
        const response = await apiCall(`${API_BASE}/orders/${order.dbId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ paymentStatus: "Paid" }),
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to update payment");
        }
        await fetchOrders();
      } catch (error) {
        alert(error.message || "Unable to mark payment");
      }
    },
    [fetchOrders]
  );

  const cancelOrder = useCallback(
    async (order) => {
      if (window.confirm("Cancel this order?")) {
        await updateOrderStatus(order, "Cancelled");
      }
    },
    [updateOrderStatus]
  );

  const assignOrderToStaff = useCallback(
    async (order) => {
      if (!order?.hasAssignableTask) {
        alert("Task assignment is available only for Service/Package orders.");
        return;
      }

      const availableStaff = staffList.filter((staff) => staff.isActive);
      if (!availableStaff.length) {
        alert("No active staff available for assignment.");
        return;
      }

      const optionsText = availableStaff
        .map(
          (staff, index) =>
            `${index + 1}. ${staff.name} | ${staff.role || "Staff"} | ${staff.email || "-"}`
        )
        .join("\n");

      const selectedIndexRaw = prompt(
        `Select staff number for order ${order.id}:\n\n${optionsText}`,
        "1"
      );

      if (selectedIndexRaw === null) return;

      const selectedIndex = Number(selectedIndexRaw);
      if (
        !Number.isInteger(selectedIndex) ||
        selectedIndex < 1 ||
        selectedIndex > availableStaff.length
      ) {
        alert("Invalid selection. Please enter a valid staff number.");
        return;
      }

      const selectedStaff = availableStaff[selectedIndex - 1];

      try {
        const response = await apiCall(`${API_BASE}/orders/${order.dbId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            assignedStaff: selectedStaff.name,
            assignedStaffId: selectedStaff.id,
            assignedStaffUsername: selectedStaff.username || "",
            assignedStaffEmail: selectedStaff.email || "",
          }),
        });

        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to assign staff to order");
        }

        alert(`Order ${order.id} assigned to ${selectedStaff.name}.`);
        await fetchOrders();
      } catch (error) {
        alert(error.message || "Unable to assign staff");
      }
    },
    [fetchOrders, staffList]
  );

  const createOrderInvoiceDoc = useCallback(async (order) => {
    const doc = new jsPDF();
    const generatedOn = new Date().toLocaleString("en-IN");
    const company = {
      name: "Bloom Heaven",
      phone: "7041054335",
      email: "bloomheaven2533@gmail.com",
      address: "123 Street AV Road, Anand",
      logoPath: "/img/bloom.JPG",
    };

    const loadLogoDataUrl = () =>
      new Promise((resolve) => {
        const img = new Image();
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
          resolve(canvas.toDataURL("image/jpeg"));
        };
        img.onerror = () => resolve(null);
        img.src = company.logoPath;
      });

    const logoDataUrl = await loadLogoDataUrl();

    const formatItemsAsNumberedList = (value) => {
      const parts = String(value || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (!parts.length) {
        return "-";
      }

      return parts.map((item, index) => `${index + 1}. ${item}`).join("\n");
    };

    doc.setDrawColor(27, 94, 32);
    doc.setLineWidth(0.4);
    doc.line(10, 10, 200, 10);

    if (logoDataUrl) {
      doc.addImage(logoDataUrl, "JPEG", 95, 13, 20, 20);
    }

    doc.setFont("helvetica", "bold");
    doc.setTextColor(17, 70, 52);
    doc.setFontSize(18);
    doc.text(company.name, 105, 38, { align: "center" });

    doc.setTextColor(60, 60, 60);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.text(`Phone: ${company.phone}`, 105, 44, { align: "center" });
    doc.text(`Email: ${company.email}`, 105, 49, { align: "center" });
    doc.text(`Address: ${company.address}`, 105, 54, { align: "center" });

    doc.setDrawColor(210, 210, 210);
    doc.line(10, 58, 200, 58);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text("Order Invoice", 105, 67, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Generated on: ${generatedOn}`, 105, 73, { align: "center" });

    autoTable(doc, {
      startY: 80,
      head: [["Field", "Value"]],
      body: [
        ["Invoice ID", order.id],
        ["Customer", order.customerName],
        ["Product/Service", formatItemsAsNumberedList(order.package)],
        ["Order Date", order.createdAt],
        ["Order Status", order.status],
        ["Payment Status", order.paymentStatus],
        ["Total Amount", formatInrAmount(order.totalAmount)],
      ],
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [27, 94, 32] },
      columnStyles: {
        0: { cellWidth: 65 },
        1: { cellWidth: 115 },
      },
    });

    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      doc.setDrawColor(210, 210, 210);
      doc.line(10, 285, 200, 285);

      if (logoDataUrl) {
        doc.addImage(logoDataUrl, "JPEG", 12, 287, 8, 8);
      }

      doc.setFont("helvetica", "bold");
      doc.setTextColor(17, 70, 52);
      doc.setFontSize(10);
      doc.text(company.name, 24, 293);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(90, 90, 90);
      doc.setFontSize(9);
      doc.text(`Page ${page} of ${pageCount}`, 178, 293);
    }

    return doc;
  }, []);

  const viewOrderInvoice = useCallback(async (order) => {
    if (order.status !== "Completed") {
      alert("Invoice is available only for completed orders.");
      return;
    }

    const doc = await createOrderInvoiceDoc(order);
    const pdfBlob = doc.output("blob");
    const url = URL.createObjectURL(pdfBlob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }, [createOrderInvoiceDoc]);

  const downloadOrderInvoice = useCallback(async (order) => {
    if (order.status !== "Completed") {
      alert("Invoice is available only for completed orders.");
      return;
    }

    const doc = await createOrderInvoiceDoc(order);
    doc.save(`Invoice-${order.id}.pdf`);
  }, [createOrderInvoiceDoc]);

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        const matchesStatus =
          orderStatusFilter === "All" || o.status === orderStatusFilter;
        const matchesSearch =
          o.customerName
            .toLowerCase()
            .includes(orderSearchTerm.toLowerCase()) ||
          o.id.toLowerCase().includes(orderSearchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
      }),
    [orders, orderStatusFilter, orderSearchTerm]
  );

  // -----------------------------
  // Services State & Handlers
  // -----------------------------
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [servicesError, setServicesError] = useState("");
  const [serviceForm, setServiceForm] = useState({
    title: "",
    price: "",
    durationDays: "",
    stepsText: "",
    imageData: "",
  });
  const [serviceEditId, setServiceEditId] = useState(null);
  const [serviceSearchTerm, setServiceSearchTerm] = useState("");

  const normalizeService = useCallback(
    (service) => ({
      id: service._id || String(service.id || ""),
      title: service.title || service.serviceName || "-",
      price: Number(service.price || 0),
      durationDays: Number(service.durationDays || 30),
      img: service.img || "",
      steps: Array.isArray(service.steps)
        ? service.steps.filter(Boolean)
        : String(service.description || "")
            .split("\n")
            .map((step) => step.trim())
            .filter(Boolean),
      isActive:
        service.isActive !== undefined
          ? Boolean(service.isActive)
          : String(service.status || "Active").toLowerCase() !== "inactive",
    }),
    []
  );

  const seedServicesToDb = useCallback(async (sourceServices = []) => {
    for (const service of sourceServices) {
      await apiCall(`${API_BASE}/services`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: service.title || service.serviceName || "Garden Service",
          price: Number(service.price || 0),
          durationDays: Number(service.durationDays || 30),
          img: service.img || "",
          steps: Array.isArray(service.steps)
            ? service.steps
            : String(service.stepsText || service.description || "")
                .split("\n")
                .map((step) => step.trim())
                .filter(Boolean),
          isActive: service.isActive !== false,
        }),
      });
    }
  }, []);

  const fetchServices = useCallback(async () => {
    setServicesLoading(true);
    setServicesError("");
    try {
      let response = await apiCall(`${API_BASE}/services`);
      let result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load services");
      }

      if ((result.data || []).length === 0) {
        await seedServicesToDb(initialServices);

        response = await apiCall(`${API_BASE}/services`);
        result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to reload services after seeding");
        }
      }

      setServices((result.data || []).map(normalizeService));
    } catch (error) {
      setServicesError(error.message || "Unable to fetch services");
      setServices([]);
    } finally {
      setServicesLoading(false);
    }
  }, [normalizeService, seedServicesToDb]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const handleServiceChange = (e) => {
    const { name, value } = e.target;
    setServiceForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleServiceImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setServiceForm((prev) => ({
        ...prev,
        imageData: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const getStepsFromText = (text) =>
    text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  const validateServiceForm = () => {
    if (!serviceForm.title.trim()) {
      alert("Service title is required.");
      return null;
    }
    if (!isPositiveNumber(serviceForm.price)) {
      alert("Price must be a positive number.");
      return null;
    }
    if (!isPositiveNumber(serviceForm.durationDays)) {
      alert("Duration days must be a positive number.");
      return null;
    }
    const stepsArray = getStepsFromText(serviceForm.stepsText);
    if (stepsArray.length === 0) {
      alert("Please add at least one step (one per line).");
      return null;
    }
    return stepsArray;
  };

  const addOrUpdateService = async (e) => {
    e.preventDefault();
    const steps = validateServiceForm();
    if (!steps) return;

    const { title, price, durationDays, imageData } = serviceForm;
    const existing = services.find((s) => s.id === serviceEditId);

    let imageSrc;
    if (serviceEditId) {
      imageSrc = imageData || existing?.img;
    } else {
      imageSrc = imageData;
    }

    if (!imageSrc) {
      alert("Please upload a service image.");
      return;
    }

    try {
      const payload = {
        title: title.trim(),
        price: Number(price),
        durationDays: Number(durationDays),
        img: imageSrc,
        steps,
        isActive: serviceEditId ? existing?.isActive !== false : true,
      };

      if (serviceEditId) {
        const response = await apiCall(`${API_BASE}/services/${serviceEditId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to update service");
        }
        alert("Service updated successfully!");
      } else {
        const response = await apiCall(`${API_BASE}/services`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to add service");
        }
        alert("Service added successfully!");
      }

      setServiceForm({ title: "", price: "", durationDays: "", stepsText: "", imageData: "" });
      setServiceEditId(null);
      await fetchServices();
    } catch (error) {
      alert(error.message || "Unable to save service");
    }
  };

  const editService = useCallback((service) => {
    setServiceEditId(service.id);
    setServiceForm({
      title: service.title,
      price: service.price.toString(),
      durationDays: String(service.durationDays || ""),
      stepsText: service.steps.join("\n"),
      imageData: service.img || "",
    });
  }, []);

  const deleteService = useCallback(async (id) => {
    if (!window.confirm("Delete this service?")) return;

    try {
      const response = await apiCall(`${API_BASE}/services/${id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to delete service");
      }

      await fetchServices();
    } catch (error) {
      alert(error.message || "Unable to delete service");
    }
  }, [fetchServices]);

  const toggleServiceActive = useCallback(async (service) => {
    try {
      const response = await apiCall(`${API_BASE}/services/${service.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: !service.isActive,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to update service status");
      }

      await fetchServices();
    } catch (error) {
      alert(error.message || "Unable to update service status");
    }
  }, [fetchServices]);

  const filteredServices = useMemo(
    () =>
      services.filter((s) =>
        s.title.toLowerCase().includes(serviceSearchTerm.toLowerCase())
      ),
    [services, serviceSearchTerm]
  );

  // -----------------------------
  // Complaints State & Handlers
  // -----------------------------
  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(false);
  const [complaintsError, setComplaintsError] = useState("");
  const [complaintReply, setComplaintReply] = useState("");
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [complaintStatusFilter, setComplaintStatusFilter] = useState("All");
  const [complaintSearchTerm, setComplaintSearchTerm] = useState("");

  const fetchComplaints = useCallback(async () => {
    setComplaintsLoading(true);
    setComplaintsError("");
    try {
      const response = await apiCall(`${API_BASE}/complaints`);
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load complaints");
      }
      setComplaints(result.data || []);
    } catch (error) {
      setComplaintsError(error.message || "Unable to load complaints");
      setComplaints([]);
    } finally {
      setComplaintsLoading(false);
    }
  }, [apiCall]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const updateComplaintStatus = useCallback(
    async (complaintId, status) => {
      try {
        const response = await apiCall(`${API_BASE}/complaints/${complaintId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to update complaint");
        }
        await fetchComplaints();
      } catch (error) {
        alert(error.message || "Unable to update complaint");
      }
    },
    [fetchComplaints, apiCall]
  );

  const submitComplaintReply = useCallback(
    async (complaintId) => {
      if (!complaintReply.trim()) {
        alert("Please write a reply");
        return;
      }

      try {
        const response = await apiCall(`${API_BASE}/complaints/${complaintId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ adminReply: complaintReply.trim() }),
        });
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to submit reply");
        }

        setComplaintReply("");
        setSelectedComplaintId(null);
        await fetchComplaints();
        alert("Reply submitted successfully!");
      } catch (error) {
        alert(error.message || "Unable to submit reply");
      }
    },
    [complaintReply, fetchComplaints, apiCall]
  );

  const deleteComplaint = useCallback(
    async (complaintId) => {
      if (window.confirm("Delete this complaint?")) {
        try {
          const response = await apiCall(`${API_BASE}/complaints/${complaintId}`, {
            method: "DELETE",
          });
          const result = await response.json();
          if (!response.ok || !result?.success) {
            throw new Error(result?.message || "Failed to delete complaint");
          }
          await fetchComplaints();
          alert("Complaint deleted successfully!");
        } catch (error) {
          alert(error.message || "Unable to delete complaint");
        }
      }
    },
    [fetchComplaints, apiCall]
  );

  const filteredComplaints = useMemo(
    () =>
      complaints.filter((c) => {
        const matchesStatus = complaintStatusFilter === "All" || c.status === complaintStatusFilter;
        const matchesSearch =
          c.username.toLowerCase().includes(complaintSearchTerm.toLowerCase()) ||
          c.subject.toLowerCase().includes(complaintSearchTerm.toLowerCase()) ||
          c.message.toLowerCase().includes(complaintSearchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
      }),
    [complaints, complaintStatusFilter, complaintSearchTerm]
  );

  // -----------------------------
  // Dashboard Stats & Charts
  // -----------------------------
  const plantCategoryStats = useMemo(() => {
    const counts = {};
    plants.forEach((p) => {
      const title = p.title || "Uncategorized";
      counts[title] = (counts[title] || 0) + 1;
    });

    return Object.keys(counts).map((title) => ({
      category: title,
      count: counts[title],
    }));
  }, [plants]);

  const dashboardStats = useMemo(() => {
    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.status === "Active").length;

    const totalStaff = staffList.length;
    const activeStaff = staffList.filter((s) => s.isActive).length;

    const totalPlants = plants.length;
    const outOfStockPlants = plants.filter((p) => p.stock === 0).length;

    const totalPackages = packages.length;
    const activePackages = packages.filter((p) => p.isActive).length;

    const totalServices = services.length;
    const activeServices = services.filter((s) => s.isActive).length;

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === "Pending").length;
    const inProgressOrders = orders.filter(
      (o) => o.status === "In Progress"
    ).length;
    const completedOrders = orders.filter(
      (o) => o.status === "Completed"
    ).length;
    const cancelledOrders = orders.filter(
      (o) => o.status === "Cancelled"
    ).length;

    const revenuePaid = orders
      .filter(
        (o) => o.status === "Completed" && o.paymentStatus === "Paid"
      )
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    return {
      totalUsers,
      activeUsers,
      totalStaff,
      activeStaff,
      totalPlants,
      outOfStockPlants,
      totalPackages,
      activePackages,
      totalServices,
      activeServices,
      totalOrders,
      pendingOrders,
      inProgressOrders,
      completedOrders,
      cancelledOrders,
      revenuePaid,
    };
  }, [users, staffList, plants, packages, services, orders]);

  const monthlyOrderStats = useMemo(() => {
    return buildYearToDateMonths().map((monthInfo) => {
      const monthOrders = orders.filter((order) => {
        const orderDate = parseOrderDate(order);
        return (
          orderDate &&
          orderDate.getFullYear() === monthInfo.year &&
          orderDate.getMonth() === monthInfo.monthIndex
        );
      });

      const revenue = monthOrders
        .filter((order) => order.status === "Completed" && order.paymentStatus === "Paid")
        .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

      return {
        ...monthInfo,
        orders: monthOrders.length,
        revenue,
        completedOrders: monthOrders.filter((order) => order.status === "Completed").length,
        pendingOrders: monthOrders.filter((order) => order.status === "Pending").length,
        inProgressOrders: monthOrders.filter((order) => order.status === "In Progress").length,
        cancelledOrders: monthOrders.filter((order) => order.status === "Cancelled").length,
        orderRows: monthOrders,
      };
    });
  }, [orders]);

  const monthlyReportRows = useMemo(() => {
    const rows = [];
    for (let index = 0; index < monthlyOrderStats.length; index += 6) {
      rows.push(monthlyOrderStats.slice(index, index + 6));
    }
    return rows;
  }, [monthlyOrderStats]);

  const fetchReportStats = useCallback(async () => {
    setReportLoading(true);
    setReportError("");
    try {
      const response = await apiCall(`${API_BASE}/reports/admin-summary`);
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to load reports summary");
      }

      setReportStats({
        ...EMPTY_REPORT_STATS,
        ...(result.data || {}),
      });
    } catch (error) {
      setReportError(error.message || "Unable to load reports summary");
      setReportStats(EMPTY_REPORT_STATS);
    } finally {
      setReportLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "reports") {
      fetchReportStats();
    }
  }, [activeTab, fetchReportStats]);

  const reportStatsView = useMemo(() => ({
    ...dashboardStats,
    ...reportStats,
  }), [dashboardStats, reportStats]);

  // -----------------------------
  // PDF Report
  // -----------------------------
  const downloadAdminReportPDF = async () => {
    const doc = new jsPDF();

    const company = {
      name: "Bloom Heaven",
      phone: "7041054335",
      email: "bloomheaven2533@gmail.com",
      address: "123 Street AV Road, Anand",
      logoPath: "/img/bloom.JPG",
    };

    const loadLogoDataUrl = () =>
      new Promise((resolve) => {
        const img = new Image();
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
          resolve(canvas.toDataURL("image/jpeg"));
        };
        img.onerror = () => resolve(null);
        img.src = company.logoPath;
      });

    const logoDataUrl = await loadLogoDataUrl();

    let pdfStats = reportStatsView;
    try {
      const response = await apiCall(`${API_BASE}/reports/admin-summary`);
      const result = await response.json();
      if (response.ok && result?.success) {
        pdfStats = {
          ...EMPTY_REPORT_STATS,
          ...(result.data || {}),
        };
      }
    } catch {
      // Keep current in-memory stats as fallback when live fetch fails.
    }

    doc.setDrawColor(27, 94, 32);
    doc.setLineWidth(0.4);
    doc.line(10, 10, 200, 10);

    if (logoDataUrl) {
      doc.addImage(logoDataUrl, "JPEG", 95, 13, 20, 20);
    }

    doc.setFont("helvetica", "bold");
    doc.setTextColor(17, 70, 52);
    doc.setFontSize(18);
    doc.text(company.name, 105, 38, { align: "center" });

    doc.setTextColor(60, 60, 60);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.text(`Phone: ${company.phone}`, 105, 44, { align: "center" });
    doc.text(`Email: ${company.email}`, 105, 49, { align: "center" });
    doc.text(`Address: ${company.address}`, 105, 54, { align: "center" });

    doc.setDrawColor(210, 210, 210);
    doc.line(10, 58, 200, 58);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text("Administrative Report Summary", 105, 67, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString("en-IN")}`, 105, 73, { align: "center" });

    const reportRows = [
      ["Total Users", pdfStats.totalUsers],
      ["Active Users", pdfStats.activeUsers],
      ["Total Staff", pdfStats.totalStaff],
      ["Active Staff", pdfStats.activeStaff],
      ["Total Plants", pdfStats.totalPlants],
      ["Out-of-stock Plants", pdfStats.outOfStockPlants],
      ["Total Packages", pdfStats.totalPackages],
      ["Active Packages", pdfStats.activePackages],
      ["Total Services", pdfStats.totalServices],
      ["Active Services", pdfStats.activeServices],
      ["Total Orders", pdfStats.totalOrders],
      ["Pending Orders", pdfStats.pendingOrders],
      ["In Progress Orders", pdfStats.inProgressOrders],
      ["Completed Orders", pdfStats.completedOrders],
      ["Cancelled Orders", pdfStats.cancelledOrders],
      ["Total Subscriptions", pdfStats.totalSubscriptions],
      ["Active Subscriptions", pdfStats.activeSubscriptions],
      [
        "Total Revenue (Paid)",
        formatInrAmount(pdfStats.revenuePaid),
      ],
    ];

    autoTable(doc, {
      startY: 80,
      head: [["Metric", "Value"]],
      body: reportRows,
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [27, 94, 32] },
      columnStyles: {
        0: { cellWidth: 120 },
        1: { cellWidth: 60, halign: "right" },
      },
    });

    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      doc.setDrawColor(210, 210, 210);
      doc.line(10, 285, 200, 285);

      if (logoDataUrl) {
        doc.addImage(logoDataUrl, "JPEG", 12, 287, 8, 8);
      }

      doc.setFont("helvetica", "bold");
      doc.setTextColor(17, 70, 52);
      doc.setFontSize(10);
      doc.text(company.name, 24, 293);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(90, 90, 90);
      doc.setFontSize(9);
      doc.text(`Page ${page} of ${pageCount}`, 178, 293);
    }

    doc.save("Garden_Admin_Report.pdf");
  };

  const downloadMonthlyReportPDF = useCallback((monthInfo) => {
    const doc = new jsPDF();
    const company = {
      name: "Bloom Heaven",
      phone: "7041054335",
      email: "bloomheaven2533@gmail.com",
      address: "123 Street AV Road, Anand, Gujarat",
    };

    const rows = [
      ["Total Orders", monthInfo.orders],
      ["Completed Orders", monthInfo.completedOrders],
      ["Pending Orders", monthInfo.pendingOrders],
      ["In Progress Orders", monthInfo.inProgressOrders],
      ["Cancelled Orders", monthInfo.cancelledOrders],
      ["Paid Revenue", formatInrAmount(monthInfo.revenue)],
    ];

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(`Bloom Heaven - Monthly Report (${monthInfo.label})`, 105, 15, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(company.address, 105, 22, { align: "center" });
    doc.text(`Phone: ${company.phone} | Email: ${company.email}`, 105, 28, { align: "center" });

    doc.setDrawColor(27, 94, 32);
    doc.setLineWidth(0.5);
    doc.line(14, 32, 196, 32);

    autoTable(doc, {
      startY: 38,
      head: [["Metric", "Value"]],
      body: rows,
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [27, 94, 32] },
      columnStyles: {
        0: { cellWidth: 120 },
        1: { cellWidth: 60, halign: "right" },
      },
    });

    const orderRows = monthInfo.orderRows.map((order) => [
      order.id || "-",
      order.customerName || "-",
      order.package || "-",
      order.status || "-",
      order.paymentStatus || "-",
      formatInrAmount(order.totalAmount),
      order.createdAt || "-",
    ]);

    autoTable(doc, {
      startY: doc.lastAutoTable ? doc.lastAutoTable.finalY + 8 : 90,
      head: [["Order ID", "Customer", "Item", "Status", "Payment", "Amount", "Date"]],
      body: orderRows.length > 0 ? orderRows : [["-", "No orders found for this month", "-", "-", "-", "-", "-"]],
      theme: "striped",
      styles: { fontSize: 8, cellPadding: 2.5 },
      headStyles: { fillColor: [27, 94, 32], textColor: 255 },
      tableWidth: "auto",
      columnStyles: {
        0: { cellWidth: 28 },
        1: { cellWidth: 30 },
        2: { cellWidth: 35 },
        3: { cellWidth: 20 },
        4: { cellWidth: 20 },
        5: { cellWidth: 24, halign: "right" },
        6: { cellWidth: 30 },
      },
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text("Bloom Heaven | Monthly report", 14, 287);
      doc.text(`Page ${page} of ${pageCount}`, 196, 287, { align: "right" });
    }

    const safeFileName = `Monthly-Report-${monthInfo.year}-${padMonth(monthInfo.monthIndex + 1)}.pdf`;
    doc.save(safeFileName);
  }, []);

  const exportDataReport = (reportTitle, tableColumns, tableBody, fileName, options = {}) => {
    const {
      orientation = "portrait",
      tableFontSize = 8,
      tableColumnStyles = {},
    } = options;

    const doc = new jsPDF({ orientation, unit: "mm", format: "a4" });
    const company = {
      name: "Bloom Heaven",
      phone: "7041054335",
      email: "bloomheaven2533@gmail.com",
      address: "123 Street AV Road, Anand, Gujarat",
    };

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(reportTitle, 105, 15, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(company.address, 105, 22, { align: "center" });
    doc.text(`Phone: ${company.phone} | Email: ${company.email}`, 105, 28, {
      align: "center",
    });

    doc.setDrawColor(27, 94, 32);
    doc.setLineWidth(0.5);
    doc.line(14, 32, 196, 32);

    autoTable(doc, {
      startY: 36,
      head: [tableColumns],
      body: tableBody,
      theme: "striped",
      headStyles: { fillColor: [27, 94, 32], textColor: 255 },
      styles: {
        fontSize: tableFontSize,
        cellPadding: 2.5,
        overflow: "linebreak",
      },
      tableWidth: "auto",
      tableLineWidth: 0.2,
      tableLineColor: [210, 210, 210],
      columnStyles: tableColumnStyles,
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text("Bloom Heaven | Thank you for your business", 14, 287);
      doc.text(`Page ${i} of ${pageCount}`, 196, 287, { align: "right" });
    }

    doc.save(fileName);
  };

  const exportUsersReport = () => {
    const columns = ["User ID", "Name", "Email", "Phone", "Join Date", "Role", "Status"];
    const body = filteredUsers.map((u) => [u.userId || "-", u.name || "-", u.email || "-", u.phone || "-", u.joinDate || "-", u.role || "-", u.status || "-"]);
    exportDataReport("Bloom Heaven - Users Report", columns, body, "Users-Report.pdf");
  };

  const exportStaffReport = () => {
    const columns = ["Staff ID", "Name", "Email", "Phone", "City", "Role", "Assigned Task", "Salary", "Status", "Last Paid"];
    const body = staffTableData.map((s) => {
      const salary = normalizeAmount(s.salary);
      return [
        s.staffId || "-",
        s.name || "-",
        s.email || "-",
        s.phoneNumber || "-",
        s.city || "-",
        s.role || "-",
        s.assignedTask || "-",
        salary > 0 ? `Rs ${salary.toLocaleString("en-IN")}` : "-",
        s.isActive ? "Active" : "Inactive",
        s.lastPaidOn || "-",
      ];
    });
    exportDataReport("Bloom Heaven - Staff Report", columns, body, "Staff-Report.pdf", {
      orientation: "landscape",
      tableFontSize: 8.5,
      tableColumnStyles: {
        0: { cellWidth: 34 },
        1: { cellWidth: 24 },
        2: { cellWidth: 40 },
        3: { cellWidth: 24 },
        4: { cellWidth: 18 },
        5: { cellWidth: 16 },
        6: { cellWidth: 40 },
        7: { cellWidth: 20, halign: "right" },
        8: { cellWidth: 18 },
        9: { cellWidth: 22 },
      },
    });
  };

  const exportPackagesReport = () => {
    const columns = ["Name", "Duration", "Price", "Features", "Button", "Description", "Status"];
    const body = packages.map((pkg) => [
      pkg.name || "-",
      pkg.duration || "-",
      `₹ ${normalizeAmount(pkg.price).toLocaleString("en-IN")}`,
      Array.isArray(pkg.features) ? pkg.features.join(", ") : String(pkg.features || "-") || "-",
      pkg.buttonLabel || "-",
      pkg.description || "-",
      pkg.isActive ? "Active" : "Inactive",
    ]);
    exportDataReport("Bloom Heaven - Packages Report", columns, body, "Packages-Report.pdf");
  };

  const exportOrdersReport = () => {
    const columns = ["Order ID", "Customer", "Product/Service", "Items", "Total Amount", "Status", "Payment", "Date"];
    const body = filteredOrders.map((o) => [
      o.id || "-",
      o.customerName || "-",
      o.package || "-",
      o.itemsCount || 0,
      `Rs ${normalizeAmount(o.totalAmount).toLocaleString("en-IN")}`,
      o.status || "-",
      o.paymentStatus || "-",
      o.createdAt || "-",
    ]);
    exportDataReport("Bloom Heaven - Orders Report", columns, body, "Orders-Report.pdf");
  };

  const exportServicesReport = () => {
    const columns = ["Title", "Price", "Duration", "Steps", "Status"];
    const body = filteredServices.map((s) => [
      s.title || "-",
      `₹ ${normalizeAmount(s.price).toLocaleString("en-IN")}`,
      `${s.durationDays || 0} days`,
      Array.isArray(s.steps) ? s.steps.join(" | ") : String(s.steps || "-") || "-",
      s.isActive ? "Active" : "Inactive",
    ]);
    exportDataReport("Bloom Heaven - Services Report", columns, body, "Services-Report.pdf");
  };

  // -----------------------------
  // Column Definitions (CommonTable)
  // -----------------------------

  const userColumns = useMemo(
    () => [
      { accessorKey: "userId", header: "User ID" },
      { accessorKey: "name", header: "Name" },
      { accessorKey: "email", header: "Email" },
      { accessorKey: "phone", header: "Phone No" },
      { accessorKey: "joinDate", header: "Join Date" },
      { accessorKey: "role", header: "Role" },
      {
        accessorKey: "status",
        header: "Status",
        Cell: ({ row }) => {
          const status = row.original.status;
          return (
            <span
              className={`pill ${
                status === "Active" ? "active" : "inactive"
              }`}
            >
              {status}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "Action",
        Cell: ({ row }) => {
          const u = row.original;
          const isAdmin = String(u.role || "").toLowerCase() === "admin";

          if (isAdmin) {
            return (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  className="miniBtn"
                  disabled
                  title="Protected: Admin cannot be modified"
                >
                  Protected
                </button>
              </div>
            );
          }

          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                className="miniBtn success"
                onClick={() => toggleUserStatus(u)}
                title="Activate or Deactivate user"
              >
                {u.status === "Active" ? "Deactivate" : "Activate"}
              </button>
              <button
                className="miniBtn danger"
                onClick={() => deleteUser(u)}
                title="Delete user"
              >
                Delete
              </button>
            </div>
          );
        },
      },
    ],
    [deleteUser, toggleUserStatus]
  );

  const staffColumns = useMemo(
    () => [
      {
        accessorKey: "image",
        header: "Image",
        Cell: ({ row }) => {
          const url = row.original.image;
          const serverBase = API_BASE.replace("/api", "");
          const imageSrc = url
            ? /^https?:\/\//i.test(url)
              ? url
              : `${serverBase}${url.startsWith("/") ? url : `/${url}`}`
            : null;

          return imageSrc ? (
            <img
              src={imageSrc}
              alt={row.original.name || "staff"}
              style={{ width: 50, height: 50, objectFit: "cover", borderRadius: "50%" }}
            />
          ) : (
            <span style={{ color: "#777" }}>No Image</span>
          );
        },
      },
      { accessorKey: "name", header: "Name" },
      { accessorKey: "email", header: "Email" },
      { accessorKey: "phoneNumber", header: "Phone No" },
      { accessorKey: "city", header: "City" },
      { accessorKey: "role", header: "Role" },
      {
        accessorKey: "salary",
        header: "Salary (₹)",
        Cell: ({ row }) => {
          const salary = normalizeAmount(row.original.salary);
          if (salary <= 0) return "-";
          return `Rs ${salary.toLocaleString("en-IN")}`;
        },
      },
      {
        header: "Status",
        Cell: ({ row }) => {
          const isActive = row.original.isActive;
          return (
            <span className={`pill ${isActive ? "active" : "inactive"}`}>
              {isActive ? "Active" : "Inactive"}
            </span>
          );
        },
      },
      {
        header: "Last Salary Paid",
        Cell: ({ row }) => row.original.lastPaidOn || "-",
      },
      {
        id: "actions",
        header: "Action",
        Cell: ({ row }) => {
          const s = row.original;
          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                className="miniBtn"
                onClick={() => toggleStaffActive(s)}
              >
                {s.isActive ? "Deactivate" : "Activate"}
              </button>
              <button
                className="miniBtn danger"
                onClick={() => deleteStaff(s.id)}
              >
                Delete
              </button>
              <button
                className="miniBtn success"
                onClick={() => markStaffSalaryPaid(s.id)}
              >
                Salary Paid
              </button>
            </div>
          );
        },
      },
    ],
    [deleteStaff, markStaffSalaryPaid, toggleStaffActive]
  );

  const plantColumns = useMemo(
    () => [
      { accessorKey: "title", header: "Title" },
      { accessorKey: "name", header: "Name" },
      {
        header: "Image",
        Cell: ({ row }) =>
          row.original.img ? (
            <img
              src={row.original.img}
              alt={row.original.name}
              style={{
                width: "60px",
                height: "60px",
                objectFit: "cover",
                borderRadius: "8px",
              }}
            />
          ) : null,
      },
      {
        accessorKey: "price",
        header: "Price (₹)",
        Cell: ({ row }) => `₹${row.original.price}`,
      },
      { accessorKey: "stock", header: "Stock" },
      {
        header: "Availability",
        Cell: ({ row }) =>
          row.original.stock > 0 ? "Available" : "Unavailable",
      },
      { accessorKey: "ph", header: "pH" },
      { accessorKey: "sunlight", header: "Sunlight" },
      {
        id: "actions",
        header: "Action",
        Cell: ({ row }) => {
          const p = row.original;
          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="miniBtn" onClick={() => editPlant(p)}>
                Edit
              </button>
              <button
                className="miniBtn danger"
                onClick={() => deletePlant(p.id)}
              >
                Delete
              </button>
            </div>
          );
        },
      },
    ],
    [deletePlant, editPlant]
  );

  const packageColumns = useMemo(
    () => [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "duration", header: "Duration" },
      {
        accessorKey: "price",
        header: "Price (₹)",
        Cell: ({ row }) => `₹${row.original.price.toLocaleString("en-IN")}`,
      },
      {
        accessorKey: "features",
        header: "Features",
        Cell: ({ row }) => row.original.features.join(", "),
      },
      { accessorKey: "buttonLabel", header: "Button" },
      { accessorKey: "description", header: "Description" },
      {
        header: "Status",
        Cell: ({ row }) => {
          const isActive = row.original.isActive;
          return (
            <span className={`pill ${isActive ? "active" : "inactive"}`}>
              {isActive ? "Active" : "Inactive"}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        Cell: ({ row }) => {
          const pkg = row.original;
          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="miniBtn" onClick={() => editPackage(pkg)}>
                Edit
              </button>
              <button
                className="miniBtn danger"
                onClick={() => deletePackage(pkg.id)}
              >
                Delete
              </button>
              <button
                className="miniBtn"
                onClick={() => togglePackageActive(pkg)}
              >
                {pkg.isActive ? "Deactivate" : "Activate"}
              </button>
            </div>
          );
        },
      },
    ],
    [deletePackage, editPackage, togglePackageActive]
  );

  const orderColumns = useMemo(
    () => [
      { accessorKey: "id", header: "Order ID" },
      { accessorKey: "customerName", header: "Customer" },
      {
        accessorKey: "package",
        header: "Product/Service",
        Cell: ({ row }) => {
          const raw = String(row.original.package || "");
          const items = raw
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);

          if (!items.length) {
            return "-";
          }

          return (
            <ol style={{ margin: 0, paddingLeft: "18px" }}>
              {items.map((item, index) => (
                <li key={`${row.original.id}-${index}`}>{item}</li>
              ))}
            </ol>
          );
        },
      },
      { accessorKey: "itemsCount", header: "Items" },
      {
        accessorKey: "totalAmount",
        header: "Total Amount (₹)",
        Cell: ({ row }) =>
          `₹${row.original.totalAmount.toLocaleString("en-IN")}`,
      },
      { accessorKey: "status", header: "Status" },
      { accessorKey: "assignedStaff", header: "Assigned Staff" },
      { accessorKey: "paymentStatus", header: "Payment" },
      { accessorKey: "createdAt", header: "Date" },
      {
        id: "actions",
        header: "Actions",
        Cell: ({ row }) => {
          const o = row.original;
          const isServiceTypeOrder = Boolean(o.hasAssignableTask);
          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {o.status === "Pending" && (
                <button
                  className="miniBtn success"
                  onClick={() => updateOrderStatus(o, "Confirmed")}
                >
                  Confirm
                </button>
              )}
              {o.status === "Confirmed" && isServiceTypeOrder && (
                <button
                  className="miniBtn"
                  onClick={() => updateOrderStatus(o, "In Progress")}
                >
                  Start Work
                </button>
              )}
              {o.status === "In Progress" && isServiceTypeOrder && (
                <button
                  className="miniBtn success"
                  onClick={() => updateOrderStatus(o, "Completed")}
                >
                  Complete Order
                </button>
              )}
              {o.status === "Confirmed" && !isServiceTypeOrder && (
                <button
                  className="miniBtn success"
                  onClick={() => updateOrderStatus(o, "Completed")}
                >
                  Order Placed
                </button>
              )}
              {o.status !== "Cancelled" && o.status !== "Completed" && (
                <button
                  className="miniBtn danger"
                  onClick={() => cancelOrder(o)}
                >
                  Cancel
                </button>
              )}
              {o.hasAssignableTask && o.status !== "Cancelled" && o.status !== "Completed" && (
                <button
                  className="miniBtn"
                  onClick={() => assignOrderToStaff(o)}
                >
                  {o.assignedStaff && o.assignedStaff !== "-" ? "Reassign Task" : "Assign Task"}
                </button>
              )}
              {o.paymentStatus === "Unpaid" && o.status === "Completed" && (
                <button
                  className="miniBtn success"
                  onClick={() => markOrderPaid(o)}
                >
                  Mark Paid
                </button>
              )}
              {o.status === "Completed" && (
                <>
                  <button
                    className="miniBtn"
                    onClick={() => viewOrderInvoice(o)}
                  >
                    View PDF
                  </button>
                  <button
                    className="miniBtn"
                    onClick={() => downloadOrderInvoice(o)}
                  >
                    Download PDF
                  </button>
                </>
              )}
            </div>
          );
        },
      },
    ],
    [
      assignOrderToStaff,
      cancelOrder,
      downloadOrderInvoice,
      markOrderPaid,
      updateOrderStatus,
      viewOrderInvoice,
    ]
  );

  const serviceColumns = useMemo(
    () => [
      {
        header: "Image",
        Cell: ({ row }) =>
          row.original.img ? (
            <img
              src={row.original.img}
              alt={row.original.title}
              style={{
                width: "60px",
                height: "60px",
                objectFit: "cover",
                borderRadius: "8px",
              }}
            />
          ) : null,
      },
      { accessorKey: "title", header: "Title" },
      {
        accessorKey: "price",
        header: "Price (₹)",
        Cell: ({ row }) =>
          `₹${row.original.price.toLocaleString("en-IN")}`,
      },
      {
        accessorKey: "durationDays",
        header: "Duration (Days)",
      },
      {
        header: "Steps",
        Cell: ({ row }) => (
          <ol style={{ paddingLeft: "18px", margin: 0 }}>
            {row.original.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        ),
      },
      {
        header: "Status",
        Cell: ({ row }) => {
          const isActive = row.original.isActive;
          return (
            <span className={`pill ${isActive ? "active" : "inactive"}`}>
              {isActive ? "Active" : "Inactive"}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        Cell: ({ row }) => {
          const s = row.original;
          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="miniBtn" onClick={() => editService(s)}>
                Edit
              </button>
              <button
                className="miniBtn danger"
                onClick={() => deleteService(s.id)}
              >
                Delete
              </button>
              <button
                className="miniBtn"
                onClick={() => toggleServiceActive(s)}
              >
                {s.isActive ? "Deactivate" : "Activate"}
              </button>
            </div>
          );
        },
      },
    ],
    [deleteService, editService, toggleServiceActive]
  );

  // -----------------------------
  // Tab Render Functions
  // -----------------------------
  const renderDashboard = () => (
    <div className="panel">
      <div className="panelHead">
        <h2>🌿 Garden Admin Dashboard</h2>
        <p>Overview of your garden management system</p>
      </div>

      <div className="statGrid">
        <div className="statCard">
          <h3>👥 Users</h3>
          <p>
            <CountUp end={dashboardStats.totalUsers} duration={1.5} />
          </p>
          <span className="statSub">
            Active: {dashboardStats.activeUsers}
          </span>
        </div>
        <div className="statCard">
          <h3>👨‍🌾 Staff</h3>
          <p>
            <CountUp end={dashboardStats.totalStaff} duration={1.5} />
          </p>
          <span className="statSub">
            Active: {dashboardStats.activeStaff}
          </span>
        </div>
        <div className="statCard">
          <h3>🌱 Plants</h3>
          <p>
            <CountUp end={dashboardStats.totalPlants} duration={1.5} />
          </p>
          <span className="statSub">
            Out-of-stock: {dashboardStats.outOfStockPlants}
          </span>
        </div>
        <div className="statCard">
          <h3>📦 Packages</h3>
          <p>{dashboardStats.totalPackages}</p>
          <span className="statSub">
            Active: {dashboardStats.activePackages}
          </span>
        </div>
        <div className="statCard">
          <h3>🧾 Orders</h3>
          <p>{dashboardStats.totalOrders}</p>
          <span className="statSub">
            Pending: {dashboardStats.pendingOrders} | Completed:{" "}
            {dashboardStats.completedOrders}
          </span>
        </div>
        <div className="statCard">
          <h3>🛠️ Services</h3>
          <p>{dashboardStats.totalServices}</p>
          <span className="statSub">
            Active: {dashboardStats.activeServices}
          </span>
        </div>
        <div className="statCard wide">
          <h3>💰 Revenue (Paid)</h3>
          <p>₹{dashboardStats.revenuePaid.toLocaleString("en-IN")}</p>
        </div>
      </div>

      <div className="chartRow">
        <div className="chartCard">
          <h3>Revenue & Orders (January to Current Month)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart
              data={monthlyOrderStats}
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#27ae60"
                name="Revenue (₹)"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="orders"
                stroke="#3498db"
                name="Orders"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chartCard">
          <h3>Plants by Category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={plantCategoryStats}
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="count"
                fill="#9b59b6"
                name="Number of Plants"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="monthlyReportsPanel" style={{ marginTop: 16 }}>
        <div className="monthlyReportsHead">
          <h3>Monthly Report Downloads</h3>
          <p>Download a separate PDF for each month starting from January.</p>
        </div>
        <div className="monthlyReportsGrid">
          {monthlyReportRows.map((row, rowIndex) => (
            <div className="monthlyReportsRow" key={rowIndex}>
              {row.map((monthInfo) => (
                <button
                  key={monthInfo.key}
                  type="button"
                  className="btnGhost monthlyReportBtn"
                  onClick={() => downloadMonthlyReportPDF(monthInfo)}
                >
                  {monthInfo.shortLabel}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="quickActions">
        <button
          className="btnPrimary"
          onClick={() => setActiveTab("orders")}
        >
          🧾 View Orders
        </button>
        <button
          className="btnGhost"
          onClick={() => setActiveTab("plantation")}
        >
          🌱 Manage Plants
        </button>
        <button
          className="btnGhost"
          onClick={() => setActiveTab("reports")}
        >
          📄 View Reports
        </button>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="panel">
      <div className="panelHead">
        <h2>👥 Manage Users</h2>
        <p>User list with clean details and admin-safe actions</p>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <div className="statCard" style={{ minWidth: 180 }}>
          <h3>Total Users</h3>
          <p>{userStats.total}</p>
        </div>
        <div className="statCard" style={{ minWidth: 180 }}>
          <h3>Active Users</h3>
          <p>{userStats.active}</p>
        </div>
        <div className="statCard" style={{ minWidth: 180 }}>
          <h3>Inactive Users</h3>
          <p>{userStats.inactive}</p>
        </div>
      </div>

      <div className="filters-row" style={{ alignItems: "center" }}>
        <input
          type="text"
          placeholder="Search by user ID, name, email or phone"
          value={userSearchTerm}
          onChange={(e) => setUserSearchTerm(e.target.value)}
        />
        <select
          value={userStatusFilter}
          onChange={(e) => setUserStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <button
          type="button"
          className="export-btn"
          onClick={exportUsersReport}
          style={{ marginLeft: 8 }}
        >
          Export Users Report
        </button>
      </div>

      <div className="tableWrap">
        {usersLoading ? (
          <p>Loading users...</p>
        ) : usersError ? (
          <p style={{ color: "#dc3545" }}>{usersError}</p>
        ) : filteredUsers.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <CommonTable
            columns={userColumns}
            data={filteredUsers}
            fileName="users-list"
            showSelection={false}
          />
        )}
      </div>
    </div>
  );

  const renderStaff = () => (
    <div className="panel">
      <div className="panelHead">
        <h2>👨‍🌾 Staff Management</h2>
        <p>Create and manage staff with role, salary and task controls</p>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <div className="statCard" style={{ minWidth: 180 }}>
          <h3>Total Staff</h3>
          <p>{staffStats.total}</p>
        </div>
        <div className="statCard" style={{ minWidth: 180 }}>
          <h3>Active Staff</h3>
          <p>{staffStats.active}</p>
        </div>
        <div className="statCard" style={{ minWidth: 180 }}>
          <h3>Inactive Staff</h3>
          <p>{staffStats.inactive}</p>
        </div>
      </div>

      <div style={{ marginBottom: 12, textAlign: "right" }}>
        <button className="export-btn" onClick={exportStaffReport}>
          Export Staff Report
        </button>
      </div>

      <div className="formGrid">
        <div className="field">
          <label>Username</label>
          <input
            name="username"
            value={staffForm.username}
            onChange={handleStaffInputChange}
            placeholder="e.g. john.doe"
          />
        </div>
        <div className="field">
          <label>Name</label>
          <input
            name="name"
            value={staffForm.name}
            onChange={handleStaffInputChange}
            placeholder="e.g. John Doe"
          />
        </div>
        <div className="field">
          <label>Role</label>
          <input
            name="role"
            value={staffForm.role}
            onChange={handleStaffInputChange}
            placeholder="e.g. Gardener / Supervisor"
          />
        </div>
        <div className="field">
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={staffForm.password}
            onChange={handleStaffInputChange}
            placeholder="Minimum 6 characters"
          />
        </div>
        <div className="field">
          <label>Monthly Salary (₹)</label>
          <input
            type="number"
            name="salary"
            value={staffForm.salary}
            onChange={handleStaffInputChange}
            placeholder="e.g. 15000"
          />
        </div>
        <div className="field">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={staffForm.email}
            onChange={handleStaffInputChange}
            placeholder="e.g. john@example.com"
          />
        </div>
        <div className="field">
          <label>Phone Number</label>
          <input
            type="tel"
            name="phoneNumber"
            value={staffForm.phoneNumber}
            onChange={handleStaffInputChange}
            placeholder="e.g. 9876543210"
          />
        </div>
        <div className="field">
          <label>City</label>
          <input
            name="city"
            value={staffForm.city}
            onChange={handleStaffInputChange}
            placeholder="e.g. Ahmedabad"
          />
        </div>
        <div className="field">
          <label>Profile Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleStaffImageChange}
          />
          {staffForm.imagePreview && (
            <div style={{ marginTop: 8 }}>
              <img
                src={staffForm.imagePreview}
                alt="Staff Preview"
                style={{ maxWidth: 100, maxHeight: 100, borderRadius: 4 }}
              />
            </div>
          )}
        </div>
        <div className="formButtons">
          <button className="btnPrimary" onClick={addStaff}>
            Add Staff
          </button>
          <button className="btnDanger" onClick={resetStaffForm}>
            Clear
          </button>
        </div>
      </div>

      <div className="tableWrap">
        {staffLoading ? (
          <p>Loading staff...</p>
        ) : staffError ? (
          <p style={{ color: "#dc3545" }}>{staffError}</p>
        ) : staffTableData.length === 0 ? (
          <p>No staff available.</p>
        ) : (
          <CommonTable
            columns={staffColumns}
            data={staffTableData}
            fileName="staff-list"
            showSelection={false}
          />
        )}
      </div>
    </div>
  );

  const exportPlantationReport = () => {
    const doc = new jsPDF();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Bloom Heaven - Plantation Report", 105, 15, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("123 Street AV Road, Anand, Gujarat", 105, 22, { align: "center" });
    doc.text("Phone: 7041054335 | Email: bloomheaven2533@gmail.com", 105, 28, { align: "center" });

    doc.setDrawColor(27, 94, 32);
    doc.setLineWidth(0.5);
    doc.line(14, 32, 196, 32);

    const tableColumns = ["Title", "Name", "Price", "Stock", "Availability", "pH", "Sunlight"];
    const tableBody = filteredPlants.map((p) => [
      p.title || "-",
      p.name || "-",
      `Rs ${normalizeAmount(p.price).toLocaleString("en-IN")}`,
      p.stock || 0,
      p.stock > 0 ? "Available" : "Unavailable",
      p.ph || "-",
      p.sunlight || "-",
    ]);

    autoTable(doc, {
      startY: 36,
      head: [tableColumns],
      body: tableBody,
      theme: "striped",
      headStyles: { fillColor: [27, 94, 32], textColor: 255 },
      styles: { fontSize: 8, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 35 },
        2: { cellWidth: 25 },
        3: { cellWidth: 17 },
        4: { cellWidth: 28 },
        5: { cellWidth: 18 },
        6: { cellWidth: 33 },
      },
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text("Bloom Heaven | Thank you for your business", 14, 287);
      doc.text(`Page ${i} of ${pageCount}`, 196, 287, { align: "right" });
    }

    doc.save("Plantation-Report.pdf");
  };

  const renderPlantation = () => (
    <div className="panel">
      <div className="panelHead">
        <h2>🌱 Plantation Management</h2>
        <p>Add, edit and manage plants & inventory</p>
      </div>

      <section className="package-section">
        <form className="package-form" onSubmit={handlePlantSubmit}>
          <input
            type="text"
            name="title"
            placeholder="Title (e.g. Indoor Plants)"
            value={plantForm.title}
            list="existing-plant-titles"
            onChange={handlePlantFormChange}
          />
          <datalist id="existing-plant-titles">
            {plantTitles
              .filter((title) => title !== "All")
              .map((title) => (
                <option key={title} value={title} />
              ))}
          </datalist>
          <input
            type="text"
            name="name"
            placeholder="Plant Name"
            value={plantForm.name}
            onChange={handlePlantFormChange}
          />
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>
              Plant Image
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePlantImageChange}
              style={{
                padding: "0.5rem",
                border: "1px solid #ddd",
                borderRadius: "4px",
                width: "100%",
              }}
            />
            {plantForm.imagePreview && (
              <div style={{ marginTop: "1rem" }}>
                <img
                  src={plantForm.imagePreview}
                  alt="Plant preview"
                  style={{
                    maxWidth: "200px",
                    maxHeight: "200px",
                    borderRadius: "4px",
                    border: "1px solid #ddd",
                  }}
                />
              </div>
            )}
          </div>
          <input
            type="number"
            name="price"
            placeholder="Price (₹)"
            value={plantForm.price}
            onChange={handlePlantFormChange}
          />
          <input
            type="number"
            name="stock"
            placeholder="Stock"
            value={plantForm.stock}
            onChange={handlePlantFormChange}
          />
          <input
            type="text"
            name="ph"
            placeholder="pH"
            value={plantForm.ph}
            onChange={handlePlantFormChange}
          />
          <input
            type="text"
            name="sunlight"
            placeholder="Sunlight"
            value={plantForm.sunlight}
            onChange={handlePlantFormChange}
          />
          <input
            type="text"
            name="watering"
            placeholder="Watering"
            value={plantForm.watering}
            onChange={handlePlantFormChange}
          />
          <input
            type="text"
            name="soil"
            placeholder="Soil"
            value={plantForm.soil}
            onChange={handlePlantFormChange}
          />
          <textarea
            name="maintenance"
            placeholder="Maintenance"
            value={plantForm.maintenance}
            onChange={handlePlantFormChange}
          />
          <textarea
            name="astrology"
            placeholder="Astrology"
            value={plantForm.astrology}
            onChange={handlePlantFormChange}
          />
          <textarea
            name="placement"
            placeholder="Placement"
            value={plantForm.placement}
            onChange={handlePlantFormChange}
          />
          <textarea
            name="benefitsText"
            placeholder="Benefits (comma or new-line separated)"
            value={plantForm.benefitsText}
            onChange={handlePlantFormChange}
          />
          <button type="submit" className="btnPrimary">
            {plantEditId ? "Update Plant" : "Add Plant"}
          </button>
          {plantEditId && (
            <button
              type="button"
              className="btnDanger"
              onClick={resetPlantForm}
            >
              Cancel Edit
            </button>
          )}
        </form>

        <div className="filters-row">
          <label>
            Filter by Title:{" "}
            <select
              value={plantCategoryFilter}
              onChange={(e) => setPlantCategoryFilter(e.target.value)}
            >
              {plantTitles.map((title) => (
                <option key={title} value={title}>
                  {title}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="export-btn"
            onClick={exportPlantationReport}
          >
            Export Plantation Report
          </button>
        </div>

        <div className="tableWrap">
          {plantLoading ? (
            <p>Loading plants...</p>
          ) : plantError ? (
            <p style={{ color: "#dc3545" }}>{plantError}</p>
          ) : filteredPlants.length === 0 ? (
            <p>No plants available.</p>
          ) : (
            <CommonTable
              columns={plantColumns}
              data={filteredPlants}
              fileName="plants-list"
              showSelection={false}
            />
          )}
        </div>
      </section>
    </div>
  );

  const renderPackages = () => (
    <div className="panel">
      <div className="panelHead">
        <h2>📦 Packages Management</h2>
        <p>Create and manage garden care packages</p>
      </div>

      <section className="package-section">
        <form className="package-form package-form-compact" onSubmit={addOrUpdatePackage}>
          <input
            type="text"
            name="name"
            placeholder="Package Name (e.g. Silver, Gold Package)"
            value={packageForm.name}
            onChange={handlePackageChange}
          />
          <select
            name="duration"
            value={packageForm.duration}
            onChange={handlePackageChange}
          >
            <option value="month">Per Month</option>
            <option value="15 days">Per 15 Days</option>
          </select>
          <input
            type="number"
            name="price"
            placeholder="Price (₹)"
            value={packageForm.price}
            onChange={handlePackageChange}
          />
          <textarea
            name="featuresText"
            placeholder="Features (comma or new-line separated)"
            value={packageForm.featuresText}
            rows={3}
            onChange={handlePackageChange}
          />
          <textarea
            name="description"
            placeholder="Description"
            value={packageForm.description}
            rows={2}
            onChange={handlePackageChange}
          />
          <button type="submit" className="btnPrimary">
            {packageEditId ? "Update Package" : "Add Package"}
          </button>
          {packageEditId && (
            <button
              type="button"
              className="btnDanger"
              onClick={resetPackageForm}
            >
              Cancel Edit
            </button>
          )}
        </form>

        <div style={{ marginBottom: 12, textAlign: "right" }}>
          <button className="export-btn" onClick={exportPackagesReport}>
            Export Packages Report
          </button>
        </div>

        <div className="tableWrap">
          {packageLoading ? (
            <p>Loading packages...</p>
          ) : packageError ? (
            <p style={{ color: "#dc3545" }}>{packageError}</p>
          ) : packages.length === 0 ? (
            <p>No packages available.</p>
          ) : (
            <CommonTable
              columns={packageColumns}
              data={packages}
              fileName="packages-list"
              showSelection={false}
            />
          )}
        </div>
      </section>
    </div>
  );

  const renderOrders = () => (
    <div className="panel">
      <div className="panelHead">
        <h2>🧾 Orders</h2>
        <p>Manage customer orders and payment status</p>
      </div>

      <div className="filters-row" style={{ alignItems: "center" }}>
        <input
          type="text"
          placeholder="Search by customer or order ID"
          value={orderSearchTerm}
          onChange={(e) => setOrderSearchTerm(e.target.value)}
        />
        <select
          value={orderStatusFilter}
          onChange={(e) => setOrderStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <button
          type="button"
          className="export-btn"
          onClick={exportOrdersReport}
          style={{ marginLeft: 8 }}
        >
          Export Orders Report
        </button>
      </div>

      <div className="tableWrap">
        {ordersLoading ? (
          <p>Loading orders...</p>
        ) : ordersError ? (
          <p style={{ color: "#dc3545" }}>{ordersError}</p>
        ) : filteredOrders.length === 0 ? (
          <p>No orders available.</p>
        ) : (
          <CommonTable
            columns={orderColumns}
            data={filteredOrders}
            fileName="orders-list"
            showSelection={false}
          />
        )}
      </div>
    </div>
  );

  const renderServices = () => (
    <div className="panel">
      <div className="panelHead">
        <h2>🛠️ Services Management</h2>
        <p>Add and manage garden-related services</p>
      </div>

      <div className="filters-row" style={{ alignItems: "center" }}>
        <input
          type="text"
          placeholder="Search service by title"
          value={serviceSearchTerm}
          onChange={(e) => setServiceSearchTerm(e.target.value)}
        />
        <button
          type="button"
          className="export-btn"
          onClick={exportServicesReport}
          style={{ marginLeft: 8 }}
        >
          Export Services Report
        </button>
      </div>

      <section className="package-section">
        <form className="package-form" onSubmit={addOrUpdateService}>
          <input
            type="text"
            name="title"
            placeholder="Service Title"
            value={serviceForm.title}
            onChange={handleServiceChange}
          />
          <input
            type="number"
            name="price"
            placeholder="Price (₹)"
            value={serviceForm.price}
            onChange={handleServiceChange}
          />
          <input
            type="number"
            name="durationDays"
            placeholder="Duration (days)"
            value={serviceForm.durationDays}
            onChange={handleServiceChange}
          />
          <input
            type="file"
            accept="image/*"
            onChange={handleServiceImageChange}
          />
          <textarea
            name="stepsText"
            placeholder="Steps (one per line)"
            rows={4}
            value={serviceForm.stepsText}
            onChange={handleServiceChange}
          />
          <button type="submit" className="btnPrimary">
            {serviceEditId ? "Update Service" : "Add Service"}
          </button>
          {serviceEditId && (
            <button
              type="button"
              className="btnDanger"
              onClick={() => {
                setServiceEditId(null);
                setServiceForm({
                  title: "",
                  price: "",
                  durationDays: "",
                  stepsText: "",
                  imageData: "",
                });
              }}
            >
              Cancel Edit
            </button>
          )}
        </form>
      </section>

      <div className="tableWrap">
        {servicesLoading ? (
          <p>Loading services...</p>
        ) : servicesError ? (
          <p style={{ color: "#dc3545" }}>{servicesError}</p>
        ) : filteredServices.length === 0 ? (
          <p>No services available.</p>
        ) : (
          <CommonTable
            columns={serviceColumns}
            data={filteredServices}
            fileName="services-list"
            showSelection={false}
          />
        )}
      </div>
    </div>
  );

  const renderReports = () => (
    <div className="panel">
      <div className="panelHead">
        <h2>📄 Reports</h2>
        <p>Summary of garden operations & performance</p>
      </div>

      <div className="reportBox">
        {reportLoading && <p>Loading report summary...</p>}
        {reportError && <p style={{ color: "#dc3545" }}>{reportError}</p>}

        <div className="reportStats">
          <div className="reportStat">
            <span>Total Users</span>
            <b>{reportStatsView.totalUsers}</b>
          </div>
          <div className="reportStat">
            <span>Active Users</span>
            <b>{reportStatsView.activeUsers}</b>
          </div>
          <div className="reportStat">
            <span>Total Staff</span>
            <b>{reportStatsView.totalStaff}</b>
          </div>
          <div className="reportStat">
            <span>Active Staff</span>
            <b>{reportStatsView.activeStaff}</b>
          </div>
          <div className="reportStat">
            <span>Total Plants</span>
            <b>{reportStatsView.totalPlants}</b>
          </div>
          <div className="reportStat">
            <span>Out-of-stock Plants</span>
            <b>{reportStatsView.outOfStockPlants}</b>
          </div>
          <div className="reportStat">
            <span>Total Packages</span>
            <b>{reportStatsView.totalPackages}</b>
          </div>
          <div className="reportStat">
            <span>Active Packages</span>
            <b>{reportStatsView.activePackages}</b>
          </div>
          <div className="reportStat">
            <span>Total Services</span>
            <b>{reportStatsView.totalServices}</b>
          </div>
          <div className="reportStat">
            <span>Active Services</span>
            <b>{reportStatsView.activeServices}</b>
          </div>
          <div className="reportStat">
            <span>Total Orders</span>
            <b>{reportStatsView.totalOrders}</b>
          </div>
          <div className="reportStat">
            <span>Completed Orders</span>
            <b>{reportStatsView.completedOrders}</b>
          </div>
          <div className="reportStat">
            <span>Total Subscriptions</span>
            <b>{reportStatsView.totalSubscriptions}</b>
          </div>
          <div className="reportStat">
            <span>Active Subscriptions</span>
            <b>{reportStatsView.activeSubscriptions}</b>
          </div>
          <div className="reportStat">
            <span>Total Revenue (Paid)</span>
            <b>{formatInrAmount(reportStatsView.revenuePaid)}</b>
          </div>
        </div>
        <button className="btnPrimary" onClick={downloadAdminReportPDF}>
          ⬇ Download Report PDF
        </button>

        <div className="monthlyReportsPanel" style={{ marginTop: 18 }}>
          <div className="monthlyReportsHead">
            <h3>Monthly Reports</h3>
            <p>Each button downloads a separate monthly PDF.</p>
          </div>
          <div className="monthlyReportsGrid">
            {monthlyReportRows.map((row, rowIndex) => (
              <div className="monthlyReportsRow" key={rowIndex}>
                {row.map((monthInfo) => (
                  <button
                    key={monthInfo.key}
                    type="button"
                    className="btnGhost monthlyReportBtn"
                    onClick={() => downloadMonthlyReportPDF(monthInfo)}
                  >
                    {monthInfo.label}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderComplaints = () => (
    <div className="panel">
      <div className="panelHead">
        <h2>📞 Support Complaints</h2>
        <p>View and manage customer support requests</p>
      </div>

      <div className="filters-row">
        <input
          type="text"
          placeholder="Search by username, subject, or message"
          value={complaintSearchTerm}
          onChange={(e) => setComplaintSearchTerm(e.target.value)}
        />
        <select
          value={complaintStatusFilter}
          onChange={(e) => setComplaintStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      <div className="tableWrap">
        {complaintsLoading ? (
          <p>Loading complaints...</p>
        ) : complaintsError ? (
          <p style={{ color: "#dc3545" }}>{complaintsError}</p>
        ) : filteredComplaints.length === 0 ? (
          <p>No complaints available.</p>
        ) : (
          <div style={{ maxHeight: "100%", overflowY: "auto" }}>
            {filteredComplaints.map((complaint) => (
              <div
                key={complaint._id}
                style={{
                  border: "1px solid #e0e0e0",
                  borderRadius: "8px",
                  padding: "16px",
                  marginBottom: "16px",
                  background: "#fff",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                }}
              >
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div>
                    <h4 style={{ margin: "0 0 4px", color: "#333" }}>
                      {complaint.subject}
                    </h4>
                    <p style={{ margin: "0", fontSize: "12px", color: "#999" }}>
                      By: <strong>{complaint.username}</strong> | {new Date(complaint.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <select
                      value={complaint.status}
                      onChange={(e) => updateComplaintStatus(complaint._id, e.target.value)}
                      style={{
                        padding: "6px 10px",
                        borderRadius: "4px",
                        border: "1px solid #ddd",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "12px",
                        fontSize: "11px",
                        fontWeight: "600",
                        background: "#e3f2fd",
                        color: "#1565c0",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {complaint.category}
                    </span>
                  </div>
                </div>

                {/* Message */}
                <p style={{ margin: "12px 0", color: "#555", fontSize: "14px", lineHeight: "1.6" }}>
                  {complaint.message}
                </p>

                {/* Admin Reply */}
                {complaint.adminReply && (
                  <div
                    style={{
                      background: "#f5f5f5",
                      padding: "12px",
                      borderLeft: "3px solid #4caf50",
                      borderRadius: "4px",
                      marginBottom: "12px",
                      fontSize: "13px",
                    }}
                  >
                    <p style={{ margin: "0 0 4px", fontWeight: "600", color: "#4caf50" }}>
                      👨‍💼 Admin Reply:
                    </p>
                    <p style={{ margin: "0", color: "#333" }}>{complaint.adminReply}</p>
                  </div>
                )}

                {/* Reply Section */}
                {selectedComplaintId === complaint._id ? (
                  <div style={{ background: "#f9f9f9", padding: "12px", borderRadius: "4px", marginTop: "12px" }}>
                    <textarea
                      value={complaintReply}
                      onChange={(e) => setComplaintReply(e.target.value)}
                      placeholder="Write your reply..."
                      rows={3}
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        fontSize: "13px",
                        fontFamily: "inherit",
                        marginBottom: "8px",
                        boxSizing: "border-box",
                      }}
                    />
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => submitComplaintReply(complaint._id)}
                        style={{
                          padding: "8px 16px",
                          background: "#4caf50",
                          color: "#fff",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "12px",
                          fontWeight: "600",
                        }}
                      >
                        Send Reply
                      </button>
                      <button
                        onClick={() => {
                          setSelectedComplaintId(null);
                          setComplaintReply("");
                        }}
                        style={{
                          padding: "8px 16px",
                          background: "#ddd",
                          color: "#333",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <button
                      onClick={() => setSelectedComplaintId(complaint._id)}
                      style={{
                        padding: "8px 16px",
                        background: "#2196f3",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "12px",
                        fontWeight: "600",
                      }}
                    >
                      Reply
                    </button>
                    <button
                      onClick={() => deleteComplaint(complaint._id)}
                      style={{
                        padding: "8px 16px",
                        background: "#dc3545",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "12px",
                        fontWeight: "600",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderChat = () => (
    <div className="panel">
      <div className="panelHead">
        <h2>💬 Chat with Staff</h2>
        <p>Select a staff member and start chatting. Messages are saved in database.</p>
      </div>

      <div className="chatContainer" style={{ display: "flex", gap: 16, height: "500px" }}>
        {/* Staff List (Left Side) */}
        <div
          style={{
            width: "280px",
            borderRight: "1px solid #d1d5db",
            overflowY: "auto",
            paddingRight: 12,
          }}
        >
          <h4 style={{ marginTop: 0, marginBottom: 12 }}>📋 Select Staff Member</h4>

          {chatStaffList.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: 14 }}>No staff members available.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {chatStaffList.map((staff) => (
                <div
                  key={staff._id}
                  onClick={() => handleSelectStaff(staff)}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 8,
                    cursor: "pointer",
                    background:
                      selectedChatStaff?._id === staff._id
                        ? "#dbeafe"
                        : "#f3f4f6",
                    border:
                      selectedChatStaff?._id === staff._id
                        ? "2px solid #0ea5e9"
                        : "1px solid #d1d5db",
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {staff.name}
                      </div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>
                        @{staff.username}
                      </div>
                    </div>
                    {unreadCounts[staff._id] > 0 && (
                      <span
                        style={{
                          background: "#ef4444",
                          color: "white",
                          padding: "2px 6px",
                          borderRadius: 10,
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {unreadCounts[staff._id]}
                      </span>
                    )}
                  </div>
                  {staff.lastMessage && (
                    <div
                      style={{
                        fontSize: 11,
                        color: "#6b7280",
                        marginTop: 6,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {staff.lastMessageFrom === "admin" ? "You: " : ""}
                      {staff.lastMessage}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chat Area (Right Side) */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
          {!selectedChatStaff ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#6b7280",
                fontSize: 16,
              }}
            >
              <p>← Select a staff member to start chatting</p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div
                style={{
                  borderBottom: "1px solid #d1d5db",
                  paddingBottom: 12,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#e5e7eb" }} />
                <div>
                  <h4 style={{ margin: 0 }}>{selectedChatStaff.name}</h4>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 12,
                      color: "#6b7280",
                    }}
                  >
                    {selectedChatStaff.staffRole} • @{selectedChatStaff.username}
                  </p>
                </div>
              </div>

              {/* Messages Area */}
              <div
                ref={chatMessagesContainerRef}
                style={{
                  flex: 1,
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  padding: 12,
                  overflowY: "auto",
                  background: "#f8fafc",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                {chatLoading ? (
                  <p style={{ color: "#6b7280", textAlign: "center" }}>
                    Loading messages...
                  </p>
                ) : chatError ? (
                  <p style={{ color: "#dc3545", textAlign: "center" }}>
                    {chatError}
                  </p>
                ) : chatMessages.length === 0 ? (
                  <p style={{ color: "#6b7280", textAlign: "center", margin: "auto" }}>
                    No messages yet. Start the conversation!
                  </p>
                ) : (
                  chatMessages.map((m, idx) => (
                    <div
                      key={m._id || idx}
                      style={{
                        display: "flex",
                        justifyContent:
                          m.senderType === "admin" ? "flex-end" : "flex-start",
                        marginBottom: 4,
                      }}
                    >
                      <div
                        style={{
                          maxWidth: "70%",
                          padding: "10px 12px",
                          borderRadius: "16px",
                          background:
                            m.senderType === "admin"
                              ? "#0ea5e9"
                              : "#d1fae5",
                          color:
                            m.senderType === "admin"
                              ? "#fff"
                              : "#065f46",
                          wordBreak: "break-word",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent:
                              "space-between",
                            alignItems: "flex-end",
                            gap: 8,
                            marginBottom: 4,
                          }}
                        >
                          <span style={{ fontSize: 11, fontWeight: 600 }}>
                            {m.senderName ||
                              (m.senderType === "admin"
                                ? "Admin"
                                : selectedChatStaff.name)}
                          </span>
                          <span style={{ fontSize: 10, opacity: 0.8 }}>
                            {new Date(
                              m.createdAt
                            ).toLocaleTimeString()}
                          </span>
                        </div>
                        <p
                          style={{
                            margin: 0,
                            whiteSpace: "pre-wrap",
                          }}
                        >
                          {m.text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message Input */}
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "flex-end",
                }}
              >
                <input
                  style={{
                    flex: 1,
                    padding: "10px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: 8,
                    fontFamily: "inherit",
                  }}
                  placeholder="Type your message..."
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendAdminChat();
                  }}
                />
                <button
                  className="btnPrimary"
                  onClick={sendAdminChat}
                  style={{ padding: "10px 16px" }}
                >
                  Send
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case "dashboard":
        return renderDashboard();
      case "users":
        return renderUsers();
      case "staff":
        return renderStaff();
      case "plantation":
        return renderPlantation();
      case "packages":
        return renderPackages();
      case "orders":
        return renderOrders();
      case "services":
        return renderServices();
      case "complaints":
        return renderComplaints();
      case "chat":
        return renderChat();
      case "reports":
        return renderReports();
      default:
        return renderDashboard();
    }
  };

  // -----------------------------
  // Main Layout
  // -----------------------------
  return (
    <div
      className={`salonAdmin ${
        theme === "dark" ? "dark-theme" : "light-theme"
      }`}
    >
      {/* Sidebar */}
      <aside className="sidebar">
        <div
          className="brand"
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab("dashboard")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setActiveTab("dashboard");
            }
          }}
          style={{ cursor: "pointer" }}
          title="Open Dashboard"
        >
          <div className="brandIcon">
            <img
              src="/img/bloom.JPG"
              alt="Bloom Heaven Logo"
              className="brandLogoImg"
            />
          </div>
          <div>
            <h2>Bloom Heaven</h2>
            <p>Control Panel</p>
          </div>
        </div>

        <div className="menu">
          {tabs.map((t) => (
            <button
              key={t.id}
              className={`menuItem ${activeTab === t.id ? "active" : ""}`}
              onClick={() => setActiveTab(t.id)}
            >
              <span className="menuIcon">{t.icon}</span>
              <span className="menuText">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="sidebarFooter">
          <button className="logoutBtn" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="mainArea">
        <div className="topBar">
          <div>
            <h1>Welcome Admin 👑</h1>
            <p>Garden & Landscaping Management System</p>
          </div>
          <div className="topActions">
            <button className="btnGhost" onClick={toggleTheme}>
              {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
            </button>
            <button
              className="btnPrimary"
              onClick={() => setActiveTab("reports")}
            >
              📄 Report
            </button>
          </div>
        </div>

        <div className="contentArea">{renderActiveTab()}</div>
      </main>
    </div>
  );
}

export default Admin;