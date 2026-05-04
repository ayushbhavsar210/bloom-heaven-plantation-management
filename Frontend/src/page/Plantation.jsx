import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Plantation.css";
import { API_BASE } from "../utils/apiBase";
import { apiFetch } from "../utils/apiFetch";
import { readCartItems, writeCartItems, readWishlistItems, writeWishlistItems } from "../utils/storageHelpers";

const Plantation = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const isUserPage = location.pathname.startsWith("/user");

  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const resolvePlantImage = (img) => {
    const raw = String(img || "").trim();
    if (!raw) return "https://via.placeholder.com/420x240?text=No+Image";

    const cleaned = raw.replace(/\\s+/g, "%20");
    if (/^https?:\/\//i.test(cleaned)) return cleaned;

    const serverBase = API_BASE.replace("/api", "");

    if (cleaned.startsWith("/img")) {
      return cleaned; // frontend public asset
    }

    const candidate = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
    const url = `${serverBase}${candidate}`.replace(/([^:]\/)(\/+)/g, "$1");
    return url;
  };

  const [wishlist, setWishlist] = useState([]);
  const [quantity, setQuantity] = useState({});
  const [selectedPlant, setSelectedPlant] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const loadWishlist = async () => {
      if (isAuthenticated) {
        try {
          const response = await apiFetch("/api/user/wishlist");
          const data = await response.json();
          if (data.success) {
            setWishlist(data.data);
          }
        } catch (error) {
          console.error("Error loading wishlist:", error);
        }
      } else {
        setWishlist(readWishlistItems());
      }
    };
    loadWishlist();
  }, [isAuthenticated]);

  useEffect(() => {
    const fetchPlants = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_BASE}/plants`);
        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to load plants");
        }

        const normalized = (result.data || []).map((p) => ({
          id: p._id,
          title: p.title || "Uncategorized",
          name: p.name || "",
          img: resolvePlantImage(p.img || ""),
          price: Number(p.price || 0),
          ph: p.ph || "-",
          sunlight: p.sunlight || "-",
          watering: p.watering || "-",
          soil: p.soil || "-",
          maintenance: p.maintenance || "-",
          astrology: p.astrology || "",
          placement: p.placement || "",
          benefits: Array.isArray(p.benefits) ? p.benefits : [],
          stock: Number(p.stock || 0),
          isAvailable: Number(p.stock || 0) > 0,
        }));

        setPlants(normalized);
      } catch (fetchError) {
        setError(fetchError.message || "Unable to load plants");
        setPlants([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPlants();
  }, []);

  const filterButtons = useMemo(
    () => ["All", ...new Set(plants.map((p) => p.title).filter(Boolean))],
    [plants]
  );

  const filteredCategories = useMemo(() => {
    const categoryMap = {};

    plants.forEach((plant) => {
      const inCategory = activeCategory === "All" || plant.title === activeCategory;
      const inSearch = plant.name.toLowerCase().includes(searchTerm.toLowerCase());

      if (!inCategory || !inSearch) return;

      if (!categoryMap[plant.title]) {
        categoryMap[plant.title] = [];
      }
      categoryMap[plant.title].push(plant);
    });

    return Object.keys(categoryMap).map((title) => ({
      title,
      plants: categoryMap[title],
    }));
  }, [plants, activeCategory, searchTerm]);

  const increaseQty = (name) => {
    setQuantity((prev) => ({
      ...prev,
      [name]: (prev[name] || 1) + 1,
    }));
  };

  const decreaseQty = (name) => {
    setQuantity((prev) => ({
      ...prev,
      [name]: prev[name] > 1 ? prev[name] - 1 : 1,
    }));
  };

  const toggleWishlist = async (plant) => {
    if (isAuthenticated) {
      const existing = wishlist.find((item) => item.name === plant.name);
      if (existing) {
        // Remove from wishlist
        try {
          const response = await apiFetch("/api/user/wishlist", {
            method: "DELETE",
            body: JSON.stringify({ itemName: plant.name })
          });
          const data = await response.json();
          if (data.success) {
            setWishlist(prev => prev.filter(item => item.name !== plant.name));
            window.dispatchEvent(new Event("wishlistUpdated"));
          } else {
            alert("Failed to remove from wishlist: " + (data.message || "Unknown error"));
          }
        } catch (error) {
          console.error("Error removing from wishlist:", error);
          alert("Error removing from wishlist. Please try again.");
        }
      } else {
        // Add to wishlist
        try {
          const response = await apiFetch("/api/user/wishlist", {
            method: "POST",
            body: JSON.stringify({ item: plant })
          });
          const data = await response.json();
          if (data.success) {
            setWishlist(prev => [...prev, plant]);
            window.dispatchEvent(new Event("wishlistUpdated"));
          } else {
            alert("Failed to add to wishlist: " + (data.message || "Unknown error"));
          }
        } catch (error) {
          console.error("Error adding to wishlist:", error);
          alert("Error adding to wishlist. Please try again.");
        }
      }
    } else {
      const existing = wishlist.find((item) => item.name === plant.name);
      const updated = existing
        ? wishlist.filter((item) => item.name !== plant.name)
        : [...wishlist, plant];

      setWishlist(updated);
      writeWishlistItems(updated);
      window.dispatchEvent(new Event("wishlistUpdated"));
    }
  };

  const addToCart = async (plant) => {
    if (!plant.isAvailable) {
      alert("This plant is currently unavailable");
      return;
    }

    const cartItem = {
      cartItemId: `plant-${plant.id || plant.name}`,
      id: plant.id,
      plantId: plant.id,
      title: plant.name,
      price: Number(plant.price || 0),
      img: plant.img,
      quantity: quantity[plant.name] || 1,
      itemType: "Plant",
    };

    if (isAuthenticated) {
      try {
        const response = await apiFetch("/api/user/cart", {
          method: "POST",
          body: JSON.stringify({ item: cartItem })
        });
        const data = await response.json();
        if (data.success) {
          window.dispatchEvent(new Event("cartUpdated"));
          alert("Added to Cart!");
        }
      } catch (error) {
        console.error("Error adding to cart:", error);
        alert("Failed to add to cart");
      }
    } else {
      const cart = readCartItems();
      const existing = cart.find((item) => item.cartItemId === cartItem.cartItemId);

      if (existing) {
        existing.quantity += cartItem.quantity;
      } else {
        cart.push(cartItem);
      }

      writeCartItems(cart);
      window.dispatchEvent(new Event("cartUpdated"));
      alert("Added to Cart!");
    }
  };

  return (
    <>
      {!isUserPage && <Topbar />}
      {!isUserPage && <Navbar />}

      <div className="plantation-container">
        <h2 className="plantation-title">Buy Plants Online</h2>

        <div className="search-container">
          <input
            type="text"
            placeholder="Search plant by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-container">
          {filterButtons.map((btn) => (
            <button
              key={btn}
              className={`filter-btn ${activeCategory === btn ? "active" : ""}`}
              onClick={() => setActiveCategory(btn)}
            >
              {btn}
            </button>
          ))}
        </div>

        {loading && <p>Loading plants...</p>}
        {error && <p style={{ color: "#dc3545" }}>{error}</p>}

        {!loading && !error && filteredCategories.length === 0 && (
          <p>No plants found.</p>
        )}

        {!loading &&
          !error &&
          filteredCategories.map((category) => (
            <div key={category.title} className="category-section">
              <h3 className="category-title">{category.title}</h3>

              <div className="plant-grid">
                {category.plants.map((plant) => {
                  const isWishlisted = wishlist.some((item) => item.name === plant.name);

                  return (
                    <div className="plant-card" key={plant.id || plant.name}>
                      <img
                        src={plant.img}
                        alt={plant.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://via.placeholder.com/420x240?text=No+Image";
                        }}
                      />

                      <div className="wishlist" onClick={() => toggleWishlist(plant)}>
                        {isWishlisted ? "❤️" : "🤍"}
                      </div>

                      <h4>{plant.name}</h4>
                      <p>{plant.price}</p>
                      <p style={{ margin: "0 0 10px", fontWeight: 600 }}>
                        {plant.isAvailable ? `In Stock: ${plant.stock}` : "Unavailable"}
                      </p>

                      <div className="qty-container">
                        <button onClick={() => decreaseQty(plant.name)} disabled={!plant.isAvailable}>
                          -
                        </button>
                        <span>{quantity[plant.name] || 1}</span>
                        <button onClick={() => increaseQty(plant.name)} disabled={!plant.isAvailable}>
                          +
                        </button>
                      </div>

                      <button className="buy-btn" onClick={() => addToCart(plant)} disabled={!plant.isAvailable}>
                        {plant.isAvailable ? "Add to Cart" : "Unavailable"}
                      </button>

                      <button className="view-btn" onClick={() => setSelectedPlant(plant)}>
                        View Plant & Guidelines
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
      </div>

      {selectedPlant && (
        <div className="plant-modal-overlay">
          <div className="plant-modal">
            <div className="plant-modal-left">
              <img
                src={selectedPlant.img}
                alt={selectedPlant.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://via.placeholder.com/420x240?text=No+Image";
                }}
              />
            </div>

            <div className="plant-modal-right">
              <h2 className="modal-title">{selectedPlant.name}</h2>

              <div className="modal-section">
                <h3>🌿 Benefits</h3>
                <ul>
                  {selectedPlant.benefits.map((item, index) => (
                    <li key={`${selectedPlant.name}-benefit-${index}`}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="modal-section">
                <h3>📋 Plant Guidelines</h3>
                <p>
                  <strong>Title:</strong> {selectedPlant.title}
                </p>
                <p>
                  <strong>pH Level:</strong> {selectedPlant.ph}
                </p>
                <p>
                  <strong>Sunlight:</strong> {selectedPlant.sunlight}
                </p>
                <p>
                  <strong>Watering:</strong> {selectedPlant.watering}
                </p>
                <p>
                  <strong>Soil Type:</strong> {selectedPlant.soil}
                </p>
              </div>

              <div className="modal-section">
                <h3>🌱 Maintenance & Care</h3>
                <p>{selectedPlant.maintenance}</p>
              </div>

              {selectedPlant.astrology && (
                <div className="modal-section">
                  <h3>🔮 Astrology</h3>
                  <p>{selectedPlant.astrology}</p>
                </div>
              )}

              {selectedPlant.placement && (
                <div className="modal-section">
                  <h3>📍 Ideal Placement</h3>
                  <p>{selectedPlant.placement}</p>
                </div>
              )}

              <button className="modal-close-btn" onClick={() => setSelectedPlant(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {!isUserPage && <Footer />}
    </>
  );
};

export default Plantation;
