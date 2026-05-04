const nodemailer = require('nodemailer');

// Create transporter for Gmail SMTP
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Verify connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.log('❌ Email service connection error:', error.message);
  } else {
    console.log('✅ Email service is ready to send messages');
  }
});

/**
 * Send OTP to user email
 * @param {string} email - Recipient email address
 * @param {string} otp - OTP code to send
 * @returns {Promise<boolean>} - Success status
 */
const sendOTPEmail = async (email, otp) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: 'Email Verification - OTP Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0;">
            <h2>Email Verification</h2>
          </div>
          <div style="background-color: #f9f9f9; padding: 20px; border: 1px solid #ddd; border-radius: 0 0 5px 5px;">
            <p>Hello,</p>
            <p>Thank you for registering with us! To complete your registration, please verify your email address using the OTP code below:</p>
            <div style="background-color: #4CAF50; color: white; padding: 15px; text-align: center; border-radius: 5px; margin: 20px 0;">
              <h1 style="margin: 0; letter-spacing: 2px;">${otp}</h1>
            </div>
            <p><strong>This OTP will expire in 5 minutes.</strong></p>
            <p>If you did not register for this account, please ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            <p style="color: #666; font-size: 12px;">Bloom Heaven - Gardening Management System</p>
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ OTP email sent successfully:', info.response);
    return true;
  } catch (error) {
    console.error('❌ Error sending OTP email:', error.message);
    return false;
  }
};

/**
 * Send welcome email after successful registration
 * @param {string} email - Recipient email address
 * @param {string} name - User name
 * @returns {Promise<boolean>} - Success status
 */
const sendWelcomeEmail = async (email, name) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: 'Welcome to Bloom Heaven - Gardening Management',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0;">
            <h2>Welcome to Bloom Heaven! 🌿</h2>
          </div>
          <div style="background-color: #f9f9f9; padding: 20px; border: 1px solid #ddd; border-radius: 0 0 5px 5px;">
            <p>Hello ${name},</p>
            <p>Congratulations! Your account has been successfully created and verified.</p>
            <p>You can now log in to your account and start exploring our gardening services.</p>
            <div style="text-align: center; margin: 20px 0;">
              <a href="http://localhost:3000/login" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Login to Your Account</a>
            </div>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            <p style="color: #666; font-size: 12px;">Bloom Heaven - Gardening Management System</p>
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Welcome email sent successfully:', info.response);
    return true;
  } catch (error) {
    console.error('❌ Error sending welcome email:', error.message);
    return false;
  }
};

/**
 * Send expiry reminder email for services/packages
 * @param {object} payload
 * @param {string} payload.email
 * @param {string} payload.name
 * @param {string} payload.planName
 * @param {number} payload.remainingDays
 * @param {string|Date} payload.expiryDate
 * @param {string} payload.renewLink
 * @param {string} payload.planType
 */
const sendExpiryReminderEmail = async ({
  email,
  name,
  planName,
  remainingDays,
  expiryDate,
  renewLink,
  planType,
}) => {
  try {
    if (!email) return false;

    const safeName = name || "Customer";
    const safePlanName = planName || "Your plan";
    const safePlanType = planType || "Service";
    const expiryLabel = expiryDate
      ? new Date(expiryDate).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "soon";

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: `${safePlanType} Expiry Reminder - ${remainingDays} day(s) left`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2937;">
          <div style="background: #2e7d32; color: #fff; padding: 18px 20px; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Bloom Heaven - Renewal Reminder</h2>
          </div>
          <div style="border: 1px solid #e5e7eb; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
            <p>Hello ${safeName},</p>
            <p>Your <strong>${safePlanName}</strong> (${safePlanType}) is going to expire in <strong>${remainingDays} day(s)</strong>.</p>
            <p><strong>Expiry Date:</strong> ${expiryLabel}</p>
            <div style="margin: 22px 0;">
              <a href="${renewLink || "http://localhost:3000/user"}" style="background: #2e7d32; color: #fff; text-decoration: none; padding: 10px 16px; border-radius: 6px; display: inline-block; font-weight: 600;">Renew Now</a>
            </div>
            <p style="margin-bottom: 0; color: #6b7280; font-size: 12px;">If you have already renewed, please ignore this email.</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("❌ Error sending expiry reminder email:", error.message);
    return false;
  }
};

const sendServiceLifecycleEmail = async ({
  email,
  name,
  orderId,
  serviceNames,
  statusLabel,
  startDate,
  deadlineDate,
  staff,
}) => {
  try {
    if (!email) return false;

    const customerName = name || "Customer";
    const servicesLabel = Array.isArray(serviceNames) && serviceNames.length
      ? serviceNames.join(", ")
      : "Service";
    const safeStatus = statusLabel || "Updated";

    const startLabel = startDate
      ? new Date(startDate).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

    const deadlineLabel = deadlineDate
      ? new Date(deadlineDate).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

    const staffName = staff?.name || "-";
    const staffEmail = staff?.email || "-";
    const staffPhone = staff?.phoneNumber || "-";
    const staffRole = staff?.staffRole || staff?.role || "-";

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: `Service ${safeStatus} - ${orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2937;">
          <div style="background: #166534; color: #fff; padding: 18px 20px; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Bloom Heaven - Service Update</h2>
          </div>
          <div style="border: 1px solid #e5e7eb; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
            <p>Hello ${customerName},</p>
            <p>Your order <strong>${orderId}</strong> status is now <strong>${safeStatus}</strong>.</p>
            <p><strong>Services:</strong> ${servicesLabel}</p>
            <p><strong>Selected Start Date:</strong> ${startLabel}</p>
            <p><strong>Deadline Date:</strong> ${deadlineLabel}</p>
            <h3 style="margin-top: 16px; margin-bottom: 8px;">Assigned Staff Details</h3>
            <p style="margin: 2px 0;"><strong>Name:</strong> ${staffName}</p>
            <p style="margin: 2px 0;"><strong>Role:</strong> ${staffRole}</p>
            <p style="margin: 2px 0;"><strong>Email:</strong> ${staffEmail}</p>
            <p style="margin: 2px 0;"><strong>Phone:</strong> ${staffPhone}</p>
            <p style="margin-top: 18px; color: #6b7280; font-size: 12px;">
              This is an automated update from Bloom Heaven.
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Error sending service lifecycle email:", error.message);
    return false;
  }
};

const sendServiceCompletionFollowupEmail = async ({ email, name, orderId, serviceNames }) => {
  try {
    if (!email) return false;

    const customerName = name || "Customer";
    const servicesLabel = Array.isArray(serviceNames) && serviceNames.length
      ? serviceNames.join(", ")
      : "Service";

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: `Service Completed Successfully - ${orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2937;">
          <div style="background: #14532d; color: #fff; padding: 18px 20px; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Bloom Heaven - Completion Confirmation</h2>
          </div>
          <div style="border: 1px solid #e5e7eb; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
            <p>Hello ${customerName},</p>
            <p>Your service order <strong>${orderId}</strong> has been fully completed.</p>
            <p><strong>Completed Services:</strong> ${servicesLabel}</p>
            <p>Thank you for choosing Bloom Heaven. We hope your garden stays healthy and beautiful.</p>
            <p style="margin-top: 18px; color: #6b7280; font-size: 12px;">
              Need support? Reply to this email and our team will help you.
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Error sending service completion follow-up email:", error.message);
    return false;
  }
};

const sendBookingCreatedEmail = async ({
  email,
  name,
  bookingId,
  service,
  date,
  amount,
  status,
}) => {
  try {
    if (!email) return false;

    const customerName = name || "Customer";
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: `Booking Created Successfully - ${bookingId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2937;">
          <div style="background: #166534; color: #fff; padding: 18px 20px; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Bloom Heaven - Booking Confirmation</h2>
          </div>
          <div style="border: 1px solid #e5e7eb; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
            <p>Hello ${customerName},</p>
            <p>Your booking has been created successfully.</p>
            <p><strong>Booking ID:</strong> ${bookingId || "-"}</p>
            <p><strong>Service:</strong> ${service || "-"}</p>
            <p><strong>Date:</strong> ${date || "-"}</p>
            <p><strong>Amount:</strong> ₹${Number(amount || 0).toLocaleString("en-IN")}</p>
            <p><strong>Status:</strong> ${status || "Pending"}</p>
            <p style="margin-top: 16px;">We will notify you once admin confirms and staff is assigned.</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Error sending booking created email:", error.message);
    return false;
  }
};

const sendPaymentSuccessEmail = async ({
  email,
  name,
  amount,
  paymentId,
  paymentType,
  orderId,
  itemNames,
  itemDetails,
  username,
}) => {
  try {
    if (!email) return false;

    const customerName = name || "Customer";
    const items = Array.isArray(itemNames) ? itemNames.filter(Boolean) : [];
    const itemLines = Array.isArray(itemDetails)
      ? itemDetails
          .map((item) => {
            const title = String(item?.title || "").trim();
            const qty = Number(item?.quantity || 1);
            if (!title) return "";
            return `${title} (x${qty})`;
          })
          .filter(Boolean)
      : [];

    const itemBlock = itemLines.length
      ? itemLines.map((line) => `<li>${line}</li>`).join("")
      : items.map((line) => `<li>${line}</li>`).join("");

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: `Payment Successful${orderId ? ` - ${orderId}` : ""}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2937;">
          <div style="background: #14532d; color: #fff; padding: 18px 20px; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Bloom Heaven - Payment Receipt</h2>
          </div>
          <div style="border: 1px solid #e5e7eb; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
            <p>Hello ${customerName},</p>
            <p>Your payment has been received successfully.</p>
            <p><strong>Payment ID:</strong> ${paymentId || "-"}</p>
            ${orderId ? `<p><strong>Order ID:</strong> ${orderId}</p>` : ""}
            <p><strong>Username:</strong> ${username || "-"}</p>
            <p><strong>Amount:</strong> ₹${Number(amount || 0).toLocaleString("en-IN")}</p>
            <p><strong>Payment Method:</strong> ${paymentType || "Razorpay"}</p>
            ${itemBlock ? `<p><strong>Items:</strong></p><ul style="margin-top: 6px;">${itemBlock}</ul>` : ""}
            <p style="margin-top: 16px;">Thank you for choosing Bloom Heaven.</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Error sending payment success email:", error.message);
    return false;
  }
};

const sendOrderStatusEmail = async ({
  email,
  name,
  orderId,
  orderType,
  statusLabel,
  itemNames,
}) => {
  try {
    if (!email) return false;

    const customerName = name || "Customer";
    const safeOrderType = orderType || "Order";
    const safeStatus = statusLabel || "Updated";
    const items = Array.isArray(itemNames) && itemNames.length ? itemNames.join(", ") : "-";

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: `${safeOrderType} ${safeStatus} - ${orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2937;">
          <div style="background: #166534; color: #fff; padding: 18px 20px; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Bloom Heaven - ${safeOrderType} Update</h2>
          </div>
          <div style="border: 1px solid #e5e7eb; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
            <p>Hello ${customerName},</p>
            <p>Your order <strong>${orderId}</strong> is now <strong>${safeStatus}</strong>.</p>
            <p><strong>Items:</strong> ${items}</p>
            <p style="margin-top: 16px;">Thank you for choosing Bloom Heaven.</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Error sending order status email:", error.message);
    return false;
  }
};

module.exports = {
  sendOTPEmail,
  sendWelcomeEmail,
  sendExpiryReminderEmail,
  sendServiceLifecycleEmail,
  sendServiceCompletionFollowupEmail,
  sendBookingCreatedEmail,
  sendPaymentSuccessEmail,
  sendOrderStatusEmail,
};
