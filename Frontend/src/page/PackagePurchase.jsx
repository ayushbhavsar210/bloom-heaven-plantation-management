import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { API_BASE } from "../utils/apiBase";
import { verifyRazorpayPayment } from "../utils/razorpayService";

function PackagePurchase() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const isUserPage = location.pathname.startsWith("/user");
  const currentUser = useMemo(
    () => JSON.parse(localStorage.getItem("gardenUser") || "null"),
    []
  );

  const pkg = location.state?.packageData || null;

  // ================= BUY WITH RAZORPAY =================
  const handleRazorpayBuy = async () => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser") || "null");
    
    if (!currentUser) {
      alert("Please login to purchase packages");
      navigate("/login");
      return;
    }

    if (!currentUser.username) {
      alert("User session invalid. Please login again.");
      localStorage.removeItem("gardenUser");
      navigate("/login");
      return;
    }

    if (!pkg) {
      alert("Package not found. Please select a package again.");
      navigate(isUserPage ? "/user/packages" : "/packages");
      return;
    }

    // Check active subscription before starting payment
    const checkResponse = await fetch(
      `${API_BASE}/subscriptions/check-active?username=${encodeURIComponent(currentUser.username)}&packageName=${encodeURIComponent(pkg.name)}&packageId=${encodeURIComponent(pkg.id)}`
    );
    const checkData = await checkResponse.json();

    if (!checkResponse.ok || checkData.hasActive) {
      setLoading(false);
      alert(checkData.message || "You already have an active subscription for this package. You can buy again only after it expires.");
      return;
    }

    const packagePrice = Number(pkg.price || 0);
    if (packagePrice <= 0) {
      alert("Invalid package price. Please contact support.");
      return;
    }

    console.log("🛍️ Starting Razorpay payment for:", {
      username: currentUser.username,
      package: pkg.name,
      price: packagePrice
    });

    setLoading(true);

    try {
      // Load Razorpay script
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;

      script.onload = async () => {
        try {
          // Create Razorpay order
          const orderResponse = await fetch(
            `${API_BASE}/payments/razorpay/create-order`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                amount: packagePrice, // Already a number
                username: currentUser.username.trim(),
                description: `Package: ${pkg.name} - ${pkg.duration}`,
                orderId: `PKG${pkg.id}-${Date.now()}`,
              }),
            }
          );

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

          // Configure Razorpay payment
          const options = {
            key: orderData.keyId,
            amount: Number(pkg.price || 0) * 100, // Amount in paise
            currency: "INR",
            order_id: orderData.orderId,
            name: "Bloom Heaven",
            description: `${pkg.name} - ${pkg.duration}`,
            prefill: {
              name: currentUser.name || currentUser.username,
              email: currentUser.email || "",
            },
            theme: {
              color: "#28a745",
            },
            handler: async function (response) {
              try {
                // Verify payment
                const paymentType = "Razorpay";
                const verifyResult = await verifyRazorpayPayment(
                  response.razorpay_order_id || response.order_id,
                  response.razorpay_payment_id,
                  response.razorpay_signature,
                  currentUser.username,
                  Number(pkg.price || 0),
                  paymentType
                );

                if (!verifyResult.success) {
                  throw new Error("Payment verification failed");
                }

                // Now purchase the package
                const packageResponse = await fetch(
                  `${API_BASE}/subscriptions/package-buy`,
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      username: currentUser.username,
                      customerName: currentUser.name || currentUser.username,
                      packageId: pkg.id,
                      packageName: pkg.name,
                      price: Number(pkg.price || 0),
                      duration: pkg.duration || "month",
                      durationDays: Number(pkg.durationDays || 30),
                      paymentMethod: "Razorpay",
                      razorpayPaymentId: response.razorpay_payment_id,
                    }),
                  }
                );

                const packageResult = await packageResponse.json();
                if (!packageResponse.ok || !packageResult?.success) {
                  throw new Error(
                    packageResult?.message || "Failed to activate package"
                  );
                }

                // Store payment info in local storage for payment history UI
                try {
                  // Removed local storage storage for payments
                } catch (e) {
                  console.warn("Could not save local payment history", e);
                }

                // Clear all local storage data after payment
                localStorage.clear();

                alert("Package purchased and activated successfully!");
                navigate(isUserPage ? "/user" : "/");
              } catch (error) {
                alert("Error: " + (error.message || "Failed to process payment"));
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
          alert(error.message || "Failed to initiate payment");
        }
      };

      script.onerror = () => {
        setLoading(false);
        alert("Failed to load Razorpay script");
      };

      document.body.appendChild(script);
    } catch (error) {
      setLoading(false);
      alert(error.message || "Unable to process payment");
    }
  };

  // ================= LEGACY BUY WITHOUT PAYMENT =================
  const handleBuy = async () => {
    if (!currentUser?.username) {
      navigate("/login");
      return;
    }

    if (!pkg) {
      alert("Package not found. Please select a package again.");
      navigate(isUserPage ? "/user/packages" : "/packages");
      return;
    }

    setLoading(true);

    // Legacy direct buy: check active subscription before direct activation
    const checkResponse = await fetch(
      `${API_BASE}/subscriptions/check-active?username=${encodeURIComponent(currentUser.username)}&packageName=${encodeURIComponent(pkg.name)}&packageId=${encodeURIComponent(pkg.id)}`
    );
    const checkData = await checkResponse.json();

    if (!checkResponse.ok || checkData.hasActive) {
      setLoading(false);
      alert(checkData.message || "You already have an active subscription for this package. You can buy again only after it expires.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/subscriptions/package-buy`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: currentUser.username,
          customerName: currentUser.name || currentUser.username,
          packageId: pkg.id,
          packageName: pkg.name,
          price: Number(pkg.price || 0),
          duration: pkg.duration || "month",
          durationDays: Number(pkg.durationDays || 30),
        }),
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to buy package");
      }

      alert("Package purchased successfully and activated.");
      navigate(isUserPage ? "/user" : "/");
    } catch (err) {
      alert(err.message || "Unable to buy package");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!isUserPage && <Topbar />}
      {!isUserPage && <Navbar />}

      <div className="container py-5">
        <h2 className="mb-4">Package Purchase</h2>

        {!pkg ? (
          <div className="alert alert-warning">
            Package details not available. Please choose package again.
          </div>
        ) : (
          <div className="card p-4 shadow-sm">
            <h4 className="mb-2">{pkg.name}</h4>
            <p className="mb-1">
              <strong>Price:</strong> ₹{" "}
              {Number(pkg.price || 0).toLocaleString("en-IN")}
            </p>
            <p className="mb-1">
              <strong>Duration:</strong> {pkg.duration} ({pkg.durationDays} days)
            </p>
            <p className="mb-3 text-muted">{pkg.description}</p>

            {Array.isArray(pkg.features) && pkg.features.length > 0 && (
              <ul>
                {pkg.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
            )}

            <div className="d-flex gap-2 mt-3">
              <button
                className="btn btn-success"
                onClick={handleRazorpayBuy}
                disabled={loading}
              >
                {loading ? "Processing Payment..." : "Buy with Razorpay"}
              </button>
              <button
                className="btn btn-outline-primary"
                onClick={handleBuy}
                disabled={loading}
              >
                {loading ? "Processing..." : "Buy (Direct)"}
              </button>
              <button
                className="btn btn-outline-secondary"
                onClick={() =>
                  navigate(isUserPage ? "/user/packages" : "/packages")
                }
                disabled={loading}
              >
                Back
              </button>
            </div>
          </div>
        )}
      </div>

      {!isUserPage && <Footer />}
    </>
  );
}

export default PackagePurchase;
