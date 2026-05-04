const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9._-]{3,20}$/;
const nameRegex = /^[A-Za-z][A-Za-z\s.'-]*[A-Za-z]$/;
const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

const trimValue = (value = "") => String(value).trim();

export const validateFullName = (value) => {
  const name = trimValue(value);

  if (!name) return "Full name is required";
  if (name.length < 3) return "Full name must be at least 3 characters";
  if (name.length > 50) return "Full name must be 50 characters or less";
  if (!nameRegex.test(name)) return "Full name can only contain letters, spaces, and simple punctuation";

  return "";
};

export const validateUsername = (value) => {
  const username = trimValue(value);

  if (!username) return "Username is required";
  if (username.length < 3) return "Username must be at least 3 characters";
  if (username.length > 20) return "Username must be 20 characters or less";
  if (!usernameRegex.test(username)) {
    return "Username can use letters, numbers, dots, underscores, and hyphens only";
  }

  return "";
};

export const validateEmail = (value) => {
  const email = trimValue(value);

  if (!email) return "Email is required";
  if (!emailRegex.test(email)) return "Enter a valid email address";

  return "";
};

export const validatePhone = (value, { required = true } = {}) => {
  const phone = trimValue(value);

  if (!phone) return required ? "Phone number is required" : "";
  if (!/^\d{10}$/.test(phone)) return "Phone number must be exactly 10 digits";

  return "";
};

export const validatePincode = (value) => {
  const pincode = trimValue(value);

  if (!pincode) return "";
  if (!/^\d{6}$/.test(pincode)) return "Pincode must be exactly 6 digits";

  return "";
};

export const validatePassword = (value, { strong = false, minLength = 6 } = {}) => {
  const password = String(value || "");

  if (!password.trim()) return "Password is required";
  if (password.length < minLength) return `Password must be at least ${minLength} characters`;
  if (strong) {
    if (!strongPasswordRegex.test(password)) {
      return "Use at least 8 characters with uppercase, lowercase, number, and special character";
    }
  }

  return "";
};

export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) return "Please confirm your password";
  if (password !== confirmPassword) return "Passwords do not match";

  return "";
};

export const validateLoginIdentifier = (value) => {
  const identifier = trimValue(value);

  if (!identifier) return "Username or email is required";
  if (identifier.includes(" ")) return "Username or email cannot contain spaces";
  if (identifier.includes("@")) return validateEmail(identifier);
  if (!usernameRegex.test(identifier)) {
    return "Use a valid username or email address";
  }

  return "";
};

export const validateOtp = (value) => {
  const otp = trimValue(value);

  if (!otp) return "OTP is required";
  if (!/^\d{6}$/.test(otp)) return "OTP must be exactly 6 digits";

  return "";
};
