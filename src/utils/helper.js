export const formatPrice = (amount) => {
  return `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;
};

export const generateOrderId = () => {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `ORD-${randomNum}`;
};

export const renderStars = (rating) => {
  const fullStars = Math.round(Number(rating) || 0);
  return "★".repeat(fullStars) + "☆".repeat(Math.max(0, 5 - fullStars));
};

export const resolveImagePath = (imgPath) => {
  if (!imgPath) return "/assets/images/placeholder.png";
  if (imgPath.startsWith("data:") || imgPath.startsWith("http")) return imgPath;
  return imgPath.replace(/^\.\//, "/");
};
