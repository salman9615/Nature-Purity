import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => setProducts(data.products || []))
      .catch(err => console.error("Error fetching products:", err));
  }, []);

  return (
    <div className="bg-amber-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[280px] sm:h-[380px] lg:h-[460px] bg-gradient-to-r from-amber-100 via-orange-100 to-amber-100 flex items-center justify-center overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-48 h-48 bg-amber-200 rounded-full opacity-30 blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-64 h-64 bg-green-200 rounded-full opacity-30 blur-3xl"></div>
        </div>

        <div className="text-center px-4 z-10 animate-[fadeInUp_0.9s_ease-out_forwards]">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-[#2d5016] mb-4 font-poppins">
            <span className="bg-gradient-to-r from-[#2d5016] via-amber-500 to-[#4a7c2c] bg-clip-text text-transparent bg-[length:200%] animate-pulse">
              Welcome to Nature & Purity
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-700 mb-6">100% Natural • Lab Tested • Direct from Source</p>
          <Link
            to="/products"
            className="inline-block bg-amber-400 hover:bg-amber-500 text-white font-bold py-3 px-10 rounded-full transition-all transform hover:scale-105 shadow-lg relative overflow-hidden group"
          >
            <span className="relative z-10">Shop Now</span>
            <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity rounded-full"></span>
          </Link>
        </div>
      </section>

      {/* Benefits Bar */}
      <section className="bg-white py-6 shadow-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            {[
              { icon: 'fa-truck', title: 'Free Delivery', sub: 'On orders above Rs 999' },
              { icon: 'fa-certificate', title: '100% Authentic', sub: 'Lab tested products' },
              { icon: 'fa-shield-alt', title: 'Secure Payment', sub: 'Safe & encrypted' },
              { icon: 'fa-headset', title: '24/7 Support', sub: 'Always here to help' },
            ].map((b, i) => (
              <div key={i} className="flex flex-col items-center" style={{ animationDelay: `${i * 100}ms` }}>
                <i className={`fas ${b.icon} text-3xl text-amber-400 mb-2 animate-bounce`} style={{ animationDelay: `${i * 200}ms` }}></i>
                <h3 className="font-bold text-sm">{b.title}</h3>
                <p className="text-xs text-gray-600">{b.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <main className="py-10 sm:py-14 px-2 sm:px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-[#2d5016] mb-8 text-center font-poppins">
            Shop by <span className="text-amber-500">Category</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} delay={i * 80} />
            ))}
          </div>
        </div>

        {/* Why Choose Us Banner */}
        <div className="max-w-7xl mx-auto mt-14">
          <div className="bg-gradient-to-r from-[#2d5016] to-[#4a7c2c] text-white rounded-2xl p-8 sm:p-12 text-center shadow-2xl">
            <h2 className="text-3xl sm:text-4xl font-bold mb-2 font-poppins">Why Choose Nature & Purity?</h2>
            <p className="text-gray-300 mb-8 text-sm">Committed to quality, authenticity, and your health</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { icon: 'fa-mountain', title: 'Sourced from Himalayas', desc: 'Authentic Shilajit from pristine mountain ranges' },
                { icon: 'fa-microscope', title: 'Lab Certified', desc: 'Every batch tested for purity & quality' },
                { icon: 'fa-users', title: '50,000+ Happy Customers', desc: 'Trusted by health-conscious families' },
              ].map((item, i) => (
                <div key={i} className="flex flex-col items-center">
                  <i className={`fas ${item.icon} text-4xl mb-3 text-amber-400`}></i>
                  <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-200">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
