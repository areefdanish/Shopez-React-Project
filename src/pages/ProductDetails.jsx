import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useShop } from "../context/ShopezContext";
import { formatPrice, renderStars, resolveImagePath } from "../utils/helper";
import ProductCard from "../components/ProductCard";

export default function ProductDetails() {
  const { id } = useParams();
  const { products, addToCart, wishlist, toggleWishlist, trackRecentlyViewed, recentIds } = useShop();
  const [qty, setQty] = useState(1);
  const [addedMsg, setAddedMsg] = useState("");

  const product = products.find((p) => String(p.id) === String(id));

  useEffect(() => {
    if (product) {
      trackRecentlyViewed(product.id);
      setQty(1);
      setAddedMsg("");
    }
  }, [product?.id]);

  if (!product) {
    return (
      <main className="container section empty-state">
        <h2>Product Not Found</h2>
        <p>The product you are looking for does not exist or was removed.</p>
        <Link to="/shop" className="btn-primary">Back to Shop</Link>
      </main>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const reviewsList = Array.isArray(product.reviews) ? product.reviews : [];
  const reviewCount = reviewsList.length || Number(product.reviews) || 0;

  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const recentlyViewed = recentIds
    .filter((rId) => rId !== product.id)
    .map((rId) => products.find((p) => p.id === rId))
    .filter(Boolean)
    .slice(0, 4);

  const handleAdd = () => {
    const res = addToCart(product.id, qty);
    setAddedMsg(res.msg);
    setTimeout(() => setAddedMsg(""), 2500);
  };

  return (
    <main className="container section">
      <div className="details-grid">
        <div className="details-img">
          <img src={resolveImagePath(product.image)} alt={product.title} />
        </div>

        <div className="details-info">
          <span className="category-tag">{product.category}</span>
          <h1>{product.title}</h1>
          <div className="card-meta">
            <span className="stars">{renderStars(product.rating)}</span>
            <span>{product.rating} ({reviewCount} reviews)</span>
          </div>
          <h2 className="details-price">{formatPrice(product.price)}</h2>
          <p className="details-desc">{product.description}</p>

          <p className={`stock-status ${product.stock > 0 ? "in" : "out"}`}>
            {product.stock > 0 ? `In Stock (${product.stock} available)` : "Out of Stock"}
          </p>

          {product.stock > 0 && (
            <div className="qty-row">
              <div className="qty-box">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))}>+</button>
              </div>
              <button className="btn-primary" onClick={handleAdd}>Add to Cart</button>
              <button className="btn-outline" onClick={() => toggleWishlist(product.id)}>
                {isWishlisted ? "♥ Wishlisted" : "♡ Wishlist"}
              </button>
            </div>
          )}

          {addedMsg && <p className="success-msg">{addedMsg}</p>}
        </div>
      </div>

      {reviewsList.length > 0 && (
        <section className="section">
          <h3>Customer Reviews ({reviewsList.length})</h3>
          <div className="reviews-list">
            {reviewsList.map((rev, idx) => (
              <div key={idx} className="review-card">
                <div className="review-head">
                  <strong>{rev.user}</strong>
                  <span className="stars">{renderStars(rev.rating)}</span>
                </div>
                <p>{rev.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section">
          <h3>Related Products</h3>
          <div className="product-grid">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {recentlyViewed.length > 0 && (
        <section className="section">
          <h3>Recently Viewed</h3>
          <div className="product-grid">
            {recentlyViewed.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </main>
  );
}
