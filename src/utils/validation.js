export const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
};

export const validatePhone = (phone) => {
  return /^[0-9+\-\s]{7,15}$/.test(String(phone).trim());
};

export const validateCheckoutForm = ({ name, email, phone, address }) => {
  const errors = {};
  if (!name || name.trim().length < 3) {
    errors.name = "Full name must be at least 3 characters.";
  }
  if (!validateEmail(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (!validatePhone(phone)) {
    errors.phone = "Please enter a valid phone number (7–15 digits).";
  }
  if (!address || address.trim().length < 10) {
    errors.address = "Please enter a complete delivery address (min 10 chars).";
  }
  return errors;
};

export const validateProductForm = (product) => {
  const errors = {};
  if (!product.title || product.title.trim().length < 3) {
    errors.title = "Product title is required (min 3 characters).";
  }
  if (!product.category) {
    errors.category = "Please select a category.";
  }
  if (Number(product.price) <= 0 || isNaN(Number(product.price))) {
    errors.price = "Price must be greater than 0.";
  }
  if (Number(product.stock) < 0 || isNaN(Number(product.stock))) {
    errors.stock = "Stock cannot be negative.";
  }
  return errors;
};
