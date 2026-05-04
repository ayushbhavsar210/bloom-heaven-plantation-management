import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { API_BASE } from "../utils/apiBase";
import { apiFetch } from "../utils/apiFetch";
import {
  readCartItems,
  writeCartItems,
} from "../utils/storageHelpers";
import {
  verifyRazorpayPayment,
} from "../utils/razorpayService";

function Cart() {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  const [customer, setCustomer] = useState({
    name: "",
    address: "",
    paymentMethod: "Razorpay",
    upiId: "",
  });

  const navigate = useNavigate();
  const location = useLocation();
  const isUserPage = location.pathname.startsWith("/user");

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser") || "null");
    const savedName = localStorage.getItem("gardenCustomerName");
    const savedAddress = localStorage.getItem("gardenCustomerAddress");

    setCustomer((prevCustomer) => ({
      ...prevCustomer,
      name:
        savedName ||
        currentUser?.name ||
        currentUser?.username ||
        prevCustomer.name,
      address: savedAddress || prevCustomer.address,
      paymentMethod: "Razorpay",
      upiId: "",
    }));

    const loadCart = async () => {
      if (isAuthenticated) {
        try {
          const response = await apiFetch("/api/user/cart");
          const data = await response.json();
          if (data.success) {
            setCart(data.data);
          }
        } catch (error) {
          console.error("Error loading cart:", error);
        }
      } else {
        setCart(readCartItems());
      }
    };

    loadCart();
    window.addEventListener("cartUpdated", loadCart);

    return () => {
      window.removeEventListener("cartUpdated", loadCart);
    };
  }, [isAuthenticated]);

  const updateQuantity = async (cartItemId, amount) => {
    const item = cart.find(i => i.cartItemId === cartItemId);
    if (!item) return;

    const newQuantity = item.quantity + amount;
    if (newQuantity <= 0) {
      // Remove item
      if (isAuthenticated) {
        try {
          await apiFetch("/api/user/cart", {
            method: "DELETE",
            body: JSON.stringify({ cartItemId })
          });
          setCart(prev => prev.filter(i => i.cartItemId !== cartItemId));
        } catch (error) {
          console.error("Error removing from cart:", error);
        }
      } else {
        const updated = cart.filter(item => item.cartItemId !== cartItemId);
        setCart(updated);
        writeCartItems(updated);
        window.dispatchEvent(new Event("cartUpdated"));
      }
    } else {
      // Update quantity
      if (isAuthenticated) {
        try {
          await apiFetch("/api/user/cart", {
            method: "PUT",
            body: JSON.stringify({ cartItemId, quantity: newQuantity })
          });
          setCart(prev => prev.map(i => i.cartItemId === cartItemId ? { ...i, quantity: newQuantity } : i));
        } catch (error) {
          console.error("Error updating cart:", error);
        }
      } else {
        const updated = cart.map(item => {
          if (item.cartItemId === cartItemId) {
            if (item.itemType === "package" && amount > 0) return item; // Don't increase quantity for packages
            return { ...item, quantity: item.quantity + amount };
          }
          return item;
        }).filter(item => item.quantity > 0);

        setCart(updated);
        writeCartItems(updated);
        window.dispatchEvent(new Event("cartUpdated"));
      }
    }
  };

  const getTotal = () =>
    cart.reduce((total, item) => total + parseFloat(item.price || 0) * (item.quantity || 1), 0);

  const isPackageItem = (item = {}) =>
    String(item.itemType || "").trim().toLowerCase() === "package";

  const isServiceItem = (item = {}) => !isPackageItem(item);

  const clearUserCart = async (items = []) => {
    if (!isAuthenticated) return;

    const cleanupItems = Array.isArray(items) ? items : [];
    if (!cleanupItems.length) return;

    await Promise.all(
      cleanupItems
        .map((item) => item?.cartItemId || item?.id)
        .filter(Boolean)
        .map((cartItemId) =>
          apiFetch("/api/user/cart", {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ cartItemId }),
          }).catch(() => null)
        )
    );
  };

  const handleChange = e => {
    const { name, value } = e.target;
    const nextCustomer = { ...customer, [name]: value };

    if (name === "name") {
      localStorage.setItem("gardenCustomerName", value);
    } else if (name === "address") {
      localStorage.setItem("gardenCustomerAddress", value);
    }

    setCustomer(nextCustomer);
  };

  // ================= CREATE ORDER =================
  const createOrder = async (paymentDetails, items = cart) => {
    try {
      const response = await apiFetch(`/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: paymentDetails.username,
          customerName: customer.name,
          email: paymentDetails.email || "",
          address: customer.address,
          paymentMethod: customer.paymentMethod || "Razorpay",
          upiId: customer.upiId || "",
          items: items.map((item) => ({
            title: item.title,
            plantId: String(item.plantId || item.id || ""),
            price: Number(item.price || 0),
            quantity: Number(item.quantity || 1),
            itemType: item.itemType || "Plant",
            durationDays: Number(item.durationDays || 0),
            duration: String(item.duration || ""),
            startDate: isServiceItem(item)
              ? String(item.startDate || new Date().toISOString().split("T")[0]).trim()
              : "",
          })),
          itemsCount: items.reduce(
            (count, item) => count + Number(item.quantity || 0),
            0
          ),
          amount: items.reduce((total, item) => total + item.price * item.quantity, 0),
          status: "Pending",
          paymentStatus: paymentDetails.razorpayPaymentId ? "Paid" : "Unpaid",
          date: new Date().toLocaleDateString("en-IN"),
          notes: `Address: ${customer.address} | Payment: ${customer.paymentMethod} | ${
            customer.paymentMethod === "Razorpay"
              ? `TransactionID: ${paymentDetails.razorpayPaymentId}`
              : ""
          }`,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to place order");
      }

      return result;
    } catch (error) {
      throw error;
    }
  };

  // ================= HANDLE RAZORPAY CHECKOUT =================
  const handleRazorpayCheckout = async () => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser"));
    if (!currentUser?.username) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    if (!customer.name || !customer.address) {
      alert("Please fill customer details");
      return;
    }

    if (cart.length === 0) {
      alert("Cart is empty!");
      return;
    }

    if (customer.paymentMethod === "cash") {
      setLoading(true);
      try {
        const cartSnapshot = [...cart];
        await createOrder({
          username: currentUser.username,
          email: currentUser.email,
          razorpayPaymentId: null,
        });

        await clearUserCart(cartSnapshot);

        writeCartItems([]);
        setCart([]);
        window.dispatchEvent(new Event("cartUpdated"));

        const existing = JSON.parse(localStorage.getItem("payments")) || [];
        const newPayment = {
          id: `CASH-${Date.now()}`,
          date: new Date().toLocaleString(),
          amount: getTotal(),
          status: "pending",
          paymentType: "Cash",
          razorpayOrderId: null,
          razorpayPaymentId: null,
          username: currentUser.username,
        };
        localStorage.setItem("payments", JSON.stringify([newPayment, ...existing]));

        alert("Order placed with Cash on Delivery. Please pay on delivery.");
        navigate(currentUser?.role === "user" ? "/user/bookings" : "/admin");
      } catch (error) {
        alert(error.message || "Checkout failed");
      } finally {
        setLoading(false);
      }
      return;
    }

    // Check active package subscriptions in cart before payment
    const packageItems = cart.filter((item) => isPackageItem(item));
    if (packageItems.length > 0) {
      for (const pkg of packageItems) {
        const checkResponse = await apiFetch(
          `/api/subscriptions/check-active?username=${encodeURIComponent(currentUser.username)}&packageName=${encodeURIComponent(pkg.title || pkg.name || "")}&packageId=${encodeURIComponent(pkg.id || "")}`
        );
        const checkData = await checkResponse.json();

        if (!checkResponse.ok || checkData.hasActive) {
          setLoading(false);
          alert(checkData.message || `You already have an active subscription for package ${pkg.title || pkg.name}.`);
          return;
        }
      }
    }

    setLoading(true);

    try {
      // Initialize Razorpay checkout
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;

      script.onload = async () => {
        try {
          const cartSnapshot = [...cart];
          // Create Razorpay order on backend
          const orderResponse = await apiFetch(`/api/payments/razorpay/create-order`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              amount: getTotal(),
              username: currentUser.username,
              description: `Cart with ${cart.length} item(s)`,
            }),
          });

          // Check if response is ok
          if (!orderResponse.ok) {
            const errorText = await orderResponse.text();
            console.error("API Error:", errorText);
            throw new Error(`API Error ${orderResponse.status}: ${orderResponse.statusText}`);
          }

          const orderData = await orderResponse.json();
          if (!orderData.success) {
            throw new Error(
              orderData.message || "Failed to create payment order"
            );
          }

          // Configure Razorpay payment options
          const options = {
            key: orderData.keyId,
            amount: getTotal() * 100, // Amount in paise
            currency: "INR",
            order_id: orderData.orderId,
            name: "Bloom Heaven",
            description: `Cart Checkout - ₹${getTotal()} for ${cart.length} item(s)`,
            prefill: {
              name: customer.name,
              email: currentUser.email || "",
            },
            theme: {
              color: "#28a745",
            },
            handler: async function (response) {
              try {
                // Verify payment
                const verifyResult = await verifyRazorpayPayment(
                  response.razorpay_order_id || response.order_id,
                  response.razorpay_payment_id,
                  response.razorpay_signature,
                  currentUser.username,
                  getTotal(),
                  customer.paymentMethod || "Razorpay",
                  {
                    itemNames: cartSnapshot.map((item) => item.title).filter(Boolean),
                    itemDetails: cartSnapshot.map((item) => ({
                      title: item.title,
                      quantity: Number(item.quantity || 1),
                      itemType: item.itemType || "plant",
                      price: Number(item.price || 0),
                    })),
                  }
                );

                if (!verifyResult.success) {
                  throw new Error("Payment verification failed");
                }

                // Handle packages (subscriptions)
                const packages = cartSnapshot.filter((item) => isPackageItem(item));
                for (const pkg of packages) {
                  const packageResponse = await apiFetch(`/api/subscriptions/package-buy`, {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      username: currentUser.username,
                      customerName: customer.name,
                      packageId: pkg.id,
                      packageName: pkg.title,
                      price: pkg.price,
                      duration: pkg.duration,
                      durationDays: pkg.durationDays,
                      paymentMethod: customer.paymentMethod || "Razorpay",
                      razorpayPaymentId: response.razorpay_payment_id,
                    }),
                  });
                  const packageResult = await packageResponse.json();
                  if (!packageResponse.ok || !packageResult?.success) {
                    throw new Error(packageResult?.message || "Failed to activate package");
                  }
                }

                // Handle orders for non-packages
                const nonPackages = cartSnapshot.filter((item) => !isPackageItem(item));
                if (nonPackages.length > 0) {
                  await createOrder({
                    username: currentUser.username,
                    email: currentUser.email,
                    razorpayPaymentId: response.razorpay_payment_id,
                  }, nonPackages);
                }

                await clearUserCart(cartSnapshot);

                // Store payment info
                try {
                  // Removed local storage storage for payments
                } catch (e) {
                  console.warn("Could not save local payment history", e);
                }

                writeCartItems([]);
                setCart([]);
                window.dispatchEvent(new Event("cartUpdated"));

                alert(`Payment successful! Total Amount: ₹${getTotal()}\nItems: ${cartSnapshot.map(item => `${item.title} (x${item.quantity})`).join(', ')}\nOrder placed and packages activated successfully.`);
                navigate(
                  currentUser?.role === "user"
                    ? "/user/bookings"
                    : "/admin"
                );
              } catch (error) {
                alert("Error: " + (error.message || "Payment verification failed"));
              } finally {
                setLoading(false);
              }
            },
          };

          const razorpay = new window.Razorpay(options);
          razorpay.open();

          razorpay.on("payment.failed", function (response) {
            setLoading(false);
            alert(
              "Payment failed: " +
                (response.error.description ||
                  "An error occurred during payment")
            );
          });
        } catch (error) {
          setLoading(false);
          alert(error.message || "Checkout failed");
        }
      };

      script.onerror = () => {
        setLoading(false);
        alert("Failed to load Razorpay script");
      };

      document.body.appendChild(script);
    } catch (error) {
      setLoading(false);
      alert(error.message || "Checkout failed");
    }
  };

  return (
    <>
      {!isUserPage && <Topbar />}
      {!isUserPage && <Navbar />}

      <div className="container py-5">
        <h2 className="mb-4">Checkout</h2>

        {cart.length === 0 ? (
          <h5>Cart is Empty</h5>
        ) : (
          <>
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Start Date</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cart.map(item => (
                  <tr key={item.cartItemId || item.id}>
                    <td>{item.title}</td>
                    <td>
                      {isServiceItem(item)
                        ? item.startDate || new Date().toISOString().split("T")[0]
                        : "-"}
                    </td>
                    <td>₹ {item.price}</td>
                    <td>{item.quantity}</td>
                    <td>₹ {item.price * item.quantity}</td>
                    <td>
                      {isServiceItem(item) && (
                        <button
                          className="btn btn-success btn-sm me-2"
                          onClick={() => updateQuantity(item.cartItemId || item.id, 1)}
                        >
                          +
                        </button>
                      )}
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => updateQuantity(item.cartItemId || item.id, -1)}
                      >
                        -
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h5>Total: ₹ {getTotal()}</h5>

            <hr />

            <h4>Customer Details</h4>

            <input
              type="text"
              name="name"
              placeholder="Customer Name"
              className="form-control mb-2"
              value={customer.name}
              onChange={handleChange}
            />

            <textarea
              name="address"
              placeholder="Address"
              className="form-control mb-2"
              value={customer.address}
              onChange={handleChange}
            />

            <button
              className="btn btn-success"
              onClick={handleRazorpayCheckout}
              disabled={loading}
            >
              {loading ? "Processing..." : "Pay Now"}
            </button>
          </>
        )}
      </div>

      {!isUserPage && <Footer />}
    </>
  );
}

export default Cart;
