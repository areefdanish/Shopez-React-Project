import { Link } from "react-router-dom";
import { useShop } from "../context/ShopezContext";
import { formatPrice } from "../utils/helper";

export default function Orders() {
  const { orders } = useShop();

  if (orders.length === 0) {
    return (
      <main className="container section empty-state">
        <h2>No Orders Yet</h2>
        <p>You haven't placed any orders yet.</p>
        <Link to="/shop" className="btn-primary">Start Shopping</Link>
      </main>
    );
  }

  return (
    <main className="container section">
      <h2>My Order History ({orders.length})</h2>

      <div className="orders-list">
        {orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-head">
              <div>
                <strong>{order.id}</strong>
                <span className="order-date"> • {order.date}</span>
              </div>
              <span className={`status-pill status-${order.status.toLowerCase()}`}>
                {order.status}
              </span>
            </div>

            <div className="order-body">
              <p><strong>Customer:</strong> {order.customer.name} ({order.customer.phone})</p>
              <p><strong>Address:</strong> {order.customer.address}</p>
              <ul className="order-items-ul">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.title} × {item.quantity} — {formatPrice(item.price * item.quantity)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="order-foot">
              <span>Payment: {order.customer.paymentMethod}</span>
              <strong>Total: {formatPrice(order.totals.grandTotal)}</strong>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

