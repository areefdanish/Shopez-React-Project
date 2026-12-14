
import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useShop } from "../context/ShopezContext";
import ProductCard from "../components/ProductCard";


const ITEMS_PER_PAGE = 8;

export default function Shop() {
  const { products, compareIds } = useShop();
  const [searchParams, setSearchParams] = useSearchParams();

  // Applied filters
  const [appliedFilters, setAppliedFilters] = useState({
    category: searchParams.get("category") || "All",
    maxPrice: 10000,
    minRating: 0,
  });

  // Temporary filter selections
  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );
  const [maxPrice, setMaxPrice] = useState(10000);
  const [minRating, setMinRating] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [page, setPage] = useState(1);
  const [compareOpen, setCompareOpen] = useState(
    searchParams.get("compare") === "true"
  );

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // URL parameters
  useEffect(() => {
    const catParam = searchParams.get("category");

    if (catParam) {
      setCategory(catParam);
      setAppliedFilters((prev) => ({
        ...prev,
        category: catParam,
      }));
    }

    setCompareOpen(searchParams.get("compare") === "true");
  }, [searchParams]);

  // Categories
  const categories = useMemo(
    () => ["All", ...new Set(products.map((p) => p.category))],
    [products]
  );

  // Apply filters
  const applyFilters = () => {
    setAppliedFilters({
      category,
      maxPrice,
      minRating,
    });

    setPage(1);
  };

  // Reset filters
  const resetFilters = () => {
    setCategory("All");
    setMaxPrice(10000);
    setMinRating(0);

    setAppliedFilters({
      category: "All",
      maxPrice: 10000,
      minRating: 0,
    });

    setSearchInput("");
    setDebouncedSearch("");
    setSortBy("default");
    setPage(1);
    setSearchParams({});
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      const matchesSearch = p.title
        .toLowerCase()
        .includes(debouncedSearch);

      const matchesCategory =
        appliedFilters.category === "All" ||
        p.category === appliedFilters.category;

      const matchesPrice =
        p.price <= Number(appliedFilters.maxPrice);

      const matchesRating =
        p.rating >= Number(appliedFilters.minRating);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesRating
      );
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "popularity") {
      list = [...list].sort(
        (a, b) => (b.popularity || 0) - (a.popularity || 0)
      );
    }

    return list;
  }, [products, debouncedSearch, appliedFilters, sortBy]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );

  const paginated = filteredProducts.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  // Active filter count
  const activeFilters =
    (appliedFilters.category !== "All" ? 1 : 0) +
    (appliedFilters.maxPrice < 10000 ? 1 : 0) +
    (appliedFilters.minRating > 0 ? 1 : 0);

  return (
    <main className="container section shop-page">

      {/* Heading */}
      <div className="shop-page-heading">
        <div>
          <span className="shop-eyebrow">DISCOVER OUR COLLECTION</span>
          <h2>Shop All Products</h2>
          <p>Find the perfect products for your everyday needs.</p>
        </div>

        {compareIds.length > 0 && (
          <button
            className="btn-primary btn-sm"
            onClick={() => setCompareOpen(true)}
          >
            Compare Selected ({compareIds.length}/3)
          </button>
        )}
      </div>

      {/* Shop Layout */}
      <div className="shop-layout">

        {/* LEFT SIDEBAR */}
        <aside className="shop-sidebar">

          <div className="shop-sidebar-heading">
            <h3>Filters</h3>
            <span>{activeFilters} Active</span>
          </div>

          {/* Category */}
          <div className="shop-filter-group">
            <h4>Categories</h4>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="shop-filter-select"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Categories" : c}
                </option>
              ))}
            </select>
          </div>

          {/* Price */}
          <div className="shop-filter-group">
            <h4>Price Range</h4>

            <div className="shop-price-display">
              <span>Maximum Price</span>
              <strong>
                Rs. {Number(maxPrice).toLocaleString()}
              </strong>
            </div>

            <input
              type="range"
              min="500"
              max="10000"
              step="500"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="shop-price-range"
            />

            <div className="shop-price-labels">
              <span>Rs. 500</span>
              <span>Rs. 10,000</span>
            </div>
          </div>

          {/* Rating */}
          <div className="shop-filter-group">
            <h4>Customer Rating</h4>

            <div className="shop-rating-options">
              {[
                { value: 0, label: "All Ratings" },
                { value: 4, label: "4 Stars & Above" },
                { value: 4.5, label: "4.5 Stars & Above" },
              ].map((rating) => (
                <label
                  key={rating.value}
                  className="shop-radio-option"
                >
                  <input
                    type="radio"
                    name="rating"
                    value={rating.value}
                    checked={minRating === rating.value}
                    onChange={() => setMinRating(rating.value)}
                  />
                  <span>{rating.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="shop-filter-actions">
            <button
              className="btn-primary shop-apply-btn"
              onClick={applyFilters}
            >
              Apply Filters
            </button>

            <button
              className="shop-reset-btn"
              onClick={resetFilters}
            >
              Reset All
            </button>
          </div>

        </aside>

        {/* RIGHT PRODUCTS */}
        <section className="shop-products">

          {/* Search and Sorting */}
          <div className="shop-toolbar">

            <div className="shop-search-wrapper">
              <input
                type="text"
                placeholder="Search products..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="shop-sort-select"
            >
              <option value="default">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popularity">Most Popular</option>
            </select>

          </div>

          {/* Results Heading */}
          <div className="shop-results-heading">
            <h3>All Products</h3>
            <span>{filteredProducts.length} Products Found</span>
          </div>

          {/* Product Grid */}
          {paginated.length === 0 ? (
            <div className="empty-state">
              <h3>No Products Found</h3>
              <p>Try changing your search or filter options.</p>

              <button
                className="btn-primary"
                onClick={resetFilters}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="product-grid">
                {paginated.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Prev
                  </button>

                  <span>
                    Page {page} of {totalPages}
                  </span>

                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}

        </section>
      </div>

    </main>
  );
}
