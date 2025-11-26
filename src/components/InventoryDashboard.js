import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

const InventoryDashboard = ({ user, onLogout }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [outOfStockItems, setOutOfStockItems] = useState([]);
  const [stats, setStats] = useState({
    totalItems: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    totalValue: 0
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    setLoading(true);
    const result = await api.getMenu();
    
    if (result.success) {
      const items = result.menuItems || [];
      setMenuItems(items);
      
      const lowStock = items.filter(item => item.stock < 10 && item.stock > 0);
      const outOfStock = items.filter(item => item.stock === 0);
      
      // REAL CALCULATION - No hardcoded values
      const totalValue = items.reduce((sum, item) => sum + (item.price * item.stock), 0);
      
      setLowStockItems(lowStock);
      setOutOfStockItems(outOfStock);
      setStats({
        totalItems: items.length,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
        totalValue: totalValue
      });
    } else {
      setMessage('❌ Failed to load inventory');
    }
    setLoading(false);
  };

  const updateStock = async (itemId, newStock) => {
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;

    const result = await api.updateMenuItem({
      ...item,
      stock: parseInt(newStock)
    });

    if (result.success) {
      setMessage('✅ Stock updated successfully!');
      loadInventory(); // Reload to get fresh data
    } else {
      setMessage(`❌ ${result.error}`);
    }
  };

  const quickStockUpdate = async (itemId, change) => {
    const item = menuItems.find(i => i.id === itemId);
    if (item) {
      const newStock = Math.max(0, item.stock + change);
      await updateStock(itemId, newStock);
    }
  };

  const clearMessage = () => {
    setMessage('');
  };

  useEffect(() => {
    if (message) {
      const timer = setTimeout(clearMessage, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="min-h-screen moving-gradient-inventory">
      {/* Header */}
      <div className="liquid-glass rounded-3xl m-6 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-white">📦 Inventory Management</h1>
            <p className="text-white/80 text-lg">Welcome, {user.name}</p>
          </div>
          <button
            onClick={onLogout}
            className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white rounded-2xl backdrop-blur-sm border border-white/30 font-semibold"
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Stats Grid - ALL REAL DATA FROM BACKEND */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-6 mb-6">
        <div className="iphone-card p-6 text-center">
          <div className="text-3xl mb-2">📊</div>
          <div className="text-2xl font-bold text-gray-800">{stats.totalItems}</div>
          <div className="text-gray-600">Total Items</div>
        </div>
        <div className="iphone-card p-6 text-center">
          <div className="text-3xl mb-2">⚠️</div>
          <div className="text-2xl font-bold text-gray-800">{stats.lowStockCount}</div>
          <div className="text-gray-600">Low Stock</div>
        </div>
        <div className="iphone-card p-6 text-center">
          <div className="text-3xl mb-2">❌</div>
          <div className="text-2xl font-bold text-gray-800">{stats.outOfStockCount}</div>
          <div className="text-gray-600">Out of Stock</div>
        </div>
        <div className="iphone-card p-6 text-center">
          <div className="text-3xl mb-2">💰</div>
          <div className="text-2xl font-bold text-gray-800">₹{stats.totalValue.toFixed(2)}</div>
          <div className="text-gray-600">Total Inventory Value</div>
        </div>
      </div>

      {/* Message Alert */}
      {message && (
        <div className="mx-6 mb-6">
          <div className={`p-4 rounded-2xl text-center font-semibold ${
            message.includes('✅') 
              ? 'bg-green-500/20 text-green-200 border border-green-500/30' 
              : 'bg-red-500/20 text-red-200 border border-red-500/30'
          }`}>
            {message}
          </div>
        </div>
      )}

      {/* Alerts Section - REAL STOCK ALERTS */}
      {(lowStockItems.length > 0 || outOfStockItems.length > 0) && (
        <div className="px-6 mb-6">
          <div className="liquid-glass rounded-3xl p-6">
            <h2 className="text-2xl font-bold text-white mb-4">🚨 Stock Alerts</h2>
            
            {outOfStockItems.length > 0 && (
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-red-200 mb-2">❌ Out of Stock</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {outOfStockItems.map(item => (
                    <div key={item.id} className="bg-red-500/20 border border-red-500/30 rounded-xl p-3">
                      <div className="font-medium text-white">{item.name}</div>
                      <div className="text-red-200 text-sm">Stock: 0</div>
                      <div className="text-red-200 text-sm">Price: ₹{item.price}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {lowStockItems.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-yellow-200 mb-2">⚠️ Low Stock</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {lowStockItems.map(item => (
                    <div key={item.id} className="bg-yellow-500/20 border border-yellow-500/30 rounded-xl p-3">
                      <div className="font-medium text-white">{item.name}</div>
                      <div className="text-yellow-200 text-sm">Stock: {item.stock}</div>
                      <div className="text-yellow-200 text-sm">Price: ₹{item.price}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Inventory Table - REAL DATA FROM CSV */}
      <div className="px-6 pb-6">
        <div className="iphone-card p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📋 Inventory Overview</h2>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading inventory from backend...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Item Name</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Category</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Price</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Current Stock</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Item Value</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map((item) => {
                    const itemValue = item.price * item.stock;
                    return (
                      <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-4">
                          <div className="font-medium text-gray-800">{item.name}</div>
                          <div className="text-sm text-gray-500">{item.description}</div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-semibold text-gray-800">₹{item.price}</td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              value={item.stock}
                              onChange={(e) => updateStock(item.id, e.target.value)}
                              className="w-20 px-3 py-2 border border-gray-300 rounded-xl text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                              min="0"
                            />
                            <div className="flex space-x-1">
                              <button
                                onClick={() => quickStockUpdate(item.id, 10)}
                                className="w-8 h-8 bg-green-500 hover:bg-green-600 text-white rounded-lg flex items-center justify-center text-lg"
                                title="Add 10"
                              >
                                +10
                              </button>
                              <button
                                onClick={() => quickStockUpdate(item.id, -1)}
                                className="w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-lg flex items-center justify-center text-lg"
                                title="Remove 1"
                              >
                                -1
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-semibold text-green-600">
                          ₹{itemValue.toFixed(2)}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            item.stock === 0 
                              ? 'bg-red-100 text-red-800'
                              : item.stock < 5
                              ? 'bg-red-100 text-red-800'
                              : item.stock < 10
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {item.stock === 0 ? 'Out of Stock' : 
                             item.stock < 5 ? 'Critical' :
                             item.stock < 10 ? 'Low Stock' : 'In Stock'}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => quickStockUpdate(item.id, 5)}
                              className="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-xl text-sm font-semibold"
                            >
                              +5
                            </button>
                            <button
                              onClick={() => quickStockUpdate(item.id, -5)}
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-xl text-sm font-semibold"
                            >
                              -5
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {menuItems.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📦</div>
                  <p className="text-gray-500 text-lg">No inventory items found.</p>
                  <p className="text-gray-400">Items will appear here once added to the menu via Admin panel.</p>
                  <div className="mt-4 space-y-2">
                    <p className="text-sm text-gray-500">Make sure:</p>
                    <ul className="text-sm text-gray-400 space-y-1">
                      <li>✅ Backend server is running on port 8080</li>
                      <li>✅ menu.csv file exists in backend data folder</li>
                      <li>✅ Admin has added menu items</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Inventory Summary */}
          {menuItems.length > 0 && (
            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">📊 Inventory Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-gray-700">Total Items</div>
                  <div className="text-blue-600 font-bold">{stats.totalItems}</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-700">In Stock</div>
                  <div className="text-green-600 font-bold">
                    {stats.totalItems - stats.lowStockCount - stats.outOfStockCount}
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-700">Low Stock</div>
                  <div className="text-yellow-600 font-bold">{stats.lowStockCount}</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-700">Out of Stock</div>
                  <div className="text-red-600 font-bold">{stats.outOfStockCount}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryDashboard;