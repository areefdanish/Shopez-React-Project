
import { useState } from "react";
import { Link } from "react-router-dom";
import { useShop } from "../context/ShopezContext";
import { validateProductForm } from "../utils/validation";
import { formatPrice, resolveImagePath } from "../utils/helper";

const EMPTY_FORM = {
  title: "",
  category: "Men's Wear",
  price: "",
  stock: "",
  rating: "4.5",
  image: "/assets/images/header-image.png",
  description: "",
  featured: false,
  trending: false,
};

export default function AdminPortal() {
  const {
    user,
    products,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
  } = useShop();

  const [tab, setTab] = useState("products");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // Admin Access Check
  if (user?.role !== "admin") {
    return (
      <main className="container section empty-state">
        <h2>Admin Access Required</h2>
        <p>
          Please login with admin credentials (
          <code>admin@shopez.com</code> / <code>admin123</code>).
        </p>
        <Link to="/login" className="btn-primary">
          Go to Login
        </Link>
      </main>
    );
  }

  // Total Revenue
  const totalRevenue = orders.reduce(
    (sum, o) => sum + (o.totals?.grandTotal || 0),
    0
  );

  // Image Upload
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        image: reader.result,
      }));
    };

    reader.readAsDataURL(file);
  };

  // Add / Update Product
  const handleSubmit = (e) => {
    e.preventDefault();

    const errs = validateProductForm(form);

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});

    if (editingId) {
      updateProduct(editingId, form);
      setEditingId(null);
    } else {
      addProduct(form);
    }

    setForm(EMPTY_FORM);
  };

  // Edit Product
  const startEdit = (prod) => {
    setEditingId(prod.id);

    setForm({
      title: prod.title,
      category: prod.category,
      price: prod.price,
      stock: prod.stock,
      rating: prod.rating,
      image: prod.image,
      description: prod.description || "",
      featured: Boolean(prod.featured),
      trending: Boolean(prod.trending),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel Edit
  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  return (
    <main className="container section admin-portal">

      {/* Header */}
      <div className="section-head">
        <h2>Admin Dashboard Portal</h2>
      </div>

      {/* Dashboard Stats */}
      <div className="stats-grid">

        <div className="stat-card">
          <h4>Total Products</h4>
          <p>{products.length}</p>
        </div>

        <div className="stat-card">
          <h4>Total Orders</h4>
          <p>{orders.length}</p>
        </div>

        <div className="stat-card">
          <h4>Total Revenue</h4>
          <p>{formatPrice(totalRevenue)}</p>
        </div>

      </div>

      {/* Admin Tabs */}
      <div className="admin-tabs">

        <button
          className={
            tab === "products" ? "btn-primary" : "btn-outline"
          }
          onClick={() => setTab("products")}
        >
          Manage Products ({products.length})
        </button>

        <button
          className={
            tab === "orders" ? "btn-primary" : "btn-outline"
          }
          onClick={() => setTab("orders")}
        >
          Manage Orders ({orders.length})
        </button>

      </div>

      {/* Products Section */}
      {tab === "products" ? (

        <div className="admin-grid">

          {/* Product Form */}
          <form
            onSubmit={handleSubmit}
            className="admin-form"
          >

            <h3>
              {editingId ? "Edit Product" : "Add New Product"}
            </h3>

            {/* Product Title */}
            <div className="form-group">
              <label>Title *</label>

              <input
                type="text"
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
                  })
                }
              />

              {errors.title && (
                <small className="error-msg">
                  {errors.title}
                </small>
              )}
            </div>

            {/* Category */}
            <div className="form-group">
              <label>Category *</label>

              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value,
                  })
                }
              >
                <option>Men's Wear</option>
                <option>Women's Wear</option>
                <option>Watches</option>
                <option>Sunglasses</option>
                <option>Jewelery</option>
                <option>Beauty</option>
                <option>Electronics</option>
              </select>
            </div>

            {/* Price and Stock */}
            <div className="two-col">

              <div className="form-group">
                <label>Price (Rs.) *</label>

                <input
                  type="number"
                  value={form.price}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      price: e.target.value,
                    })
                  }
                />

                {errors.price && (
                  <small className="error-msg">
                    {errors.price}
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>Stock *</label>

                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      stock: e.target.value,
                    })
                  }
                />

                {errors.stock && (
                  <small className="error-msg">
                    {errors.stock}
                  </small>
                )}
              </div>

            </div>

            {/* Image */}
            <div className="form-group">
              <label>Image Path or Upload</label>

              <input
                type="text"
                value={form.image}
                onChange={(e) =>
                  setForm({
                    ...form,
                    image: e.target.value,
                  })
                }
              />

              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label>Description</label>

              <textarea
                rows="2"
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
              />
            </div>

            {/* Featured and Trending */}
            <div className="checkbox-row">

              <label>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      featured: e.target.checked,
                    })
                  }
                />
                Featured
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={form.trending}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      trending: e.target.checked,
                    })
                  }
                />
                Trending
              </label>

            </div>

            {/* Form Actions */}
            <div className="form-actions">

              <button
                type="submit"
                className="btn-primary"
              >
                {editingId ? "Update Product" : "Add Product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

          {/* Products Table */}
          <div className="table-responsive">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {products.map((p) => (

                  <tr key={p.id}>

                    {/* Clickable Product */}
                    <td className="prod-cell">

                      <Link
                        to={`/product/${p.id}`}
                        className="admin-product-link"
                      >

                        <img
                          src={resolveImagePath(p.image)}
                          alt={p.title}
                          className="mini-thumb"
                        />

                        <span>{p.title}</span>

                      </Link>

                    </td>

                    <td>{p.category}</td>

                    <td>{formatPrice(p.price)}</td>

                    <td>{p.stock}</td>

                    <td>

                      <button
                        className="btn-outline btn-sm"
                        onClick={() => startEdit(p)}
                      >
                        Edit
                      </button>

                      {" "}

                      <button
                        className="text-danger btn-sm"
                        onClick={() => deleteProduct(p.id)}
                      >
                        Delete
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      ) : (

        /* Orders Section */
        <div className="table-responsive">

          {orders.length === 0 ? (

            <p className="empty-msg">
              No customer orders placed yet.
            </p>

          ) : (

            <table className="admin-table">

              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {orders.map((ord) => (

                  <tr key={ord.id}>

                    <td>
                      <strong>{ord.id}</strong>
                    </td>

                    <td>{ord.customer.name}</td>

                    <td>{ord.date}</td>

                    <td>
                      {formatPrice(ord.totals.grandTotal)}
                    </td>

                    <td>

                      <select
                        value={ord.status}
                        onChange={(e) =>
                          updateOrderStatus(
                            ord.id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

        </div>

      )}

    </main>
  );
}
