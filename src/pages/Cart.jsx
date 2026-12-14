import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useShop } from "../context/ShopezContext";
import { formatPrice, resolveImagePath } from "../utils/helper";

export default function Cart() {
  const {
    getCartTotals,
    updateCartQty,
    removeFromCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useShop();

  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState({ text: "", ok: false });
  const navigate = useNavigate();

  const { detailedItems, subtotal, discount, shipping, tax, grandTotal } = getCartTotals();

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponMsg({ text: res.msg, ok: res.ok });
    if (res.ok) setCouponInput("");
  };

  if (detailedItems.length === 0) {
    return (
      <main className="container section empty-state">
        <h2>Your Shopping Cart is Empty</h2>
        <p>Add some products to your cart to proceed with checkout.</p>
        <Link to="/shop" className="btn-primary">Continue Shopping</Link>
      </main>
    );
  }

  return (
    <main className="container section">
      <h2>Shopping Cart ({detailedItems.length} items)</h2>

      <div className="cart-layout">
        <div className="cart-items">
          {detailedItems.map((item) => (
            <div key={item.id} className="cart-row">
              <img src={resolveImagePath(item.image)} alt={item.title} className="cart-thumb" />
              <div className="cart-info">
                <Link to={`/product/${item.id}`}><h4>{item.title}</h4></Link>
                <p>{formatPrice(item.price)} each</p>
                <small>Available stock: {item.stock}</small>
              </div>

              <div className="qty-box">
                <button onClick={() => updateCartQty(item.id, -1)} disabled={item.quantity <= 1}>
                  -
                </button>
                <span>{item.quantity}</span>
                <button onClick={() => updateCartQty(item.id, 1)} disabled={item.quantity >= item.stock}>
                  +
                </button>
              </div>

              <div className="cart-subtotal">
                <strong>{formatPrice(item.price * item.quantity)}</strong>
                <button className="text-danger btn-sm" onClick={() => removeFromCart(item.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="summary-card">
          <h3>Order Summary</h3>

          <form onSubmit={handleApplyCoupon} className="coupon-form">
            <input
              type="text"
              placeholder="Coupon (SAVE10 or FLAT500)"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
            />
            <button type="submit" className="btn-outline btn-sm">Apply</button>
          </form>

          {couponMsg.text && (
            <p className={couponMsg.ok ? "success-msg" : "error-msg"}>{couponMsg.text}</p>
          )}

          {appliedCoupon && (
            <div className="applied-tag">
              <span>Code: <strong>{appliedCoupon.code}</strong></span>
              <button className="text-danger btn-sm" onClick={removeCoupon}>✕</button>
            </div>
          )}

          <div className="summary-rows">
            <div><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            {discount > 0 && (
              <div className="discount-row"><span>Discount</span><span>-{formatPrice(discount)}</span></div>
            )}
            <div><span>Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
            <div><span>Estimated Tax (5%)</span><span>{formatPrice(tax)}</span></div>
            <hr />
            <div className="grand-total"><span>Grand Total</span><span>{formatPrice(grandTotal)}</span></div>
          </div>

          <button className="btn-primary full-width" onClick={() => navigate("/checkout")}>
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </main>
  );
}

