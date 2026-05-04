export const getSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("gardenUser") || "null") || null;
  } catch (err) {
    return null;
  }
};

export const getUserKey = () => {
  const user = getSavedUser();
  if (user && user.username) return user.username.trim();
  return null;
};

export const getCartKey = () => {
  const username = getUserKey();
  return username ? `gardenCart_${username}` : "gardenCart";
};

export const getWishlistKey = () => {
  const username = getUserKey();
  return username ? `wishlist_${username}` : "wishlist";
};

export const readCartItems = () => {
  try {
    const raw = localStorage.getItem(getCartKey()) || "[]";
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
};

export const writeCartItems = (items) => {
  if (!Array.isArray(items)) return;
  localStorage.setItem(getCartKey(), JSON.stringify(items));
};

export const readWishlistItems = () => {
  try {
    const raw = localStorage.getItem(getWishlistKey()) || "[]";
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
};

export const writeWishlistItems = (items) => {
  if (!Array.isArray(items)) return;
  localStorage.setItem(getWishlistKey(), JSON.stringify(items));
};