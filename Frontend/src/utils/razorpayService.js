import { API_BASE } from "./apiBase";
import { apiFetch } from "./apiFetch";

/**
 * Initialize Razorpay payment for Buy Now flow
 */
export const initiateRazorpayBuyNow = async (
  amount,
  username,
  description,
  orderId
) => {
  try {
    // Step 1: Create order on backend
    const orderResponse = await apiFetch(`/api/payments/razorpay/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount,
        username,
        description: description || "Package Purchase",
        orderId,
      }),
    });

    const orderData = await orderResponse.json();
    if (!orderData.success) {
      throw new Error(orderData.message || "Failed to create payment order");
    }

    // Step 2: Open Razorpay payment modal
    const options = {
      key: orderData.keyId,
      amount: amount * 100, // Amount in paise
      currency: "INR",
      order_id: orderData.orderId,
      name: "Bloom Heaven",
      description: description || "Garden Product Purchase",
      image: "https://yourlogo.com/logo.png",
      handler: function (response) {
        return {
          razorpayOrderId: response.order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
          status: "success",
        };
      },
      prefill: {
        name: username,
        email: "",
        contact: "",
      },
      theme: {
        color: "#28a745",
      },
    };

    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;

      script.onload = () => {
        const razorpay = new window.Razorpay(options);
        razorpay.open();

        // Create a custom handler for payment completion
        window.razorpayHandler = async (paymentData) => {
          resolve(paymentData);
        };

        razorpay.on("payment.failed", function (response) {
          reject(new Error(`Payment failed: ${response.error.description}`));
        });
      };

      script.onerror = () => {
        reject(new Error("Failed to load Razorpay script"));
      };

      document.body.appendChild(script);
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Initialize Razorpay payment for Cart Checkout
 */
export const initiateRazorpayCheckout = async (
  amount,
  username,
  cartItems,
  description
) => {
  try {
    // Create order on backend
    const orderResponse = await apiFetch(`/api/payments/razorpay/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount,
        username,
        description: description || "Cart Checkout",
      }),
    });

    const orderData = await orderResponse.json();
    if (!orderData.success) {
      throw new Error(orderData.message || "Failed to create payment order");
    }

    // Open Razorpay payment modal
    const options = {
      key: orderData.keyId,
      amount: amount * 100, // Amount in paise
      currency: "INR",
      order_id: orderData.orderId,
      name: "Bloom Heaven",
      description: `Cart with ${cartItems.length} item(s)`,
      image: "https://yourlogo.com/logo.png",
      prefill: {
        name: username,
        email: "",
        contact: "",
      },
      theme: {
        color: "#28a745",
      },
    };

    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;

      script.onload = () => {
        const razorpay = new window.Razorpay(options);
        razorpay.open();

        razorpay.on("payment.failed", function (response) {
          reject(new Error(`Payment failed: ${response.error.description}`));
        });
      };

      script.onerror = () => {
        reject(new Error("Failed to load Razorpay script"));
      };

      document.body.appendChild(script);
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Verify payment signature
 */
export const verifyRazorpayPayment = async (
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  username,
  amount,
  paymentType = "buy_now",
  metadata = {}
) => {
  try {
    const verifyResponse = await apiFetch(`/api/payments/razorpay/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
        username,
        amount,
        paymentType,
        payment_type: paymentType,
        itemNames: Array.isArray(metadata.itemNames) ? metadata.itemNames : [],
        itemDetails: Array.isArray(metadata.itemDetails) ? metadata.itemDetails : [],
      }),
    });

    const verifyData = await verifyResponse.json();
    if (!verifyData.success) {
      throw new Error(verifyData.message || "Payment verification failed");
    }

    return verifyData;
  } catch (error) {
    throw error;
  }
};

/**
 * Get payment status
 */
export const getPaymentStatus = async (razorpayOrderId) => {
  try {
    const response = await apiFetch(`/api/payments/razorpay/status/${razorpayOrderId}`);
    const data = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Handle Razorpay payment completion
 */
export const handleRazorpayPaymentSuccess = (response) => {
  // This function is called after payment is completed
  if (response && response.razorpay_payment_id) {
    return {
      razorpayPaymentId: response.razorpay_payment_id,
      razorpayOrderId: response.order_id,
      razorpaySignature: response.razorpay_signature,
    };
  }
  return null;
};

const razorpayService = {
  initiateRazorpayBuyNow,
  initiateRazorpayCheckout,
  verifyRazorpayPayment,
  getPaymentStatus,
  handleRazorpayPaymentSuccess,
};

export default razorpayService;
