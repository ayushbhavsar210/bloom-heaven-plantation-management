// src/Admin.js
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Admin.css";
import jsPDF from "jspdf";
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

/* =========================
   Constants & Helpers
   ========================= */
const PLANT_CATEGORIES = [
  "Indoor Flower Plant",
  "Outdoor Flower Plant",
  "Astrology Plant",
  "Decorative Plant",
  "Air Purifying Plant",
];

const SERVICE_TYPES = [
  "Gardening",
  "Landscaping",
  "Maintenance",
  "Irrigation",
  "Pest Control",
  "Consultation",
];

const initialStaff = [
  {
    id: 1,
    name: "John Doe",
    role: "Gardener",
    assignedTask: "Trim Hedges",
    salary: 15000,
    isActive: true,
    lastPaidOn: null,
  },
  {
    id: 2,
    name: "Jane Smith",
    role: "Landscape Designer",
    assignedTask: "Design New Garden",
    salary: 25000,
    isActive: true,
    lastPaidOn: "2024-02-15",
  },
  {
    id: 3,
    name: "Mike Johnson",
    role: "Plant Specialist",
    assignedTask: "Plant Maintenance",
    salary: 18000,
    isActive: false,
    lastPaidOn: "2024-01-30",
  },
];

const initialUsers = [
  {
    id: 1,
    name: "Rahul",
    email: "rahul@mail.com",
    status: "Active",
    role: "Customer",
    createdAt: "2024-02-01",
  },
  {
    id: 2,
    name: "Priya",
    email: "priya@mail.com",
    status: "Blocked",
    role: "Customer",
    createdAt: "2024-02-10",
  },
  {
    id: 3,
    name: "Admin User",
    email: "admin@mail.com",
    status: "Active",
    role: "Admin",
    createdAt: "2024-01-15",
  },
];

const initialOrders = [
  {
    id: "ORD-1001",
    customerName: "Rahul",
    totalAmount: 1500,
    itemsCount: 5,
    status: "Pending",
    package: "Silver",
    paymentStatus: "Unpaid",
    createdAt: "2024-02-20",
  },
  {
    id: "ORD-1002",
    customerName: "Priya",
    totalAmount: 2200,
    itemsCount: 8,
    status: "In Progress",
    package: "Gold",
    paymentStatus: "Unpaid",
    createdAt: "2024-02-18",
  },
  {
    id: "ORD-1003",
    customerName: "Vikram",
    totalAmount: 3500,
    itemsCount: 12,
    status: "Completed",
    package: "Platinum",
    paymentStatus: "Paid",
    createdAt: "2024-02-10",
  },
];

const initialPlants = [
  {
    id: 1,
    name: "Rose",
    category: "Outdoor Flower Plant",
    price: 100,
    stock: 20,
    isAvailable: true,
    img: "img/plants/rose.jpg",
  },
  {
    id: 2,
    name: "Peace Lily",
    category: "Air Purifying Plant",
    price: 350,
    stock: 15,
    isAvailable: true,
    img: "img/plants/peace-lily.jpg",
  },
];

const initialPackages = [
  {
    id: 1,
    name: "Silver Garden Care",
    level: "Silver",
    priceMonthly: 999,
    description: "Basic maintenance for up to 10 plants.",
    isActive: true,
  },
  {
    id: 2,
    name: "Gold Garden Care",
    level: "Gold",
    priceMonthly: 1999,
    description: "Advanced care for up to 25 plants.",
    isActive: true,
  },
  {
    id: 3,
    name: "Platinum Garden Care",
    level: "Platinum",
    priceMonthly: 3499,
    description: "Premium care for up to 50 plants & landscaping.",
    isActive: true,
  },
];

const initialServices = [
  {
    id: 1,
    title: "Garden Maintenance",
    price: 5000,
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
    img: "img/service-6.jpg",
    steps: [
      "Identify seasonal plant needs",
      "Apply season-specific care",
      "Protect plants from climate stress",
    ],
    isActive: true,
  },
];

const MONTHLY_STATS = [
  { month: "Sep", orders: 30, revenue: 15000 },
  { month: "Oct", orders: 45, revenue: 22000 },
  { month: "Nov", orders: 38, revenue: 18500 },
  { month: "Dec", orders: 52, revenue: 31000 },
  { month: "Jan", orders: 41, revenue: 25000 },
  { month: "Feb", orders: 55, revenue: 34000 },
];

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

/* =========================
   Main Admin Component
   ========================= */
function Admin() {
  const navigate = useNavigate();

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
    const adminData = localStorage.getItem("admin");
    if (!adminData) {
      navigate("/admin", { replace: true });
    }
  }, [navigate]);

  // -----------------------------
  // Sidebar Navigation Tabs
  // -----------------------------
  const tabs = [
    { id: "dashboard", label: "", icon: "" },
    { id: "users", label: "Users", icon: "👥" },
    { id: "staff", label: "Staff", icon: "👨‍🌾" },
    { id: "plantation", label: "Plantation", icon: "🌱" },
    { id: "packages", label: "Packages", icon: "📦" },
    { id: "orders", label: "Orders", icon: "🧾" },
    { id: "services", label: "Services", icon: "🛠️" },
    { id: "reports", label: "Reports", icon: "📄" },
  ];

  const [activeTab, setActiveTab] = useState("dashboard");

  const handleLogout = () => {
    localStorage.removeItem("admin");
    alert("Admin Logged Out Successfully!");
    navigate("/login");
  };

  // -----------------------------
  // Users State & Handlers
  // -----------------------------
  const [users, setUsers] = useState(initialUsers);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState("All");

  const activateUser = (id) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: "Active" } : u))
    );
  };

  const blockUser = (id) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: "Blocked" } : u))
    );
  };

  const deleteUser = (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
    }
  };

  const toggleAdminRole = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, role: u.role === "Admin" ? "Customer" : "Admin" }
          : u
      )
    );
  };

  const filteredUsers = useMemo(
    () =>
      users.filter((u) => {
        const matchesSearch =
          u.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
          u.email.toLowerCase().includes(userSearchTerm.toLowerCase());
        const matchesStatus =
          userStatusFilter === "All" || u.status === userStatusFilter;
        return matchesSearch && matchesStatus;
      }),
    [users, userSearchTerm, userStatusFilter]
  );

  // -----------------------------
  // Staff State & Handlers
  // -----------------------------
  const [staffList, setStaffList] = useState(initialStaff);
  const [staffForm, setStaffForm] = useState({
    name: "",
    role: "",
    assignedTask: "",
    salary: "",
  });
  const [staffEditId, setStaffEditId] = useState(null);

  const handleStaffInputChange = (e) => {
    const { name, value } = e.target;
    setStaffForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetStaffForm = () => {
    setStaffEditId(null);
    setStaffForm({ name: "", role: "", assignedTask: "", salary: "" });
  };

  const validateStaffForm = () => {
    if (!staffForm.name.trim() || !isAlphaSpace(staffForm.name)) {
      alert("Name is required and should contain only letters and spaces.");
      return false;
    }
    if (!staffForm.role.trim() || !isAlphaSpace(staffForm.role)) {
      alert("Role is required and should contain only letters and spaces.");
      return false;
    }
    if (!isPositiveNumber(staffForm.salary)) {
      alert("Salary must be a positive number.");
      return false;
    }
    return true;
  };

  const addOrUpdateStaff = () => {
    if (!validateStaffForm()) return;

    if (staffEditId) {
      // Update
      setStaffList((prev) =>
        prev.map((s) =>
          s.id === staffEditId
            ? {
                ...s,
                name: staffForm.name.trim(),
                role: staffForm.role.trim(),
                assignedTask: staffForm.assignedTask.trim(),
                salary: Number(staffForm.salary),
              }
            : s
        )
      );
      alert("Staff updated successfully!");
    } else {
      // Add
      const newStaff = {
        id: Date.now(),
        name: staffForm.name.trim(),
        role: staffForm.role.trim(),
        assignedTask: staffForm.assignedTask.trim(),
        salary: Number(staffForm.salary),
        isActive: true,
        lastPaidOn: null,
      };
      setStaffList((prev) => [...prev, newStaff]);
      alert("Staff added successfully!");
    }
    resetStaffForm();
  };

  const editStaff = (staff) => {
    setStaffEditId(staff.id);
    setStaffForm({
      name: staff.name,
      role: staff.role,
      assignedTask: staff.assignedTask || "",
      salary: staff.salary?.toString() || "",
    });
  };

  const deleteStaff = (id) => {
    if (window.confirm("Are you sure you want to delete this staff member?")) {
      setStaffList((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const assignStaffTask = (staff) => {
    const task = prompt(
      `Enter task for ${staff.name}`,
      staff.assignedTask || ""
    );
    if (task !== null) {
      setStaffList((prev) =>
        prev.map((s) =>
          s.id === staff.id ? { ...s, assignedTask: task } : s
        )
      );
    }
  };

  const toggleStaffActive = (id) => {
    setStaffList((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, isActive: !s.isActive } : s
      )
    );
  };

  const markStaffSalaryPaid = (id) => {
    const today = new Date().toISOString().split("T")[0];
    setStaffList((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, lastPaidOn: today } : s
      )
    );
  };

  // -----------------------------
  // Plantations State & Handlers
  // -----------------------------
  const [plants, setPlants] = useState(initialPlants);
  const [plantForm, setPlantForm] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    imageData: "",
  });
  const [plantEditId, setPlantEditId] = useState(null);
  const [plantCategoryFilter, setPlantCategoryFilter] = useState("All");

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
        imageData: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const validatePlantForm = () => {
    if (!plantForm.name.trim() || !isAlphaSpace(plantForm.name)) {
      alert("Plant name is required and should contain only letters/spaces.");
      return false;
    }
    if (!plantForm.category) {
      alert("Please select a plant category.");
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

  const handlePlantSubmit = (e) => {
    e.preventDefault();
    if (!validatePlantForm()) return;

    const { name, category, price, stock, imageData } = plantForm;

    let imageSrc;
    if (plantEditId) {
      const existing = plants.find((p) => p.id === plantEditId);
      imageSrc = imageData || existing?.img;
    } else {
      imageSrc = imageData;
    }

    if (!imageSrc) {
      alert("Please upload a plant image.");
      return;
    }

    if (plantEditId) {
      setPlants((prev) =>
        prev.map((p) =>
          p.id === plantEditId
            ? {
                ...p,
                name: name.trim(),
                category,
                price: Number(price),
                stock: Number(stock),
                img: imageSrc,
              }
            : p
        )
      );
      alert("Plant updated successfully!");
    } else {
      const newPlant = {
        id: Date.now(),
        name: name.trim(),
        category,
        price: Number(price),
        stock: Number(stock),
        isAvailable: true,
        img: imageSrc,
      };
      setPlants((prev) => [...prev, newPlant]);
      alert("Plant added successfully!");
    }

    setPlantForm({
      name: "",
      category: "",
      price: "",
      stock: "",
      imageData: "",
    });
    setPlantEditId(null);
  };

  const editPlant = (plant) => {
    setPlantEditId(plant.id);
    setPlantForm({
      name: plant.name,
      category: plant.category,
      price: plant.price.toString(),
      stock: plant.stock.toString(),
      imageData: plant.img || "",
    });
  };

  const deletePlant = (id) => {
    if (window.confirm("Delete this plant?")) {
      setPlants((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const togglePlantAvailability = (id) => {
    setPlants((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, isAvailable: !p.isAvailable } : p
      )
    );
  };

  const filteredPlants = useMemo(
    () =>
      plantCategoryFilter === "All"
        ? plants
        : plants.filter((p) => p.category === plantCategoryFilter),
    [plants, plantCategoryFilter]
  );

  // -----------------------------
// Packages State & Handlers
// -----------------------------

const [packages, setPackages] = useState(() => {
  const stored = localStorage.getItem("gardenPackages");
  return stored ? JSON.parse(stored) : initialPackages;
});

const [packageForm, setPackageForm] = useState({
  // name: "",
  level: "",
  priceMonthly: "",
  description: "",
});

const [packageEditId, setPackageEditId] = useState(null);


/* -----------------------------
   AUTO SAVE TO LOCAL STORAGE
----------------------------- */

useEffect(() => {
  localStorage.setItem("gardenPackages", JSON.stringify(packages));
}, [packages]);


/* -----------------------------
   INPUT CHANGE
----------------------------- */

const handlePackageChange = (e) => {
  const { name, value } = e.target;
  setPackageForm((prev) => ({ ...prev, [name]: value }));
};


/* -----------------------------
   VALIDATION
----------------------------- */

const validatePackageForm = () => {

  if (!packageForm.name.trim() || !isAlphaSpace(packageForm.name)) {
    alert("Package name is required and should contain only letters/spaces.");
    return false;
  }

  if (!packageForm.level) {
    alert("Please select a package level.");
    return false;
  }

  if (!isPositiveNumber(packageForm.priceMonthly)) {
    alert("Monthly price must be a positive number.");
    return false;
  }

  if (!packageForm.description.trim()) {
    alert("Description is required.");
    return false;
  }

  return true;
};


/* -----------------------------
   ADD / UPDATE PACKAGE
----------------------------- */

const addOrUpdatePackage = (e) => {

  e.preventDefault();

  if (!validatePackageForm()) return;

  const { name, level, priceMonthly, description } = packageForm;

  if (packageEditId) {

    setPackages((prev) =>
      prev.map((pkg) =>
        pkg.id === packageEditId
          ? {
              ...pkg,
              name: name.trim(),
              level,
              priceMonthly: Number(priceMonthly),
              description: description.trim(),
            }
          : pkg
      )
    );

    alert("Package updated successfully!");

  } else {

    const newPackage = {
      id: Date.now(),
      name: name.trim(),
      level,
      priceMonthly: Number(priceMonthly),
      description: description.trim(),
      isActive: true,
    };

    setPackages((prev) => [...prev, newPackage]);

    alert("Package added successfully!");
  }

  setPackageForm({
    // name: "",
    level: "",
    priceMonthly: "",
    description: "",
  });

  setPackageEditId(null);
};


/* -----------------------------
   EDIT PACKAGE
----------------------------- */

const editPackage = (pkg) => {

  setPackageEditId(pkg.id);

  setPackageForm({
    name: pkg.name,
    level: pkg.level,
    priceMonthly: pkg.priceMonthly.toString(),
    description: pkg.description,
  });

};


/* -----------------------------
   DELETE PACKAGE
----------------------------- */

const deletePackage = (id) => {

  if (window.confirm("Delete this package?")) {

    setPackages((prev) =>
      prev.filter((p) => p.id !== id)
    );

  }

};


/* -----------------------------
   ACTIVE / INACTIVE TOGGLE
----------------------------- */

const togglePackageActive = (id) => {

  setPackages((prev) =>
    prev.map((p) =>
      p.id === id
        ? { ...p, isActive: !p.isActive }
        : p
    )
  );

};
  // -----------------------------
  // Orders State & Handlers
  // -----------------------------
  const [orders, setOrders] = useState(initialOrders);
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [orderSearchTerm, setOrderSearchTerm] = useState("");

  const updateOrderStatus = (id, status) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
  };

  const markOrderPaid = (id) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, paymentStatus: "Paid" } : o
      )
    );
  };

  const cancelOrder = (id) => {
    if (window.confirm("Cancel this order?")) {
      updateOrderStatus(id, "Cancelled");
    }
  };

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
  const [services, setServices] = useState(initialServices);
  const [serviceForm, setServiceForm] = useState({
    title: "",
    price: "",
    stepsText: "",
    imageData: "",
  });
  const [serviceEditId, setServiceEditId] = useState(null);
  const [serviceSearchTerm, setServiceSearchTerm] = useState("");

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
    const stepsArray = getStepsFromText(serviceForm.stepsText);
    if (stepsArray.length === 0) {
      alert("Please add at least one step (one per line).");
      return null;
    }
    return stepsArray;
  };

  const addOrUpdateService = (e) => {
    e.preventDefault();
    const steps = validateServiceForm();
    if (!steps) return;

    const { title, price, imageData } = serviceForm;

    let imageSrc;
    if (serviceEditId) {
      const existing = services.find((s) => s.id === serviceEditId);
      imageSrc = imageData || existing?.img;
    } else {
      imageSrc = imageData;
    }

    if (!imageSrc) {
      alert("Please upload a service image.");
      return;
    }

    if (serviceEditId) {
      setServices((prev) =>
        prev.map((s) =>
          s.id === serviceEditId
            ? {
                ...s,
                title: title.trim(),
                price: Number(price),
                img: imageSrc,
                steps,
              }
            : s
        )
      );
      alert("Service updated successfully!");
    } else {
      const newService = {
        id: Date.now(),
        title: title.trim(),
        price: Number(price),
        img: imageSrc,
        steps,
        isActive: true,
      };
      setServices((prev) => [...prev, newService]);
      alert("Service added successfully!");
    }

    setServiceForm({ title: "", price: "", stepsText: "", imageData: "" });
    setServiceEditId(null);
  };

  const editService = (service) => {
    setServiceEditId(service.id);
    setServiceForm({
      title: service.title,
      price: service.price.toString(),
      stepsText: service.steps.join("\n"),
      imageData: service.img || "",
    });
  };

  const deleteService = (id) => {
    if (window.confirm("Delete this service?")) {
      setServices((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const toggleServiceActive = (id) => {
    setServices((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, isActive: !s.isActive } : s
      )
    );
  };

  const filteredServices = useMemo(
    () =>
      services.filter((s) =>
        s.title.toLowerCase().includes(serviceSearchTerm.toLowerCase())
      ),
    [services, serviceSearchTerm]
  );

  // -----------------------------
  // Dashboard Stats & Charts
  // -----------------------------
  const plantCategoryStats = useMemo(() => {
    const counts = {};
    PLANT_CATEGORIES.forEach((cat) => {
      counts[cat] = 0;
    });
    plants.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return PLANT_CATEGORIES.map((cat) => ({
      category: cat,
      count: counts[cat] || 0,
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

  // -----------------------------
  // PDF Report
  // -----------------------------
  const downloadAdminReportPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Garden Management Admin Report", 14, 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    let y = 30;
    const addLine = (label, value) => {
      doc.text(`${label}: ${value}`, 14, y);
      y += 8;
    };

    addLine("Total Users", dashboardStats.totalUsers);
    addLine("Active Users", dashboardStats.activeUsers);
    addLine("Total Staff", dashboardStats.totalStaff);
    addLine("Active Staff", dashboardStats.activeStaff);
    addLine("Total Plants", dashboardStats.totalPlants);
    addLine("Out-of-stock Plants", dashboardStats.outOfStockPlants);
    addLine("Total Packages", dashboardStats.totalPackages);
    addLine("Active Packages", dashboardStats.activePackages);
    addLine("Total Services", dashboardStats.totalServices);
    addLine("Active Services", dashboardStats.activeServices);
    addLine("Total Orders", dashboardStats.totalOrders);
    addLine("Pending Orders", dashboardStats.pendingOrders);
    addLine("In Progress Orders", dashboardStats.inProgressOrders);
    addLine("Completed Orders", dashboardStats.completedOrders);
    addLine("Cancelled Orders", dashboardStats.cancelledOrders);
    addLine(
      "Total Revenue (Paid)",
      `₹${dashboardStats.revenuePaid.toLocaleString("en-IN")}`
    );

    y += 8;
    doc.setFont("helvetica", "bold");
    doc.text("Generated By: Garden Admin Panel", 14, y);

    doc.save("Garden_Admin_Report.pdf");
  };

  // -----------------------------
  // Column Definitions (CommonTable)
  // -----------------------------

  const userColumns = useMemo(
    () => [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "email", header: "Email" },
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
      { accessorKey: "createdAt", header: "Joined" },
      {
        id: "actions",
        header: "Actions",
        Cell: ({ row }) => {
          const u = row.original;
          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                className="miniBtn success"
                onClick={() => activateUser(u.id)}
                disabled={u.status === "Active"}
              >
                Activate
              </button>
              <button
                className="miniBtn"
                onClick={() => blockUser(u.id)}
                disabled={u.status === "Blocked"}
              >
                Block
              </button>
              {/* <button
                className="miniBtn"
                onClick={() => toggleAdminRole(u.id)}
              >
                {u.role === "Admin" ? "Remove Admin" : "Make Admin"}
              </button> */}
              <button
                className="miniBtn danger"
                onClick={() => deleteUser(u.id)}
              >
                Delete
              </button>
            </div>
          );
        },
      },
    ],
    []
  );

  const staffColumns = useMemo(
    () => [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "role", header: "Role" },
      {
        accessorKey: "assignedTask",
        header: "Assigned Task",
        Cell: ({ row }) => row.original.assignedTask || "-",
      },
      {
        accessorKey: "salary",
        header: "Salary (₹)",
        Cell: ({ row }) =>
          `₹${row.original.salary?.toLocaleString("en-IN")}`,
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
        header: "Actions",
        Cell: ({ row }) => {
          const s = row.original;
          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="miniBtn" onClick={() => editStaff(s)}>
                Edit
              </button>
              <button
                className="miniBtn danger"
                onClick={() => deleteStaff(s.id)}
              >
                Delete
              </button>
              <button
                className="miniBtn"
                onClick={() =>
                  assignStaffTask({
                    id: s.id,
                    name: s.name,
                    assignedTask: s.assignedTask,
                  })
                }
              >
                Assign Task
              </button>
              <button
                className="miniBtn"
                onClick={() => toggleStaffActive(s.id)}
              >
                {s.isActive ? "Deactivate" : "Activate"}
              </button>
              <button
                className="miniBtn success"
                onClick={() => markStaffSalaryPaid(s.id)}
              >
                Mark Salary Paid
              </button>
            </div>
          );
        },
      },
    ],
    []
  );

  const plantColumns = useMemo(
    () => [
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
      { accessorKey: "category", header: "Category" },
      {
        accessorKey: "price",
        header: "Price (₹)",
        Cell: ({ row }) => `₹${row.original.price}`,
      },
      { accessorKey: "stock", header: "Stock" },
      {
        header: "Availability",
        Cell: ({ row }) =>
          row.original.isAvailable ? "Available" : "Unavailable",
      },
      {
        id: "actions",
        header: "Actions",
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
              <button
                className="miniBtn"
                onClick={() => togglePlantAvailability(p.id)}
              >
                {p.isAvailable ? "Mark Unavailable" : "Mark Available"}
              </button>
            </div>
          );
        },
      },
    ],
    []
  );

  const packageColumns = useMemo(
    () => [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "level", header: "Level" },
      {
        accessorKey: "priceMonthly",
        header: "Price / Month (₹)",
        Cell: ({ row }) => `₹${row.original.priceMonthly}`,
      },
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
                onClick={() => togglePackageActive(pkg.id)}
              >
                {pkg.isActive ? "Deactivate" : "Activate"}
              </button>
            </div>
          );
        },
      },
    ],
    []
  );

  const orderColumns = useMemo(
    () => [
      { accessorKey: "id", header: "Order ID" },
      { accessorKey: "customerName", header: "Customer" },
      { accessorKey: "package", header: "Package" },
      { accessorKey: "itemsCount", header: "Items" },
      {
        accessorKey: "totalAmount",
        header: "Total Amount (₹)",
        Cell: ({ row }) =>
          `₹${row.original.totalAmount.toLocaleString("en-IN")}`,
      },
      { accessorKey: "status", header: "Status" },
      { accessorKey: "paymentStatus", header: "Payment" },
      { accessorKey: "createdAt", header: "Date" },
      {
        id: "actions",
        header: "Actions",
        Cell: ({ row }) => {
          const o = row.original;
          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {o.status === "Pending" && (
                <button
                  className="miniBtn success"
                  onClick={() => updateOrderStatus(o.id, "Confirmed")}
                >
                  Confirm
                </button>
              )}
              {o.status === "Confirmed" && (
                <button
                  className="miniBtn"
                  onClick={() => updateOrderStatus(o.id, "In Progress")}
                >
                  Start Work
                </button>
              )}
              {o.status === "In Progress" && (
                <button
                  className="miniBtn success"
                  onClick={() => updateOrderStatus(o.id, "Completed")}
                >
                  Complete
                </button>
              )}
              {o.status !== "Cancelled" && o.status !== "Completed" && (
                <button
                  className="miniBtn danger"
                  onClick={() => cancelOrder(o.id)}
                >
                  Cancel
                </button>
              )}
              {o.paymentStatus === "Unpaid" && o.status === "Completed" && (
                <button
                  className="miniBtn success"
                  onClick={() => markOrderPaid(o.id)}
                >
                  Mark Paid
                </button>
              )}
            </div>
          );
        },
      },
    ],
    []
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
                onClick={() => toggleServiceActive(s.id)}
              >
                {s.isActive ? "Deactivate" : "Activate"}
              </button>
            </div>
          );
        },
      },
    ],
    []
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
          <h3>Revenue & Orders (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart
              data={MONTHLY_STATS}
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
        <p>View, block/unblock and manage customers & admins</p>
      </div>

      <div className="filters-row">
        <input
          type="text"
          placeholder="Search by name or email"
          value={userSearchTerm}
          onChange={(e) => setUserSearchTerm(e.target.value)}
        />
        <select
          value={userStatusFilter}
          onChange={(e) => setUserStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Blocked">Blocked</option>
        </select>
      </div>

      <div className="tableWrap">
        {filteredUsers.length === 0 ? (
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
        <p>Manage gardeners, designers and plant specialists</p>
      </div>

      <div className="formGrid">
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
            placeholder="e.g. Gardener"
          />
        </div>
        <div className="field">
          <label>Assigned Task</label>
          <input
            name="assignedTask"
            value={staffForm.assignedTask}
            onChange={handleStaffInputChange}
            placeholder="e.g. Trim Hedges"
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
        <div className="formButtons">
          <button className="btnPrimary" onClick={addOrUpdateStaff}>
            {staffEditId ? "Update Staff" : "Add Staff"}
          </button>
          <button className="btnDanger" onClick={resetStaffForm}>
            Clear
          </button>
        </div>
      </div>

      <div className="tableWrap">
        {staffList.length === 0 ? (
          <p>No staff available.</p>
        ) : (
          <CommonTable
            columns={staffColumns}
            data={staffList}
            fileName="staff-list"
            showSelection={false}
          />
        )}
      </div>
    </div>
  );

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
            name="name"
            placeholder="Plant Name"
            value={plantForm.name}
            onChange={handlePlantFormChange}
          />
          <select
            name="category"
            value={plantForm.category}
            onChange={handlePlantFormChange}
          >
            <option value="">Select Category</option>
            {PLANT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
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
            type="file"
            accept="image/*"
            onChange={handlePlantImageChange}
          />
          <button type="submit" className="btnPrimary">
            {plantEditId ? "Update Plant" : "Add Plant"}
          </button>
          {plantEditId && (
            <button
              type="button"
              className="btnDanger"
              onClick={() => {
                setPlantEditId(null);
                setPlantForm({
                  name: "",
                  category: "",
                  price: "",
                  stock: "",
                  imageData: "",
                });
              }}
            >
              Cancel Edit
            </button>
          )}
        </form>

        <div className="filters-row">
          <label>
            Filter by Category:{" "}
            <select
              value={plantCategoryFilter}
              onChange={(e) => setPlantCategoryFilter(e.target.value)}
            >
              <option value="All">All</option>
              {PLANT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="tableWrap">
          {filteredPlants.length === 0 ? (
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
        <form className="package-form" onSubmit={addOrUpdatePackage}>
          <input
            type="text"
            name="name"
            placeholder="Package Name"
            value={packageForm.name}
            onChange={handlePackageChange}
          />
          <select
            name="level"
            value={packageForm.level}
            onChange={handlePackageChange}
          >
            <option value="">Select Level</option>
            <option value="Silver">Silver</option>
            <option value="Gold">Gold</option>
            <option value="Platinum">Platinum</option>
          </select>
          <input
            type="number"
            name="priceMonthly"
            placeholder="Monthly Price (₹)"
            value={packageForm.priceMonthly}
            onChange={handlePackageChange}
          />
          <input
            type="text"
            name="description"
            placeholder="Short Description"
            value={packageForm.description}
            onChange={handlePackageChange}
          />
          <button type="submit" className="btnPrimary">
            {packageEditId ? "Update Package" : "Add Package"}
          </button>
          {packageEditId && (
            <button
              type="button"
              className="btnDanger"
              onClick={() => {
                setPackageEditId(null);
                setPackageForm({
                  name: "",
                  level: "",
                  priceMonthly: "",
                  description: "",
                });
              }}
            >
              Cancel Edit
            </button>
          )}
        </form>

        <div className="tableWrap">
          {packages.length === 0 ? (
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

      <div className="filters-row">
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
      </div>

      <div className="tableWrap">
        {filteredOrders.length === 0 ? (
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

      <div className="filters-row">
        <input
          type="text"
          placeholder="Search service by title"
          value={serviceSearchTerm}
          onChange={(e) => setServiceSearchTerm(e.target.value)}
        />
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
        {filteredServices.length === 0 ? (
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
        <div className="reportStats">
          <div className="reportStat">
            <span>Total Users</span>
            <b>{dashboardStats.totalUsers}</b>
          </div>
          <div className="reportStat">
            <span>Active Users</span>
            <b>{dashboardStats.activeUsers}</b>
          </div>
          <div className="reportStat">
            <span>Total Staff</span>
            <b>{dashboardStats.totalStaff}</b>
          </div>
          <div className="reportStat">
            <span>Active Staff</span>
            <b>{dashboardStats.activeStaff}</b>
          </div>
          <div className="reportStat">
            <span>Total Plants</span>
            <b>{dashboardStats.totalPlants}</b>
          </div>
          <div className="reportStat">
            <span>Out-of-stock Plants</span>
            <b>{dashboardStats.outOfStockPlants}</b>
          </div>
          <div className="reportStat">
            <span>Total Orders</span>
            <b>{dashboardStats.totalOrders}</b>
          </div>
          <div className="reportStat">
            <span>Completed Orders</span>
            <b>{dashboardStats.completedOrders}</b>
          </div>
          <div className="reportStat">
            <span>Total Revenue (Paid)</span>
            <b>₹{dashboardStats.revenuePaid.toLocaleString("en-IN")}</b>
          </div>
        </div>
        <button className="btnPrimary" onClick={downloadAdminReportPDF}>
          ⬇ Download Report PDF
        </button>
      </div>
    </div>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case "":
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
        <div className="brand">
          <div className="brandIcon">🌿</div>
          <div>
            <h2>Garden Admin</h2>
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
            <button
              className="btnGhost"
              onClick={() => setActiveTab("dashboard")}
            >
              🏠 Home
            </button>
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