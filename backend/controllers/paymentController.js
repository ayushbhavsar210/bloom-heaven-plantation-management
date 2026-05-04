const { getDB } = require('../config/db');

const { ObjectId } = require('mongodb');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { sendPaymentSuccessEmail } = require('../utils/emailService');

// Initialize Razorpay with better error handling
let razorpay;
try {
    const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_SU9OILjNd5mGst';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || 'JwAYo6QQvvn0NRDV4vehC52U';
    
    console.log("🔐 Initializing Razorpay with Key ID:", keyId.substring(0, 10) + "...");
    
    razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret
    });
    
    console.log("✅ Razorpay initialized successfully");
} catch (error) {
    console.error("❌ Failed to initialize Razorpay:", error.message);
    razorpay = null;
}

// ===================== CREATE RAZORPAY ORDER =====================
// For "Buy Now" - Direct package/product purchase
exports.createRazorpayOrder = async (req, res, next) => {
    try {
        // Check if Razorpay is initialized
        if (!razorpay) {
            console.error("❌ Razorpay SDK not initialized");
            return res.status(500).json({
                success: false,
                message: "Payment system not configured. Please contact support."
            });
        }

        console.log("📦 Create Razorpay Order Request:", req.body);
        console.log("📦 Raw body keys:", Object.keys(req.body));
        console.log("📦 Amount type:", typeof req.body.amount, "value:", req.body.amount);
        console.log("📦 Username type:", typeof req.body.username, "value:", req.body.username);
        const { amount, description, orderId } = req.body;
        const username = req.user?.username || req.user?.name || req.body?.username;

        // Validate inputs with better error handling
        if (amount === undefined || amount === null || amount === '') {
            console.log("❌ Amount missing or invalid:", amount, "Type:", typeof amount);
            return res.status(400).json({
                success: false,
                message: `Amount is required. Received: ${amount} (type: ${typeof amount})`
            });
        }

        if (!username || username === '') {
            console.log("❌ Username missing or empty:", username, "Type:", typeof username);
            return res.status(400).json({
                success: false,
                message: `Username is required. Received: ${username} (type: ${typeof username})`
            });
        }

        // Validate amount is a number (try to convert strings)
        let numAmount;
        if (typeof amount === 'string') {
            numAmount = parseFloat(amount);
            console.log("✓ Parsed string amount:", amount, "->", numAmount);
        } else {
            numAmount = Number(amount);
        }
        
        console.log("✓ Final parsed amount:", numAmount, "from:", amount);
        
        if (isNaN(numAmount)) {
            console.log("❌ Amount is NaN after parsing");
            return res.status(400).json({
                success: false,
                message: `Amount must be a valid number. Received: ${amount} (type: ${typeof amount})`
            });
        }
        
        if (numAmount <= 0) {
            console.log("❌ Amount is <= 0:", numAmount);
            return res.status(400).json({
                success: false,
                message: `Amount must be a positive number. Received: ${numAmount}`
            });
        }

        try {
            // Amount in paise (multiply by 100)
            const options = {
                amount: Math.round(numAmount * 100),
                currency: 'INR',
                receipt: orderId || `receipt_${Date.now()}`,
                notes: {
                    username,
                    description: description || 'Garden Product Purchase'
                }
            };

            console.log("🔧 Razorpay Options:", options);
            console.log("🔐 Using Razorpay Key ID:", process.env.RAZORPAY_KEY_ID ? "✓ Set" : "❌ Not Set");

            const order = await razorpay.orders.create(options);
            
            console.log("✅ Razorpay Order Created:", order.id);

            // Store order in database
            const db = getDB();
            const result = await db.collection("razorpay_orders").insertOne({
                razorpayOrderId: order.id,
                amount: numAmount,
                currency: 'INR',
                username,
                userId: req.user?._id ? String(req.user._id) : null,
                orderId: orderId || null,
                description,
                status: 'created',
                createdAt: new Date(),
                receipt: order.receipt
            });

            console.log("📊 Order stored in DB:", result.insertedId);

            res.json({
                success: true,
                orderId: order.id,
                amount: numAmount,
                currency: 'INR',
                keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_SU9OILjNd5mGst'
            });
        } catch (razorpayError) {
            console.error("❌ Razorpay SDK Error:", {
                message: razorpayError.message,
                statusCode: razorpayError.statusCode,
                errorCode: razorpayError.error?.code,
                errorDescription: razorpayError.error?.description,
                fullError: razorpayError
            });
            return res.status(400).json({
                success: false,
                message: razorpayError.message || "Failed to create Razorpay order",
                error: razorpayError.error?.description || razorpayError.statusCode
            });
        }
    } catch (error) {
        console.error("Create Order Error:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};

// ===================== VERIFY PAYMENT SIGNATURE =====================
exports.verifyPayment = async (req, res, next) => {
    try {
        console.log("⚡ Verify payment request body:", req.body);

        const razorpayOrderId =
            req.body.razorpayOrderId ||
            req.body.order_id ||
            req.body.razorpay_order_id ||
            req.body.razorpayOrderID ||
            req.body.orderId;

        const razorpayPaymentId =
            req.body.razorpayPaymentId ||
            req.body.razorpay_payment_id ||
            req.body.payment_id;

        const razorpaySignature =
            req.body.razorpaySignature ||
            req.body.razorpay_signature ||
            req.body.signature;

        const tokenUsername = req.user?.username || req.user?.name || "";
        const username = tokenUsername || req.body.username || req.body.user || req.body.customerName;
        const amount = req.body.amount || req.body.totalAmount;
        const paymentType = req.body.paymentType || req.body.payment_type || "unknown";
        const itemNames = Array.isArray(req.body.itemNames) ? req.body.itemNames : [];
        const itemDetails = Array.isArray(req.body.itemDetails) ? req.body.itemDetails : [];

        console.log("⚡ Parsed payment fields:", {
            razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature,
            username,
            amount,
            paymentType,
        });

        if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
            return res.status(400).json({
                success: false,
                message: "Missing payment details",
                data: {
                    razorpayOrderId,
                    razorpayPaymentId,
                    razorpaySignature,
                    username,
                    amount,
                    paymentType,
                },
            });
        }

        // Fill missing fields from stored order if possible
        const db = getDB();
        const storedOrder = await db.collection("razorpay_orders").findOne({ razorpayOrderId });

        const finalUsername = tokenUsername || username || storedOrder?.username || "";
        const finalAmount = amount || storedOrder?.amount || 0;
        const linkedOrderId = String(req.body.orderId || storedOrder?.orderId || "").trim();

        let resolvedItemDetails = Array.isArray(itemDetails) ? itemDetails : [];
        let resolvedItemNames = Array.isArray(itemNames) ? itemNames.filter(Boolean) : [];

        if ((!resolvedItemDetails.length || !resolvedItemNames.length) && linkedOrderId) {
            const linkedOrder = await db.collection("orders").findOne(
                { orderId: linkedOrderId },
                { projection: { items: 1 } }
            );

            if (linkedOrder && Array.isArray(linkedOrder.items) && linkedOrder.items.length) {
                resolvedItemDetails = linkedOrder.items.map((item) => ({
                    title: item.title,
                    quantity: Number(item.quantity || 1),
                    itemType: item.itemType || "plant",
                    price: Number(item.price || 0),
                }));
                resolvedItemNames = linkedOrder.items
                    .map((item) => item.title)
                    .filter(Boolean);
            }
        }

        const normalizePaymentType = (value) => {
            const raw = String(value || "").trim().toLowerCase();
            if (!raw || raw === "unknown") return "Unknown";
            if (raw === "cart_checkout") return "Cart Checkout (Razorpay)";
            if (raw === "buy_now") return "Buy Now (Razorpay)";
            if (raw === "razorpay") return "Razorpay";
            if (raw === "credit_card") return "Credit Card (Razorpay)";
            if (raw === "debit_card") return "Debit Card (Razorpay)";
            if (["net_banking", "gpay", "phonepay", "paytm", "upi"].includes(raw)) {
                return "Net Banking / UPI";
            }
            if (["cash", "cod", "cash on delivery"].includes(raw)) {
                return "Cash";
            }
            return value;
        };

        const finalPaymentType = normalizePaymentType(paymentType);

        if (!finalUsername) {
            console.warn("⚠️ Username missing in verify payload and order fallback");
        }

        // Verify signature
        const body = `${razorpayOrderId}|${razorpayPaymentId}`;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'JwAYo6QQvvn0NRDV4vehC52U')
            .update(body)
            .digest('hex');

        if (expectedSignature !== razorpaySignature) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature"
            });
        }

        // Payment verified - update database using same db reference
        
        // Update Razorpay order status
        await db.collection("razorpay_orders").updateOne(
            { razorpayOrderId },
            {
                $set: {
                    razorpayPaymentId,
                    status: 'paid',
                    paymentVerifiedAt: new Date()
                }
            }
        );

        // Create payment record
        // Get details from Razorpay payment record if available
        let razorpayMethod = "unknown";
        let razorpayMethodDetails = "";
        let finalMethod = finalPaymentType;

        try {
            const paymentDetails = await razorpay.payments.fetch(razorpayPaymentId);
            if (paymentDetails) {
                razorpayMethod = paymentDetails.method || razorpayMethod;
                if (paymentDetails.method === 'card') {
                    razorpayMethodDetails = `Card: ${paymentDetails.card?.network || 'Card'} ${paymentDetails.card?.type || ''}`.trim();
                } else if (paymentDetails.method === 'netbanking') {
                    razorpayMethodDetails = `Net Banking: ${paymentDetails.bank || ''}`.trim();
                } else if (paymentDetails.method === 'upi') {
                    razorpayMethodDetails = `UPI: ${paymentDetails.vpa || ''}`.trim();
                } else if (paymentDetails.method === 'wallet') {
                    razorpayMethodDetails = `Wallet: ${paymentDetails.wallet || ''}`.trim();
                } else {
                    razorpayMethodDetails = `${paymentDetails.method || ''}`.trim();
                }

                finalMethod = razorpayMethodDetails || finalMethod;
            }
        } catch (e) {
            console.warn('Could not fetch Razorpay payment details', e.message);
        }

        const normalizedAmount = Number(String(finalAmount || 0).replace(/[^0-9.\-]/g, "")) || 0;

        const paymentRecord = {
            username: finalUsername,
            userId: req.user?._id ? String(req.user._id) : null,
            razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature,
            orderId: linkedOrderId || null,
            amount: normalizedAmount,
            currency: 'INR',
            paymentType: finalMethod,
            paymentMethod: razorpayMethod,
            paymentMethodDetails: razorpayMethodDetails,
            itemNames: resolvedItemNames,
            itemDetails: resolvedItemDetails,
            status: 'completed',
            createdAt: new Date()
        };

        const result = await db.collection("payments").insertOne(paymentRecord);

        // Send payment success email to user
        let recipientEmail = "";
        if (finalUsername) {
            const user = await db.collection("users").findOne(
                { username: finalUsername },
                { projection: { email: 1, name: 1 } }
            );
            recipientEmail = String(user?.email || "").trim();

            if (recipientEmail) {
                await sendPaymentSuccessEmail({
                    email: recipientEmail,
                    name: user?.name || finalUsername,
                    amount: normalizedAmount,
                    paymentId: razorpayPaymentId,
                    paymentType: finalMethod,
                    orderId: linkedOrderId,
                    itemNames: resolvedItemNames,
                    itemDetails: resolvedItemDetails,
                    username: finalUsername,
                });
            }
        }

        res.json({
            success: true,
            message: "Payment verified successfully",
            paymentId: result.insertedId,
            razorpayPaymentId
        });
    } catch (error) {
        next(error);
    }
};

// ===================== GET PAYMENT STATUS =====================
exports.getPaymentStatus = async (req, res, next) => {
    try {
        const { razorpayOrderId } = req.params;

        if (!razorpayOrderId) {
            return res.status(400).json({
                success: false,
                message: "Razorpay Order ID is required"
            });
        }

        const db = getDB();
        const order = await db.collection("razorpay_orders").findOne({
            razorpayOrderId
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.json({
            success: true,
            data: order
        });
    } catch (error) {
        next(error);
    }
};

exports.syncRazorpayMethods = async (req, res, next) => {
    try {
        const db = getDB();

        const paymentsToSync = await db.collection("payments").find({
            $or: [
                { paymentMethodDetails: { $exists: false } },
                { paymentMethodDetails: "" }
            ],
            razorpayPaymentId: { $exists: true, $ne: null }
        }).toArray();

        let updatedCount = 0;

        for (const payment of paymentsToSync) {
            try {
                const details = await razorpay.payments.fetch(payment.razorpayPaymentId);
                if (!details) continue;

                let methodDetails = "";
                if (details.method === "card") {
                    methodDetails = `Card: ${details.card?.network || ""} ${details.card?.type || ""}`.trim();
                } else if (details.method === "netbanking") {
                    methodDetails = `Net Banking: ${details.bank || ""}`.trim();
                } else if (details.method === "upi") {
                    methodDetails = `UPI: ${details.vpa || ""}`.trim();
                } else if (details.method === "wallet") {
                    methodDetails = `Wallet: ${details.wallet || ""}`.trim();
                } else {
                    methodDetails = details.method || "";
                }

                const method = details.method || payment.paymentMethod || "Razorpay";

                const result = await db.collection("payments").updateOne(
                    { _id: payment._id },
                    {
                        $set: {
                            paymentMethod: method,
                            paymentMethodDetails: methodDetails,
                            paymentType: methodDetails || payment.paymentType
                        }
                    }
                );

                if (result.modifiedCount > 0) updatedCount++;
            } catch (err) {
                console.warn(`Could not sync payment ${payment._id}:`, err.message || err);
            }
        }

        res.json({
            success: true,
            updatedCount,
            message: `${updatedCount} payments synced with Razorpay method details.`
        });
    } catch (error) {
        next(error);
    }
};

exports.getPayments = async (req, res, next) => {
    try {
        const db = getDB();
        const username = req.user?.username || req.user?.name;
        const userId = req.user?._id ? String(req.user._id) : null;

        const query = {
            $or: [
                ...(username ? [{ username }] : []),
                ...(userId ? [{ userId }] : []),
            ]
        };

        const payments = await db
            .collection("payments")
            .find(query)
            .sort({ createdAt: -1 })
            .toArray();

        res.json({ success: true, data: payments });
    } catch (error) { next(error); }
};

// ===================== GET PAYMENT BY ID (Legacy) =====================
exports.getPaymentById = async (req, res, next) => {
    try {
        const db = getDB();
        const username = req.user?.username || req.user?.name;
        const userId = req.user?._id ? String(req.user._id) : null;

        const payment = await db.collection("payments").findOne({
            _id: new ObjectId(req.params.id),
            $or: [
                ...(username ? [{ username }] : []),
                ...(userId ? [{ userId }] : []),
            ]
        });

        if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });
        res.json({ success: true, data: payment });
    } catch (error) { next(error); }
};

// ===================== CREATE PAYMENT (Legacy) =====================
exports.createPayment = async (req, res, next) => {
    try {
        const db = getDB();
        const result = await db.collection("payments").insertOne(req.body);
        res.status(201).json({ success: true, message: "Payment created", insertedId: result.insertedId });
    } catch (error) { next(error); }
};