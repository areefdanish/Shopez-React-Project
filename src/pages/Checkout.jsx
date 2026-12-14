import { useState } from "react";
import { Link } from "react-router-dom";
import { useShop } from "../context/ShopezContext";
import { validateCheckoutForm } from "../utils/validation";
import { formatPrice } from "../utils/helper";

export default function Checkout() {
  const { getCartTotals, placeOrder, user } = useShop();
  const { detailedItems, subtotal, discount, shipping, tax, grandTotal } = getCartTotals();

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    shippingMethod: "Standard Delivery (3–5 Days)",
    paymentMethod: "Cash on Delivery (Simulated)",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (confirmedOrder) {
    return (
      <main className="container section empty-state">
        <div className="confirm-box">
          <span className="pill">Order Confirmed</span>
          <h2>Thank You, {confirmedOrder.customer.name}!</h2>
          <p>Your simulated order has been placed successfully.</p>
          <p><strong>Order Reference:</strong> {confirmedOrder.id}</p>
          <p><strong>Total Paid:</strong> {formatPrice(confirmedOrder.totals.grandTotal)}</p>
          <div className="confirm-actions">
            <Link to="/orders" className="btn-primary">View Order History</Link>
            <Link to="/shop" className="btn-outline">Continue Shopping</Link>
          </div>
        </div>
      </main>
    );
  }

  if (detailedItems.length === 0) {
    return (
      <main className="container section empty-state">
        <h2>No Items to Checkout</h2>
        <Link to="/shop" className="btn-primary">Go to Shop</Link>
      </main>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const order = placeOrder(form);
    setConfirmedOrder(order);
    setSubmitting(false);
  };

  return (
    <main className="container section">
      <h2>Checkout (Frontend Demo Simulation)</h2>

      <div className="cart-layout">
        <form onSubmit={handleSubmit} className="checkout-form" noValidate>
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <small className="error-msg">{errors.name}</small>}
          </div>

          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && <small className="error-msg">{errors.email}</small>}
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            {errors.phone && <small className="error-msg">{errors.phone}</small>}
          </div>

          <div className="form-group">
            <label>Delivery Address *</label>
            <textarea
              rows="3"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
            {errors.address && <small className="error-msg">{errors.address}</small>}
          </div>

          <div className="form-group">
            <label>Shipping Method</label>
            <select
              value={form.shippingMethod}
              onChange={(e) => setForm({ ...form, shippingMethod: e.target.value })}
            >
              <option>Standard Delivery (3–5 Days)</option>
              <option>Express Delivery (1–2 Days)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Payment Method (Demo Only — Do Not Enter Real Card Details)</label>
            <select
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
            >
              <option>Cash on Delivery (Simulated)</option>
              <option>Mock Card Payment (Demo)</option>
            </select>
          </div>

          <button type="submit" className="btn-primary full-width" disabled={submitting}>
            {submitting ? "Placing Order..." : "Place Simulated Order"}
          </button>
        </form>

        <aside className="summary-card">
          <h3>Final Order Summary</h3>
          <div className="checkout-items">
            {detailedItems.map((i) => (
              <div key={i.id} className="checkout-item-row">
                <span>{i.title} × {i.quantity}</span>
                <span>{formatPrice(i.price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <hr />
          <div className="summary-rows">
            <div><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            {discount > 0 && <div><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
            <div><span>Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
            <div><span>Tax (5%)</span><span>{formatPrice(tax)}</span></div>
            <div className="grand-total"><span>Total</span><span>{formatPrice(grandTotal)}</span></div>
          </div>
        </aside>
      </div>
    </main>
  );
}
