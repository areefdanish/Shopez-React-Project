
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useShop } from "../context/ShopezContext.jsx";

export default function Navbar() {
  const { cart, wishlist, user, logout, compareIds } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);

  const totalCartItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <header className="navbar">
      <div className="container nav-inner">

        <Link
          to="/"
          className="logo"
          onClick={() => setMenuOpen(false)}
        >
          Shop<span>EZ</span>
        </Link>

        <button
          className="menu-toggle"
          aria-label="Toggle Menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>

          <NavLink to="/" end onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>

          <NavLink to="/shop" onClick={() => setMenuOpen(false)}>
            Shop
          </NavLink>

          <NavLink to="/wishlist" onClick={() => setMenuOpen(false)}>
            Wishlist ({wishlist.length})
          </NavLink>

          <NavLink to="/cart" onClick={() => setMenuOpen(false)}>
            Cart ({totalCartItems})
          </NavLink>

          <NavLink to="/orders" onClick={() => setMenuOpen(false)}>
            Orders
          </NavLink>

          {compareIds.length > 0 && (
            <Link
              to="/shop?compare=true"
              className="badge-pill"
              onClick={() => setMenuOpen(false)}
            >
              Compare ({compareIds.length}/3)
            </Link>
          )}

          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              className="admin-link"
              onClick={() => setMenuOpen(false)}
            >
              Admin Portal
            </NavLink>
          )}

          {user ? (
            <button
              className="btn-outline btn-sm"
              onClick={() => {
                logout();
                setMenuOpen(false);
              }}
            >
              Logout ({user.name})
            </button>
          ) : (
            <NavLink
              to="/login"
              className="navbar-login-btn"
              onClick={() => setMenuOpen(false)}
            >
              Login
            </NavLink>
          )}

        </nav>
      </div>
    </header>
  );
}
