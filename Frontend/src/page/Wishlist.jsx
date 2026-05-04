import React, { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { apiFetch } from "../utils/apiFetch";
import { readCartItems, writeCartItems, readWishlistItems, writeWishlistItems } from "../utils/storageHelpers";
import "./Wishlist.css";

const Wishlist = () => {
  const { isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);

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
    window.addEventListener("wishlistUpdated", loadWishlist);

    return () => {
      window.removeEventListener("wishlistUpdated", loadWishlist);
    };
  }, [isAuthenticated]);

  const removeFromWishlist = async (name) => {
    if (isAuthenticated) {
      try {
        const response = await apiFetch("/api/user/wishlist", {
          method: "DELETE",
          body: JSON.stringify({ itemName: name })
        });
        const data = await response.json();
        if (data.success) {
          setWishlist(prev => prev.filter(item => item.name !== name));
        }
      } catch (error) {
        console.error("Error removing from wishlist:", error);
        alert("Error removing from wishlist. Please try again.");
      }
    } else {
      const updated = wishlist.filter((item) => item.name !== name);
      setWishlist(updated);
      writeWishlistItems(updated);
      window.dispatchEvent(new Event("wishlistUpdated"));
    }
  };

  const moveToCart = async (item) => {
    const cartItem = {
      cartItemId: `plant-${item.id || item.name}`,
      id: item.id || item.name,
      title: item.name,
      price: Number(item.price || 0),
      img: item.img || "",
      quantity: 1,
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
          removeFromWishlist(item.name);
        }
      } catch (error) {
        console.error("Error moving to cart:", error);
        alert("Error moving to cart. Please try again.");
      }
    } else {
      const cart = readCartItems();

      const existing = cart.find((p) => p.cartItemId === cartItem.cartItemId);

      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push(cartItem);
      }

      writeCartItems(cart);
      window.dispatchEvent(new Event("cartUpdated"));
      removeFromWishlist(item.name);
    }
  };

  return (
    <div className="wishlist-container">
      <h2>My Wishlist ❤️</h2>

      {wishlist.length === 0 ? (
        <p className="empty-msg">Your wishlist is empty 🌱</p>
      ) : (
        <div className="wishlist-grid">
          {wishlist.map((item, index) => (
            <div className="wishlist-card" key={index}>
              <img src={item.img} alt={item.name} />
              <h4>{item.name}</h4>
              <p>₹{item.price}</p>

              <div className="wishlist-buttons">
                <button
                  className="move-btn"
                  onClick={() => moveToCart(item)}
                >
                  Move to Cart
                </button>

                <button
                  className="remove-btn"
                  onClick={() => removeFromWishlist(item.name)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;