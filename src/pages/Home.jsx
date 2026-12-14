import { Link } from "react-router-dom";
import { useShop } from "../context/ShopezContext";
import ProductCard from "../components/ProductCard";

const CATEGORIES = [
  { name: "Men's Wear", img: "/assets/images/Man in Black Kurta with Shawl.png" },
  { name: "Beauty", img: "/assets/images/Elegant Vanity Beauty Still Life.png" },
  { name: "Sunglasses", img: "/assets/images/sunglasses.jpg" },
  { name: "Jewelery", img: "/assets/images/Golden Jewelry Vanity Display.png" },
  { name: "Watches", img: "/assets/images/watch2.jpg" },
  { name: "Women's Wear", img: "/assets/images/Maroon Embroidered Wardrobe Style.png" },
  { name: "Electronics", img: "/assets/images/Modern Tech Gadget Showcase.png" },
];

export default function Home() {
  const { products, recentIds } = useShop();

  const featuredList = products.filter((p) => p.featured);
  const featured = (featuredList.length > 0 ? featuredList : products).slice(0, 4);

  const trendingList = products.filter((p) => p.trending);
  const trending = (trendingList.length > 0 ? trendingList : products.slice(4)).slice(0, 4);

  const recentlyViewed = recentIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <span className="pill">Season Sale</span>
            <h1>Big Deals, Bigger Smiles.</h1>
            <p>Up to 50% OFF on your favourite fashion, watches, and tech essentials.</p>
            <Link to="/shop" className="btn-primary">Shop Now</Link>
          </div>
          <div className="hero-img">
            <img src="/assets/images/header-image.png" alt="ShopEZ Banner" />
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Shop by Category</h2>
          <Link to="/shop">View All →</Link>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="category-card"
            >
              <img src={cat.img} alt={cat.name} />
              <h4>{cat.name}</h4>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Featured Products</h2>
          <Link to="/shop">View All →</Link>
        </div>
        <div className="product-grid">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Trending Now</h2>
          <Link to="/shop">View All →</Link>
        </div>
        <div className="product-grid">
          {trending.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {recentlyViewed.length > 0 && (
        <section className="container section">
          <div className="section-head">
            <h2>Recently Viewed</h2>
          </div>
          <div className="product-grid">
            {recentlyViewed.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </main>
  );
}
