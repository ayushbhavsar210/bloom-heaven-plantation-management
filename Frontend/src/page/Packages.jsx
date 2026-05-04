import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { API_BASE } from "../utils/apiBase";
import { apiFetch } from "../utils/apiFetch";
import { readCartItems, writeCartItems } from "../utils/storageHelpers";

const parseDurationDays = (durationValue) => {
  const raw = String(durationValue || "").trim().toLowerCase();
  if (!raw) return 0;
  if (raw === "month" || raw === "1 month") return 30;

  const numberValue = Number(raw);
  if (!Number.isNaN(numberValue) && numberValue > 0) return Math.floor(numberValue);

  const dayMatch = raw.match(/(\d+)\s*day/);
  if (dayMatch) return Number(dayMatch[1] || 0);

  const monthMatch = raw.match(/(\d+)\s*month/);
  if (monthMatch) return Number(monthMatch[1] || 0) * 30;

  const weekMatch = raw.match(/(\d+)\s*week/);
  if (weekMatch) return Number(weekMatch[1] || 0) * 7;

  return 0;
};

const Packages = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // ✅ check if page opened from user panel
  const isUserPage = location.pathname.startsWith("/user");

  useEffect(() => {
    const fetchPackages = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await apiFetch(`/api/packages?activeOnly=true`);
        const result = await response.json();
        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to load packages");
        }
        setPackages(result.data || []);
      } catch (err) {
        setError(err.message || "Unable to load packages");
        setPackages([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const handleSelectPackage = async (pkg) => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser"));

    if (!currentUser) {
      navigate("/login");
      return;
    }

    // Add package to cart instead of direct purchase
    const cartItem = {
      cartItemId: `package-${pkg._id || pkg.id}`,
      id: pkg._id || pkg.id,
      title: pkg.name,
      price: Number(pkg.price || 0),
      quantity: 1,
      itemType: "package",
      duration: pkg.duration || "month",
      durationDays: parseDurationDays(pkg.duration),
      features: Array.isArray(pkg.features) ? pkg.features : [],
      description: pkg.description || "",
    };

    try {
      if (isAuthenticated) {
        const response = await apiFetch("/api/user/cart", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ item: cartItem }),
        });
        const data = await response.json();
        if (!response.ok || !data?.success) {
          throw new Error(data?.message || "Failed to add package to cart");
        }
      } else {
        const existingCart = readCartItems();
        const existingIndex = existingCart.findIndex(
          (item) => item.cartItemId === cartItem.cartItemId
        );

        if (existingIndex >= 0) {
          existingCart[existingIndex] = {
            ...existingCart[existingIndex],
            quantity: 1,
          };
        } else {
          existingCart.push(cartItem);
        }

        writeCartItems(existingCart);
      }

      window.dispatchEvent(new Event("cartUpdated"));
      alert("Package added to cart!");
      navigate(isUserPage ? "/user/cart" : "/cart");
    } catch (err) {
      alert(err.message || "Unable to add package to cart");
    }
  };

  return (
    <>
      {/* ✅ Show only for guest */}
      {!isUserPage && <Topbar />}
      {!isUserPage && <Navbar />}

      <div className="container-xxl py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 style={{ color: "#2e7d32" }}>
              Our Garden Packages
            </h2>
          </div>

          {loading && <p className="text-center">Loading packages...</p>}
          {error && <p className="text-center text-danger">{error}</p>}

          <div className="row g-4 justify-content-center">
            {packages.map((pkg) => (
              <div className="col-lg-4 col-md-6" key={pkg._id || pkg.id}>
                <div className="p-4 h-100 text-center bg-white rounded shadow">
                  <h5 className="fw-bold">{pkg.name}</h5>

                  <h2 className="text-success fw-bold">
                    ₹ {Number(pkg.price || 0).toLocaleString("en-IN")}
                  </h2>

                  <p><strong>{pkg.duration || "month"}</strong></p>

                  <ul className="list-unstyled text-start mt-3">
                    {Array.isArray(pkg.features) &&
                      pkg.features.map((f, i) => (
                        <li key={i}>✔ {f.trim()}</li>
                      ))}
                  </ul>

                  <p className="small text-muted mt-3 mb-0">{pkg.description}</p>

                  <button
                    className="btn btn-success w-100 mt-3"
                    onClick={() => handleSelectPackage(pkg)}
                  >
                    {pkg.buttonLabel || "Add to Cart"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ✅ Show only for guest */}
      {!isUserPage && <Footer />}
    </>
  );
};

export default Packages;