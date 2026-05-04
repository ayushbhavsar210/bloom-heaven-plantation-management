import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { API_BASE } from "../utils/apiBase";
import { apiFetch } from "../utils/apiFetch";
import { readCartItems, writeCartItems } from "../utils/storageHelpers";

const defaultServices = [
  {
    id: 1,
    title: "Garden Maintenance",
    price: 5000,
    img: "/img/service-1.jpg",
    durationDays: 30,
    steps: [
      "Inspect plants, soil, and garden area",
      "Remove weeds and dry leaves",
      "Water plants and apply organic fertilizers",
    ],
  },
  {
    id: 2,
    title: "Lawn Care",
    price: 4000,
    img: "/img/service-2.jpg",
    durationDays: 15,
    steps: [
      "Mow grass evenly",
      "Trim edges and remove weeds",
      "Apply fertilizers and pest control if required",
    ],
  },
  {
    id: 3,
    title: "Plantation Services",
    price: 6000,
    img: "/img/service-3.jpg",
    durationDays: 20,
    steps: [
      "Select suitable plants for the space",
      "Prepare soil with nutrients",
      "Plant and water properly",
    ],
  },
  {
    id: 4,
    title: "Irrigation Management",
    price: 7000,
    img: "/img/service-4.jpg",
    durationDays: 30,
    steps: [
      "Analyze water requirement",
      "Install drip or sprinkler system",
      "Schedule watering cycles",
    ],
  },
  {
    id: 5,
    title: "Pruning & Trimming",
    price: 3500,
    img: "/img/service-5.jpg",
    durationDays: 10,
    steps: [
      "Identify damaged branches",
      "Trim plants carefully",
      "Shape plants for better growth",
    ],
  },
  {
    id: 6,
    title: "Seasonal Care",
    price: 4500,
    img: "/img/service-6.jpg",
    durationDays: 25,
    steps: [
      "Identify seasonal plant needs",
      "Apply season-specific care",
      "Protect plants from climate stress",
    ],
  },
];

const stepsFallbackByTitle = defaultServices.reduce((acc, service) => {
  acc[String(service.title || "").toLowerCase()] = Array.isArray(service.steps)
    ? service.steps
    : [];
  return acc;
}, {});

function Services() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeDateCardServiceId, setActiveDateCardServiceId] = useState(null);
  const [pendingStartDate, setPendingStartDate] = useState("");

  // check user panel
  const isUserPage = location.pathname.startsWith("/user");

  const normalizeService = (service, index) => ({
    id: service._id || service.id || index + 1,
    title: service.title || service.serviceName || "Service",
    price: Number(service.price || 0),
    img: String(service.img || "").trim(),
    durationDays: Number(service.durationDays || 30),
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
  });

  useEffect(() => {
    const loadServices = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_BASE}/services`);
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to fetch services");
        }

        const normalized = (result.data || []).map(normalizeService);
        if (normalized.length === 0) {
          setServices(defaultServices);
        } else {
          setServices(normalized.filter((service) => service.isActive));
        }
      } catch (err) {
        setError(err.message || "Unable to load services");
        setServices(defaultServices);
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, []);

  const visibleServices = useMemo(
    () => services.filter((service) => service.isActive !== false),
    [services]
  );

  const resolveServiceImage = (img) => {
    if (!img) return "/img/service-1.jpg";
    if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("/")) {
      return img;
    }
    return `/${img}`;
  };

  /* STEP ANIMATION */
  useEffect(() => {
    const items = document.querySelectorAll(".step-item");

    if (items.length === 0) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
          }
        });
      },
      { threshold: 0.2 }
    );

    items.forEach((item) => observer.observe(item));

    return () => {
      items.forEach((item) => observer.unobserve(item));
      observer.disconnect();
    };
  }, [visibleServices]);

  const getDisplaySteps = (service) => {
    const apiSteps = Array.isArray(service.steps)
      ? service.steps.filter(Boolean)
      : [];

    if (apiSteps.length > 0) {
      return apiSteps;
    }

    return (
      stepsFallbackByTitle[String(service.title || "").toLowerCase()] ||
      ["Service steps will be updated soon."]
    );
  };

  const openStartDateCard = (service) => {
    setActiveDateCardServiceId(service.id);
    setPendingStartDate("");
  };

  const closeStartDateCard = () => {
    setActiveDateCardServiceId(null);
    setPendingStartDate("");
  };

  /* ADD TO CART */
  const handleAddToCart = async (service) => {
    const selectedStartDate = String(pendingStartDate || "").trim();
    if (!selectedStartDate) {
      alert("Please select service start date.");
      return;
    }

    const cartItem = {
      cartItemId: `service-${service.id}-${selectedStartDate}`,
      id: service.id,
      title: service.title,
      price: service.price,
      img: service.img,
      quantity: 1,
      itemType: "service",
      durationDays: Number(service.durationDays || 0),
      startDate: selectedStartDate,
    };

    if (isAuthenticated) {
      try {
        const response = await apiFetch("/api/user/cart", {
          method: "POST",
          body: JSON.stringify({ item: cartItem })
        });
        const data = await response.json();
        if (data.success) {
          closeStartDateCard();
          navigate(isUserPage ? "/user/cart" : "/cart");
        }
      } catch (error) {
        console.error("Error adding to cart:", error);
      }
    } else {
      const existingCart = readCartItems();

      const existingItem = existingCart.find(
        (item) => item.cartItemId === cartItem.cartItemId
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        existingCart.push(cartItem);
      }

      writeCartItems(existingCart);
      closeStartDateCard();

      navigate(isUserPage ? "/user/cart" : "/cart");
    }
  };

  return (
    <>
      {/* Guest only */}
      {!isUserPage && <Topbar />}
      {!isUserPage && <Navbar />}

      {/* HEADER */}
      <div
        style={{
          background:
            "linear-gradient(rgba(15,66,41,.75), rgba(15,66,41,.75)), url('/img/carousel1.jpg') center/cover",
          padding: "100px 0",
          textAlign: "center",
          color: "#fff",
        }}
      >
        <h1 style={{ fontSize: "48px", fontWeight: "700" }}>
          Our Gardening Services
        </h1>
        <p style={{ fontSize: "20px" }}>
          Step-by-Step Professional Gardening Solutions
        </p>
      </div>

      {/* SERVICE DETAILS */}
      <div className="service-detail-section">
        <div className="container">
          {loading && <p>Loading services...</p>}
          {!loading && error && <p style={{ color: "#dc3545" }}>{error}</p>}

          {visibleServices.map((service, index) => (
            <div
              className={`service-row ${
                index % 2 !== 0 ? "reverse" : ""
              }`}
              key={service.id}
            >
              <div className="service-image">
                <img src={resolveServiceImage(service.img)} alt={service.title} />
              </div>

              <div className="service-text">
                <h3>{service.title}</h3>

                <h5 className="price">
                  ₹ {service.price.toLocaleString()}
                </h5>

                <p className="small text-muted mb-2">
                  Duration: {Number(service.durationDays || 0)} days
                </p>

                <ul>
                  {getDisplaySteps(service).map((step, i) => (
                    <li
                      className="step-item"
                      style={{ transitionDelay: `${i * 0.2}s` }}
                      key={i}
                    >
                      <span>Step {i + 1}:</span> {step}
                    </li>
                  ))}
                </ul>

                <button
                  className="btn btn-success mt-3"
                  onClick={() => openStartDateCard(service)}
                >
                  Add to Cart
                </button>

                {activeDateCardServiceId === service.id && (
                  <div className="start-date-card mt-3">
                    <p className="start-date-title">Select Service Start Date</p>
                    <input
                      type="date"
                      className="form-control"
                      min={new Date().toISOString().split("T")[0]}
                      value={pendingStartDate}
                      onChange={(e) => setPendingStartDate(e.target.value)}
                    />
                    <div className="start-date-actions">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => handleAddToCart(service)}
                        disabled={!pendingStartDate}
                      >
                        Confirm Add
                      </button>
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        onClick={closeStartDateCard}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Guest only */}
      {!isUserPage && <Footer />}

      <style>{`
        .service-detail-section {
          padding: 100px 0;
          background: #f8f9fa;
        }

        .service-row {
          display: flex;
          align-items: center;
          gap: 80px;
          margin-bottom: 70px;
        }

        .service-row.reverse {
          flex-direction: row-reverse;
        }

        .service-image img {
          width: 80%;
          max-width: 500px;
          border-radius: 20px;
          box-shadow: 0 12px 30px rgba(0,0,0,0.15);
        }

        .service-text h3 {
          color: #0f4229;
          font-weight: 700;
          margin-bottom: 10px;
        }

        .price {
          color: #198754;
          font-weight: 700;
          margin-bottom: 15px;
          font-size: 20px;
        }

        .service-text ul {
          list-style: none;
          padding: 0;
        }

        .step-item {
          opacity: 0;
          transform: translateY(25px);
          margin-bottom: 14px;
          font-size: 16px;
          color: #444;
          transition: all 0.6s ease;
        }

        .step-item.show {
          opacity: 1;
          transform: translateY(0);
        }

        .step-item span {
          color: #198754;
          font-weight: 600;
        }

        .start-date-card {
          border: 1px solid #d6e9da;
          background: #f5fbf6;
          border-radius: 12px;
          padding: 12px;
          max-width: 340px;
        }

        .start-date-title {
          margin: 0 0 8px 0;
          color: #0f4229;
          font-weight: 600;
        }

        .start-date-actions {
          display: flex;
          gap: 8px;
          margin-top: 10px;
        }

        @media (max-width: 768px) {
          .service-row,
          .service-row.reverse {
            flex-direction: column;
            text-align: center;
          }

          .service-image img {
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}

export default Services;