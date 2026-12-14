import { Link } from "react-router-dom";
import { useShop } from "../context/ShopezContext";
import ProductCard from "../components/ProductCard";

export default function Wishlist() {
  const { products, wishlist } = useShop();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <main className="container section">
      <h2>My Wishlist ({savedProducts.length})</h2>
      {savedProducts.length === 0 ? (
        <div className="empty-state">
          <p>Your wishlist is currently empty.</p>
          <Link to="/shop" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="product-grid">
          {savedProducts.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </main>
  );
}
