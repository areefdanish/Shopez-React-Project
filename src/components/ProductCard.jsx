import { Link } from "react-router-dom";
import { useShop } from "../context/ShopezContext";
import { formatPrice, resolveImagePath } from "../utils/helper";

export default function ProductCard({ product }) {
  const { wishlist, toggleWishlist, addToCart } = useShop();

  const isWishlisted = wishlist.includes(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <div className="product-card">
      <div className="card-img-wrap">
        <Link to={`/product/${product.id}`}>
          <img
            src={resolveImagePath(product.image)}
            alt={product.title}
            loading="lazy"
          />
        </Link>

        <button
          className={`wish-btn ${isWishlisted ? "active" : ""}`}
          onClick={() => toggleWishlist(product.id)}
          title="Toggle Wishlist"
        >
          {isWishlisted ? "❤︎⁠" : "♡"}
        </button>

        {outOfStock && <span className="stock-badge out">Out of Stock</span>}
      </div>

      <div className="card-body">
        <span className="category-tag">{product.category}</span>

        <Link to={`/product/${product.id}`} className="card-title">
          {product.title}
        </Link>

        <div className="card-meta">
          <span className="single-star">★</span>
          <span className="rating-val">{product.rating}</span>
        </div>

        <div className="card-bottom">
          <span className="card-price">{formatPrice(product.price)}</span>
          <button
            className="btn-primary card-cart-btn"
            disabled={outOfStock}
            onClick={() => addToCart(product.id, 1)}
          >
            {outOfStock ? "Sold Out" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
