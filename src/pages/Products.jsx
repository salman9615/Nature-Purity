import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';

const PRICE_RANGES = [
  { label: 'All Prices', min: 0, max: Infinity },
  { label: 'Under Rs 500', min: 0, max: 500 },
  { label: 'Rs 500 – Rs 1,000', min: 500, max: 1000 },
  { label: 'Rs 1,000 – Rs 2,000', min: 1000, max: 2000 },
  { label: 'Above Rs 2,000', min: 2000, max: Infinity },
];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [searchParams] = useSearchParams();
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [priceRange, setPriceRange] = useState(0);
  const [sort, setSort] = useState('default');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const searchQuery = searchParams.get('search') || '';
  const urlCategory = searchParams.get('category') || '';

  useEffect(() => {
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => {
        const productsData = data.products || [];
        setProducts(productsData);
        const uniqueCategories = ['All', ...new Set(productsData.map(p => p.category))];
        setCategories(uniqueCategories);
      })
      .catch(err => console.error("Error fetching products:", err));
  }, []);

  useEffect(() => {
    if (urlCategory) setSelectedCategories([urlCategory]);
  }, [urlCategory]);

  const toggleCategory = (cat) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const filtered = useMemo(() => {
    let list = [...products];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    if (selectedCategories.length > 0) {
      list = list.filter(p => selectedCategories.includes(p.category));
    }
    const range = PRICE_RANGES[priceRange];
    list = list.filter(p => p.price >= range.min && p.price <= range.max);
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [searchQuery, selectedCategories, priceRange, sort]);

  const Sidebar = () => (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold mb-4 text-[#2d5016] font-poppins">Filters</h2>

      {/* Category */}
      <div className="mb-6">
        <h3 className="font-bold mb-3 text-sm text-gray-700 uppercase tracking-wide">Category</h3>
        <div className="space-y-2">
          {categories.filter(c => c !== 'All').map(cat => (
            <label key={cat} className="flex items-center text-sm cursor-pointer hover:text-[#2d5016] transition-colors">
              <input
                type="checkbox"
                className="mr-2 accent-amber-400 w-4 h-4"
                checked={selectedCategories.includes(cat)}
                onChange={() => toggleCategory(cat)}
              />
              <span>{cat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="mb-6">
        <h3 className="font-bold mb-3 text-sm text-gray-700 uppercase tracking-wide">Price Range</h3>
        <div className="space-y-2">
          {PRICE_RANGES.map((range, i) => (
            <label key={i} className="flex items-center text-sm cursor-pointer hover:text-[#2d5016] transition-colors">
              <input
                type="radio"
                name="price"
                className="mr-2 accent-amber-400 w-4 h-4"
                checked={priceRange === i}
                onChange={() => setPriceRange(i)}
              />
              <span>{range.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Clear */}
      <button
        onClick={() => { setSelectedCategories([]); setPriceRange(0); setSort('default'); }}
        className="w-full py-2 border-2 border-[#2d5016] text-[#2d5016] hover:bg-[#2d5016] hover:text-white rounded-md text-sm font-semibold transition-colors"
      >
        Clear Filters
      </button>
    </div>
  );

  return (
    <div className="bg-amber-50 min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-white px-4 py-3 text-sm shadow-sm">
        <div className="max-w-7xl mx-auto">
          <a href="/" className="text-amber-500 hover:text-amber-600">Home</a>
          <span className="mx-2 text-gray-400">›</span>
          <span className="text-gray-700">All Products</span>
          {searchQuery && <><span className="mx-2 text-gray-400">›</span><span className="text-gray-700">"{searchQuery}"</span></>}
        </div>
      </div>

      <main className="max-w-7xl mx-auto py-6 px-2 sm:px-4">
        <h1 className="text-3xl font-bold text-[#2d5016] mb-6 font-poppins">
          <span className="bg-gradient-to-r from-[#2d5016] via-amber-500 to-[#4a7c2c] bg-clip-text text-transparent">
            {searchQuery ? `Results for "${searchQuery}"` : 'Browse Our Products'}
          </span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar – desktop */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-20">
              <Sidebar />
            </div>
          </aside>

          {/* Products area */}
          <div className="lg:col-span-3">
            {/* Toolbar */}
            <div className="bg-white p-4 mb-4 rounded-lg shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center gap-3">
                {/* Mobile filter toggle */}
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden flex items-center gap-2 px-3 py-2 border-2 border-[#2d5016] text-[#2d5016] rounded-md text-sm font-semibold"
                >
                  <i className="fas fa-filter"></i> Filters
                </button>
                <p className="text-sm text-gray-600">
                  Showing <span className="font-bold">{filtered.length}</span> product{filtered.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Sort by:</label>
                <select
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  <option value="default">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Best Rated</option>
                </select>
              </div>
            </div>

            {/* Mobile sidebar */}
            {sidebarOpen && (
              <div className="lg:hidden mb-4">
                <Sidebar />
              </div>
            )}

            {/* Grid */}
            {filtered.length === 0 ? (
              <div className="bg-white rounded-lg p-12 text-center shadow-sm">
                <i className="fas fa-search text-5xl text-gray-300 mb-4"></i>
                <h3 className="text-xl font-bold text-gray-500 mb-2">No products found</h3>
                <p className="text-gray-400">Try adjusting your filters or search term</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((product, i) => (
                  <ProductCard key={product.id} product={product} delay={i * 60} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
