import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { slug } = useParams();
  const { dispatch } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);

  useEffect(() => {
    fetch(`http://localhost:5000/api/products/${slug}`)
      .then(res => res.json())
      .then(data => setProduct(data.product || null))
      .catch(err => console.error(err));
      
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => {
        // filter related products once product is loaded
        setRelated(data.products || []);
      })
      .catch(err => console.error(err));
  }, [slug]);

  const relatedProducts = related.filter(p => p.id !== product?.id && p.category === product?.category).slice(0, 3);

  if (!product) {
    return (
      <div className="bg-amber-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-search text-6xl text-gray-300 mb-4"></i>
          <h2 className="text-2xl font-bold text-gray-500">Product not found</h2>
          <Link to="/products" className="mt-4 inline-block text-amber-500 hover:underline">← Back to Products</Link>
        </div>
      </div>
    );
  }

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) dispatch({ type: 'ADD_ITEM', payload: product });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const stars = Array.from({ length: 5 }, (_, i) => (
    <i key={i} className={`fas fa-star ${i < Math.floor(product.rating) ? 'text-amber-400' : 'text-gray-300'}`}></i>
  ));

  return (
    <div className="bg-amber-50 min-h-screen py-6 px-2 sm:px-4">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="text-sm mb-6 text-gray-500">
          <Link to="/" className="hover:text-amber-500">Home</Link>
          <span className="mx-2">›</span>
          <Link to="/products" className="hover:text-amber-500">Products</Link>
          <span className="mx-2">›</span>
          <span className="text-gray-700">{product.name}</span>
        </div>

        <div className="bg-white rounded-2xl shadow-md overflow-hidden mb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
            {/* Image */}
            <div className="relative h-72 md:h-auto overflow-hidden">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              {product.badge && (
                <span className="absolute top-4 left-4 bg-amber-400 text-white text-sm font-bold px-3 py-1 rounded-full">
                  {product.badge}
                </span>
              )}
              {product.discount > 0 && (
                <span className="absolute top-4 right-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                  -{product.discount}% OFF
                </span>
              )}
            </div>

            {/* Details */}
            <div className="p-8 flex flex-col justify-between">
              <div>
                <p className="text-sm text-[#4a7c2c] font-semibold mb-1 uppercase tracking-wide">{product.category}</p>
                <h1 className="text-3xl font-bold text-[#2d5016] mb-3 font-poppins">{product.name}</h1>

                <div className="flex items-center gap-2 mb-4">
                  <div className="flex gap-0.5">{stars}</div>
                  <span className="text-sm text-gray-600">{product.rating} ({product.reviews} reviews)</span>
                </div>

                <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>

                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-3xl font-bold text-[#2d5016]">Rs {product.price.toLocaleString()}</span>
                  {product.originalPrice > product.price && (
                    <span className="text-lg text-gray-400 line-through">Rs {product.originalPrice.toLocaleString()}</span>
                  )}
                  <span className="text-sm text-green-600 font-semibold">You save Rs {(product.originalPrice - product.price).toLocaleString()}</span>
                </div>

                <div className="flex items-center gap-2 mb-6 text-sm">
                  <i className={`fas fa-circle text-xs ${product.inStock ? 'text-green-500' : 'text-red-500'}`}></i>
                  <span className={product.inStock ? 'text-green-600 font-semibold' : 'text-red-500 font-semibold'}>
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                  <span className="text-gray-400 ml-2">• Weight: {product.weight}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-600">Qty:</span>
                  <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
                    <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-9 h-9 bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold">−</button>
                    <span className="w-12 text-center font-semibold">{qty}</span>
                    <button onClick={() => setQty(q => q + 1)} className="w-9 h-9 bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold">+</button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAdd}
                    disabled={!product.inStock}
                    className={`flex-1 ${added ? 'bg-green-500' : 'bg-amber-400 hover:bg-amber-500'} text-white font-bold py-3 rounded-xl transition-all transform hover:scale-105 shadow-md`}
                  >
                    {added ? '✓ Added to Cart!' : 'Add to Cart'}
                  </button>
                  <Link to="/cart" className="px-5 py-3 border-2 border-[#2d5016] text-[#2d5016] hover:bg-[#2d5016] hover:text-white rounded-xl font-bold transition-all">
                    Cart
                  </Link>
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500 pt-2">
                  <span><i className="fas fa-shield-alt text-green-500 mr-1"></i> Secure checkout</span>
                  <span><i className="fas fa-truck text-green-500 mr-1"></i> Free shipping on Rs 999+</span>
                  <span><i className="fas fa-undo text-green-500 mr-1"></i> 7-day returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-[#2d5016] mb-6 font-poppins">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
