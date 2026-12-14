import { createContext, useContext, useState, useEffect } from "react";
import initialProducts from "../data/Products.json";
import { generateOrderId } from "../utils/helper";

const ShopContext = createContext();

const loadStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const ShopProvider = ({ children }) => {
  const [products, setProducts] = useState(() => {
    const saved = loadStorage("shopez_products", null);
    return Array.isArray(saved) && saved.length > 0 ? saved : initialProducts;
  });

  const [cart, setCart] = useState(() => loadStorage("shopez_cart", []));
  const [wishlist, setWishlist] = useState(() =>
    loadStorage("shopez_wishlist", [])
  );
  const [orders, setOrders] = useState(() => loadStorage("shopez_orders", []));
  const [recentIds, setRecentIds] = useState(() =>
    loadStorage("shopez_recent", [])
  );
  const [user, setUser] = useState(() => loadStorage("shopez_user", null));
  const [compareIds, setCompareIds] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    if (Array.isArray(products) && products.length > 0) {
      localStorage.setItem("shopez_products", JSON.stringify(products));
    }
  }, [products]);

  useEffect(() => {
    localStorage.setItem("shopez_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("shopez_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem("shopez_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("shopez_recent", JSON.stringify(recentIds));
  }, [recentIds]);

  useEffect(() => {
    if (user) localStorage.setItem("shopez_user", JSON.stringify(user));
    else localStorage.removeItem("shopez_user");
  }, [user]);

  const addToCart = (productId, qty = 1) => {
    const product = products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return { ok: false, msg: "Out of stock" };

    setCart((prev) => {
      const existing = prev.find((item) => item.id === productId);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + qty);
        return prev.map((item) =>
          item.id === productId ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { id: productId, quantity: Math.min(product.stock, qty) }];
    });
    return { ok: true, msg: "Added to cart" };
  };

  const updateCartQty = (productId, delta) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const nextQty = Math.max(1, Math.min(product.stock, item.quantity + delta));
        return { ...item, quantity: nextQty };
      })
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const applyCoupon = (code) => {
    const cleanCode = code.trim().toUpperCase();
    const subtotal = getCartTotals().subtotal;

    if (cleanCode === "SAVE10") {
      if (subtotal < 1000) {
        return { ok: false, msg: "SAVE10 requires a minimum cart of Rs. 1,000." };
      }
      setAppliedCoupon({ code: "SAVE10", type: "percent", value: 10 });
      return { ok: true, msg: "10% discount applied!" };
    }

    if (cleanCode === "FLAT500") {
      if (subtotal < 3000) {
        return { ok: false, msg: "FLAT500 requires a minimum cart of Rs. 3,000." };
      }
      setAppliedCoupon({ code: "FLAT500", type: "flat", value: 500 });
      return { ok: true, msg: "Rs. 500 flat discount applied!" };
    }

    return { ok: false, msg: "Invalid or expired coupon code." };
  };

  const removeCoupon = () => setAppliedCoupon(null);

  const getCartTotals = () => {
    const detailedItems = cart
      .map((item) => {
        const product = products.find((p) => p.id === item.id);
        return product ? { ...product, quantity: item.quantity } : null;
      })
      .filter(Boolean);

    const subtotal = detailedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    let discount = 0;
    if (appliedCoupon && subtotal > 0) {
      discount =
        appliedCoupon.type === "percent"
          ? Math.round((subtotal * appliedCoupon.value) / 100)
          : Math.min(subtotal, appliedCoupon.value);
    }

    const shipping = subtotal > 0 ? (subtotal >= 5000 ? 0 : 250) : 0;
    const tax = Math.round((subtotal - discount) * 0.05);
    const grandTotal = Math.max(0, subtotal - discount + shipping + tax);

    return { detailedItems, subtotal, discount, shipping, tax, grandTotal };
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const trackRecentlyViewed = (productId) => {
    setRecentIds((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 6);
    });
  };

  const toggleCompare = (productId) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 3) {
        alert("You can compare up to 3 products at a time.");
        return prev;
      }
      return [...prev, productId];
    });
  };

  const placeOrder = (customerInfo) => {
    const totals = getCartTotals();
    if (totals.detailedItems.length === 0) return null;

    const newOrder = {
      id: generateOrderId(),
      date: new Date().toLocaleDateString("en-PK", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      customer: customerInfo,
      items: totals.detailedItems.map(({ id, title, price, quantity, image }) => ({
        id,
        title,
        price,
        quantity,
        image,
      })),
      totals: {
        subtotal: totals.subtotal,
        discount: totals.discount,
        shipping: totals.shipping,
        tax: totals.tax,
        grandTotal: totals.grandTotal,
      },
      status: "Pending",
    };

    setProducts((prev) =>
      prev.map((prod) => {
        const bought = totals.detailedItems.find((i) => i.id === prod.id);
        return bought
          ? { ...prod, stock: Math.max(0, prod.stock - bought.quantity) }
          : prod;
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setAppliedCoupon(null);
    return newOrder;
  };

  const login = (email, password) => {
    if (email === "admin@shopez.com" && password === "admin123") {
      const adminUser = { name: "ShopEZ Admin", email, role: "admin" };
      setUser(adminUser);
      return { ok: true, user: adminUser };
    }
    const customerUser = {
      name: email.split("@")[0],
      email,
      role: "customer",
    };
    setUser(customerUser);
    return { ok: true, user: customerUser };
  };

  const logout = () => setUser(null);

  const addProduct = (productData) => {
    const newProd = {
      ...productData,
      id: Date.now(),
      price: Number(productData.price),
      stock: Number(productData.stock),
      rating: Number(productData.rating) || 4.5,
      reviews: Number(productData.reviews) || 0,
      popularity: 80,
    };
    setProducts((prev) => [newProd, ...prev]);
  };

  const updateProduct = (id, updatedData) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updatedData,
              price: Number(updatedData.price),
              stock: Number(updatedData.stock),
            }
          : p
      )
    );
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((item) => item.id !== id));
    setWishlist((prev) => prev.filter((wId) => wId !== id));
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
    );
  };

  return (
    <ShopContext.Provider
      value={{
        products,
        cart,
        wishlist,
        orders,
        recentIds,
        user,
        compareIds,
        appliedCoupon,
        addToCart,
        updateCartQty,
        removeFromCart,
        applyCoupon,
        removeCoupon,
        getCartTotals,
        toggleWishlist,
        trackRecentlyViewed,
        toggleCompare,
        setCompareIds,
        placeOrder,
        login,
        logout,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);
