import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <h3>ShopEZ</h3>
          <p>Frontend E-Commerce Demo Platform (React + Vite).</p>
          
        </div>

        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/admin">Admin</Link>
        </div>
      </div>

      <div className="footer-bottom">
        © 2026 ShopEZ — React Frontend Demo Project
      </div>
    </footer>
  );
}
