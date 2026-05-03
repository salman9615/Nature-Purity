import React, { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    id: '', name: '', slug: '', category: '', description: '', 
    price: '', originalPrice: '', image: '', inStock: true, discount: '', weight: '', rating: 5, reviews: 0
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const res = await fetch('http://localhost:5000/api/products');
    const data = await res.json();
    setProducts(data.products || []);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isEditing 
      ? `http://localhost:5000/api/products/${form.id}` 
      : 'http://localhost:5000/api/products';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      fetchProducts();
      setForm({
        id: '', name: '', slug: '', category: '', description: '', 
        price: '', originalPrice: '', image: '', inStock: true, discount: '', weight: '', rating: 5, reviews: 0
      });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (product) => {
    setForm(product);
    setIsEditing(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await fetch(`http://localhost:5000/api/products/${id}`, { method: 'DELETE' });
        fetchProducts();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="bg-amber-50 min-h-screen py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-[#2d5016] mb-8 text-center font-poppins">
          Admin Dashboard (CRUD)
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Form */}
          <div className="bg-white p-6 rounded-2xl shadow-md h-fit">
            <h2 className="text-xl font-bold text-[#2d5016] mb-4">
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input type="text" name="name" value={form.name} onChange={handleInputChange} required className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Slug (URL friendly)</label>
                <input type="text" name="slug" value={form.slug} onChange={handleInputChange} required className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <input type="text" name="category" value={form.category} onChange={handleInputChange} required className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Price (Rs)</label>
                <input type="number" name="price" value={form.price} onChange={handleInputChange} required className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Original Price (Rs)</label>
                <input type="number" name="originalPrice" value={form.originalPrice} onChange={handleInputChange} required className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea name="description" value={form.description} onChange={handleInputChange} required className="w-full border p-2 rounded"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Image Path (/images/...)</label>
                <input type="text" name="image" value={form.image} onChange={handleInputChange} required className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Weight</label>
                <input type="text" name="weight" value={form.weight} onChange={handleInputChange} required className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Discount %</label>
                <input type="number" name="discount" value={form.discount} onChange={handleInputChange} required className="w-full border p-2 rounded" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" name="inStock" checked={form.inStock} onChange={handleInputChange} className="w-4 h-4" />
                <label className="text-sm font-medium">In Stock</label>
              </div>
              <button type="submit" className="w-full bg-[#2d5016] text-white py-2 rounded font-bold hover:bg-[#4a7c2c]">
                {isEditing ? 'Update Product' : 'Add Product'}
              </button>
              {isEditing && (
                <button type="button" onClick={() => { setIsEditing(false); setForm({id:'', name:'', slug:'', category:'', description:'', price:'', originalPrice:'', image:'', inStock:true, discount:'', weight:'', rating:5, reviews:0}); }} className="w-full mt-2 bg-gray-300 text-gray-800 py-2 rounded font-bold hover:bg-gray-400">
                  Cancel Edit
                </button>
              )}
            </form>
          </div>

          {/* Product List */}
          <div className="md:col-span-2 bg-white p-6 rounded-2xl shadow-md overflow-x-auto">
            <h2 className="text-xl font-bold text-[#2d5016] mb-4">Product List</h2>
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="py-3 px-2">ID</th>
                  <th className="py-3 px-2">Name</th>
                  <th className="py-3 px-2">Price</th>
                  <th className="py-3 px-2">Stock</th>
                  <th className="py-3 px-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-2 text-sm">{p.id}</td>
                    <td className="py-3 px-2 font-medium">{p.name}</td>
                    <td className="py-3 px-2">Rs {p.price}</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 rounded text-xs ${p.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {p.inStock ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="py-3 px-2 space-x-2">
                      <button onClick={() => handleEdit(p)} className="text-blue-500 hover:text-blue-700 font-bold text-sm">Edit</button>
                      <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700 font-bold text-sm">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
