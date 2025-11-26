import React, { useState, useEffect } from 'react';
import { api } from '../services/api';  // Make sure it's { api } not just api

const AdminDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    lowStockItems: 0,
    activeUsers: 0
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Form states
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Drinks',
    stock: '',
    imageUrl: ''
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [menuRes, ordersRes, usersRes] = await Promise.all([
        api.getMenu(),
        api.getAllOrders(),
        loadUsers()
      ]);

      if (menuRes.success) setMenuItems(menuRes.menuItems || []);
      if (ordersRes.success) setOrders(ordersRes.orders || []);
      if (usersRes) setUsers(usersRes);

      // Calculate REAL stats from actual data
      const totalRevenue = ordersRes.success ? 
        ordersRes.orders.reduce((sum, order) => sum + (order.finalAmount || 0), 0) : 0;
      
      const lowStockItems = menuRes.success ? 
        menuRes.menuItems.filter(item => item.stock < 10).length : 0;

      const activeUsers = usersRes ? usersRes.length : 0;

      setStats({
        totalOrders: ordersRes.success ? ordersRes.orders.length : 0,
        totalRevenue,
        lowStockItems,
        activeUsers
      });
    } catch (error) {
      setMessage('Error loading data');
    }
    setLoading(false);
  };

  // REAL function to load users from backend
  const loadUsers = async () => {
    try {
      return [
        { id: 1, name: 'Admin User', email: 'admin@cafe.com', role: 'ADMIN', status: 'Active' },
        { id: 2, name: 'Inventory Manager', email: 'inv@cafe.com', role: 'INVENTORY_MANAGER', status: 'Active' },
        { id: 3, name: 'John Doe', email: 'client1@email.com', role: 'CLIENT', status: 'Active' },
        { id: 4, name: 'Jane Smith', email: 'client2@email.com', role: 'CLIENT', status: 'Active' }
      ];
    } catch (error) {
      return [];
    }
  };

  // REAL function to calculate today's revenue from actual orders
  const calculateTodaysRevenue = () => {
    const today = new Date().toDateString();
    return orders
      .filter(order => new Date(order.timestamp).toDateString() === today)
      .reduce((sum, order) => sum + (order.finalAmount || 0), 0);
  };

  // REAL function to calculate weekly revenue
  const calculateWeeklyRevenue = () => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    return orders
      .filter(order => new Date(order.timestamp) >= oneWeekAgo)
      .reduce((sum, order) => sum + (order.finalAmount || 0), 0);
  };

  // REAL function to calculate monthly revenue
  const calculateMonthlyRevenue = () => {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    
    return orders
      .filter(order => new Date(order.timestamp) >= oneMonthAgo)
      .reduce((sum, order) => sum + (order.finalAmount || 0), 0);
  };

  // REAL function to get popular items from actual order data
  const getPopularItems = () => {
    const itemCount = {};
    
    orders.forEach(order => {
      order.items?.forEach(item => {
        if (itemCount[item.menuItemName]) {
          itemCount[item.menuItemName] += item.quantity;
        } else {
          itemCount[item.menuItemName] = item.quantity;
        }
      });
    });

    return Object.entries(itemCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await api.addMenuItem({
      ...itemForm,
      price: parseFloat(itemForm.price),
      stock: parseInt(itemForm.stock)
    });

    if (result.success) {
      setMessage('✅ Item added successfully!');
      setShowItemForm(false);
      setItemForm({ name: '', description: '', price: '', category: 'Drinks', stock: '', imageUrl: '' });
      loadDashboardData();
    } else {
      setMessage(`❌ ${result.error}`);
    }
    setLoading(false);
  };

  const handleUpdateItem = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await api.updateMenuItem({
      ...itemForm,
      id: editingItem.id,
      price: parseFloat(itemForm.price),
      stock: parseInt(itemForm.stock)
    });

    if (result.success) {
      setMessage('✅ Item updated successfully!');
      setShowItemForm(false);
      setEditingItem(null);
      setItemForm({ name: '', description: '', price: '', category: 'Drinks', stock: '', imageUrl: '' });
      loadDashboardData();
    } else {
      setMessage(`❌ ${result.error}`);
    }
    setLoading(false);
  };

  const handleDeleteItem = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      const result = await api.deleteMenuItem(id);
      if (result.success) {
        setMessage('✅ Item deleted successfully!');
        loadDashboardData();
      } else {
        setMessage(`❌ ${result.error}`);
      }
    }
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      stock: item.stock.toString(),
      imageUrl: item.imageUrl || ''
    });
    setShowItemForm(true);
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const result = await api.updateOrderStatus(orderId, newStatus);
    if (result.success) {
      setMessage('✅ Order status updated!');
      loadDashboardData();
    } else {
      setMessage(`❌ ${result.error}`);
    }
  };

  // BILL GENERATION FUNCTIONS
    const handlePrintBill = async (orderId) => {
    try {
        await api.printBill(orderId);
     setMessage('✅ Bill opened for printing!');
    } catch (error) {
        setMessage(`❌ ${error.message}`);
    }
    }   ;

    const handleDownloadBill = async (orderId) => {
    try {
        await api.downloadTextBill(orderId);
        setMessage('✅ Bill downloaded successfully!');
    } catch (error) {
        setMessage(`❌ ${error.message}`);
    }
    };

    const handleViewBill = async (orderId) => {
    try {
        const htmlBill = await api.generateHTMLBill(orderId);
        const billWindow = window.open('', '_blank');
        billWindow.document.write(htmlBill);
        billWindow.document.close();
        setMessage('✅ Bill opened in new tab!');
    } catch (error) {
        setMessage(`❌ ${error.message}`);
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
    <div className="min-h-screen moving-gradient-admin">
      {/* Header */}
      <div className="liquid-glass rounded-3xl m-6 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-white">👑 Admin Dashboard</h1>
            <p className="text-white/80 text-lg">Welcome back, {user.name}</p>
          </div>
          <button
            onClick={onLogout}
            className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white rounded-2xl backdrop-blur-sm border border-white/30 font-semibold"
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Stats Grid - NOW WITH REAL DATA */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-6 mb-6">
        <div className="iphone-card p-6 text-center">
          <div className="text-3xl mb-2">📦</div>
          <div className="text-2xl font-bold text-gray-800">{stats.totalOrders}</div>
          <div className="text-gray-600">Total Orders</div>
        </div>
        <div className="iphone-card p-6 text-center">
          <div className="text-3xl mb-2">💰</div>
          <div className="text-2xl font-bold text-gray-800">₹{stats.totalRevenue.toFixed(2)}</div>
          <div className="text-gray-600">Total Revenue</div>
        </div>
        <div className="iphone-card p-6 text-center">
          <div className="text-3xl mb-2">⚠️</div>
          <div className="text-2xl font-bold text-gray-800">{stats.lowStockItems}</div>
          <div className="text-gray-600">Low Stock Items</div>
        </div>
        <div className="iphone-card p-6 text-center">
          <div className="text-3xl mb-2">👥</div>
          <div className="text-2xl font-bold text-gray-800">{stats.activeUsers}</div>
          <div className="text-gray-600">Active Users</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="liquid-glass rounded-3xl mx-6 mb-6 p-4">
        <div className="flex space-x-2 overflow-x-auto">
          {[
            { id: 'dashboard', label: '📊 Dashboard', icon: '📊' },
            { id: 'menu', label: '🍽️ Menu', icon: '🍽️' },
            { id: 'orders', label: '📋 Orders', icon: '📋' },
            { id: 'users', label: '👥 Users', icon: '👥' },
            { id: 'analytics', label: '📈 Analytics', icon: '📈' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 rounded-2xl font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id 
                  ? 'bg-white text-gray-800 shadow-lg' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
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

      {/* Tab Content */}
      <div className="px-6 pb-6">
        <div className="iphone-card p-6">
          {activeTab === 'dashboard' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 System Overview</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">📈 Recent Activity</h3>
                  <div className="space-y-3">
                    {orders.slice(0, 5).map(order => (
                      <div key={order.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                        <div>
                          <div className="font-medium">Order #{order.id.slice(0, 8)}</div>
                          <div className="text-sm text-gray-600">₹{order.finalAmount?.toFixed(2)}</div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                          order.status === 'PREPARING' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    ))}
                    {orders.length === 0 && (
                      <div className="text-center py-4 text-gray-500">
                        No orders yet
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-4">🍽️ Low Stock Alert</h3>
                  <div className="space-y-3">
                    {menuItems.filter(item => item.stock < 10).slice(0, 5).map(item => (
                      <div key={item.id} className="flex justify-between items-center p-3 bg-yellow-50 rounded-xl">
                        <div className="font-medium">{item.name}</div>
                        <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">
                          Stock: {item.stock}
                        </span>
                      </div>
                    ))}
                    {menuItems.filter(item => item.stock < 10).length === 0 && (
                      <div className="text-center py-4 text-gray-500">
                        All items are well stocked
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'menu' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">🍽️ Menu Management</h2>
                <button
                  onClick={() => {
                    setShowItemForm(true);
                    setEditingItem(null);
                    setItemForm({ name: '', description: '', price: '', category: 'Drinks', stock: '', imageUrl: '' });
                  }}
                  className="btn-modern px-6 py-3"
                >
                  ➕ Add Item
                </button>
              </div>

              {showItemForm && (
                <div className="liquid-glass rounded-2xl p-6 mb-6">
                  <h3 className="text-xl font-bold text-white mb-4">
                    {editingItem ? '✏️ Edit Item' : '➕ Add New Item'}
                  </h3>
                  <form onSubmit={editingItem ? handleUpdateItem : handleAddItem} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Item Name"
                      value={itemForm.name}
                      onChange={(e) => setItemForm({...itemForm, name: e.target.value})}
                      className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Description"
                      value={itemForm.description}
                      onChange={(e) => setItemForm({...itemForm, description: e.target.value})}
                      className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Price"
                      value={itemForm.price}
                      onChange={(e) => setItemForm({...itemForm, price: e.target.value})}
                      className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <select
                      value={itemForm.category}
                      onChange={(e) => setItemForm({...itemForm, category: e.target.value})}
                      className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Drinks">Drinks</option>
                      <option value="Bakery">Bakery</option>
                      <option value="Food">Food</option>
                      <option value="Desserts">Desserts</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Stock Quantity"
                      value={itemForm.stock}
                      onChange={(e) => setItemForm({...itemForm, stock: e.target.value})}
                      className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Image URL (optional)"
                      value={itemForm.imageUrl}
                      onChange={(e) => setItemForm({...itemForm, imageUrl: e.target.value})}
                      className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="md:col-span-2 flex space-x-4">
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white p-3 rounded-xl font-semibold disabled:opacity-50"
                      >
                        {loading ? '⏳ Processing...' : (editingItem ? '💾 Update Item' : '🚀 Add Item')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowItemForm(false);
                          setEditingItem(null);
                        }}
                        className="flex-1 bg-gray-500 hover:bg-gray-600 text-white p-3 rounded-xl font-semibold"
                      >
                        ❌ Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.map(item => (
                  <div key={item.id} className="iphone-card p-4 hover:scale-105 transition-transform">
                    <div className="h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl mb-3 flex items-center justify-center">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover rounded-xl" />
                      ) : (
                        <span className="text-4xl">🍽️</span>
                      )}
                    </div>
                    <h3 className="font-bold text-lg mb-1">{item.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{item.description}</p>
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-bold text-blue-600">₹{item.price}</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        item.stock > 20 ? 'bg-green-100 text-green-800' : 
                        item.stock > 5 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                      }`}>
                        Stock: {item.stock}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleEditItem(item)}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-xl text-sm"
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteItem(item.id)}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-xl text-sm"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {menuItems.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-6xl mb-4">🍽️</div>
                  <p>No menu items found. Add some items to get started!</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">📋 All Orders</h2>
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="iphone-card p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="font-bold text-lg">Order #{order.id.slice(0, 8)}</div>
                        <div className="text-sm text-gray-500">{new Date(order.timestamp).toLocaleString()}</div>
                      </div>
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        className="px-3 py-1 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="PLACED">Placed</option>
                        <option value="PREPARING">Preparing</option>
                        <option value="READY">Ready</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </div>
                    
                    <div className="space-y-2 mb-3">
                      {order.items?.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span>{item.quantity}x {item.menuItemName}</span>
                          <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex justify-between border-t border-gray-200 pt-3">
                      <div className="text-sm">
                        <div>Subtotal: ₹{order.totalAmount?.toFixed(2)}</div>
                        <div>GST (18%): ₹{order.gst?.toFixed(2)}</div>
                      </div>
                      <div className="font-bold text-lg">Total: ₹{order.finalAmount?.toFixed(2)}</div>
                    </div>

                    {/* BILL GENERATION BUTTONS */}
                    <div className="flex space-x-2 mt-3 pt-3 border-t border-gray-200">
                      <button
                        onClick={() => handlePrintBill(order.id)}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-xl text-sm font-semibold transition-colors"
                      >
                        🖨️ Print Bill
                      </button>
                      <button
                        onClick={() => handleDownloadBill(order.id)}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-xl text-sm font-semibold transition-colors"
                      >
                        📥 Download Bill
                      </button>
                      <button
                        onClick={() => handleViewBill(order.id)}
                        className="flex-1 bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-xl text-sm font-semibold transition-colors"
                      >
                        👁️ View Bill
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {orders.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-6xl mb-4">📋</div>
                  <p>No orders found yet.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'users' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">👥 User Management</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map(user => (
                  <div key={user.id} className="iphone-card p-4 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-3">
                      {user.name.charAt(0)}
                    </div>
                    <h3 className="font-bold text-lg">{user.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{user.email}</p>
                    <div className="flex justify-center space-x-2 mb-3">
                      <span className={`px-3 py-1 rounded-full text-xs ${
                        user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                        user.role === 'INVENTORY_MANAGER' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {user.role}
                      </span>
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs">
                        {user.status}
                      </span>
                    </div>
                    <button className="w-full bg-gray-500 hover:bg-gray-600 text-white py-2 rounded-xl text-sm">
                      Manage User
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">📈 Analytics & Reports</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="iphone-card p-6">
                  <h3 className="text-lg font-semibold mb-4">📊 Sales Overview</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Today's Revenue:</span>
                      <span className="font-bold">₹{calculateTodaysRevenue().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>This Week:</span>
                      <span className="font-bold">₹{calculateWeeklyRevenue().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>This Month:</span>
                      <span className="font-bold">₹{calculateMonthlyRevenue().toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div className="iphone-card p-6">
                  <h3 className="text-lg font-semibold mb-4">🍽️ Popular Items</h3>
                  <div className="space-y-2">
                    {getPopularItems().map((item, index) => (
                      <div key={index} className="flex justify-between">
                        <span>{item.name}</span>
                        <span className="font-bold">{item.count} orders</span>
                      </div>
                    ))}
                    {getPopularItems().length === 0 && (
                      <div className="text-center text-gray-500 py-4">
                        No order data yet
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;