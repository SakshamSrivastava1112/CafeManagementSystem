import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

const ClientDashboard = ({ user, onLogout }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('menu');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadMenu();
    loadOrders();
  }, [user]);

  const loadMenu = async () => {
    const result = await api.getMenu();
    if (result.success) {
      setMenuItems(result.menuItems.filter(item => item.stock > 0) || []);
    }
  };

  const loadOrders = async () => {
    const result = await api.getUserOrders(user.id);
    if (result.success) {
      setOrders(result.orders || []);
    }
  };

  const categories = ['All', ...new Set(menuItems.map(item => item.category))];

  const filteredItems = selectedCategory === 'All' 
    ? menuItems 
    : menuItems.filter(item => item.category === selectedCategory);

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      if (existingItem.quantity < item.stock) {
        setCart(cart.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        ));
        setMessage(`✅ Added another ${item.name} to cart!`);
      } else {
        setMessage(`❌ Cannot add more ${item.name}. Only ${item.stock} in stock.`);
      }
    } else {
      if (item.stock > 0) {
        setCart([...cart, { ...item, quantity: 1 }]);
        setMessage(`✅ ${item.name} added to cart!`);
      } else {
        setMessage(`❌ ${item.name} is out of stock!`);
      }
    }
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(item => item.id !== itemId));
    setMessage('🗑️ Item removed from cart');
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
      return;
    }

    const item = menuItems.find(i => i.id === itemId);
    if (item && newQuantity <= item.stock) {
      setCart(cart.map(cartItem =>
        cartItem.id === itemId
          ? { ...cartItem, quantity: newQuantity }
          : cartItem
      ));
    } else {
      setMessage(`❌ Only ${item.stock} ${item.name} available in stock`);
    }
  };

  const getCartTotal = () => {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const gst = subtotal * 0.18;
    return {
      subtotal: subtotal.toFixed(2),
      gst: gst.toFixed(2),
      total: (subtotal + gst).toFixed(2)
    };
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      setMessage('❌ Your cart is empty!');
      return;
    }

    setLoading(true);
    const orderItems = cart.map(item => ({
      menuItemId: item.id,
      menuItemName: item.name,
      quantity: item.quantity,
      price: item.price
    }));

    const result = await api.placeOrder({
      userId: user.id,
      items: orderItems
    });

    if (result.success) {
      setMessage('✅ Order placed successfully!');
      setCart([]);
      loadMenu();
      loadOrders();
      setActiveTab('orders');
    } else {
      setMessage(`❌ ${result.error}`);
    }
    setLoading(false);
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'PLACED': return 'bg-blue-100 text-blue-800';
      case 'PREPARING': return 'bg-yellow-100 text-yellow-800';
      case 'READY': return 'bg-green-100 text-green-800';
      case 'DELIVERED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen moving-gradient-client">
      {/* Header */}
      <div className="liquid-glass rounded-3xl m-6 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-white">☕ CafeSync</h1>
            <p className="text-white/80 text-lg">Welcome, {user.name}</p>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setActiveTab('cart')}
              className="relative bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-2xl backdrop-blur-sm border border-white/30 font-semibold transition-all"
            >
              🛒 Cart ({cart.reduce((total, item) => total + item.quantity, 0)})
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full text-xs flex items-center justify-center">
                  {cart.reduce((total, item) => total + item.quantity, 0)}
                </span>
              )}
            </button>
            <button 
              onClick={onLogout}
              className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white rounded-2xl backdrop-blur-sm border border-white/30 font-semibold"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="liquid-glass rounded-3xl mx-6 mb-6 p-4">
        <div className="flex space-x-2 overflow-x-auto">
          {[
            { id: 'menu', label: '🍽️ Menu', icon: '🍽️' },
            { id: 'orders', label: '📋 My Orders', icon: '📋' },
            { id: 'cart', label: '🛒 Cart', icon: '🛒' }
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
              : message.includes('❌')
              ? 'bg-red-500/20 text-red-200 border border-red-500/30'
              : 'bg-yellow-500/20 text-yellow-200 border border-yellow-500/30'
          }`}>
            {message}
          </div>
        </div>
      )}

      {/* Tab Content */}
      <div className="px-6 pb-6">
        <div className="iphone-card p-6">
          {activeTab === 'menu' && (
            <div>
              {/* Category Filter */}
              <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-6 py-3 rounded-2xl font-semibold whitespace-nowrap transition-all ${
                      selectedCategory === category
                        ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Menu Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map(item => (
                  <div key={item.id} className="iphone-card p-4 hover:scale-105 transition-transform">
                    <div className="h-40 bg-gradient-to-br from-green-100 to-blue-100 rounded-xl mb-4 flex items-center justify-center">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover rounded-xl" />
                      ) : (
                        <span className="text-5xl">☕</span>
                      )}
                    </div>
                    <h3 className="font-bold text-lg mb-2">{item.name}</h3>
                    <p className="text-gray-600 text-sm mb-2 line-clamp-2">{item.description}</p>
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-bold text-green-600 text-lg">₹{item.price}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        item.stock > 10 ? 'bg-green-100 text-green-800' : 
                        item.stock > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
                      </span>
                    </div>
                    <button 
                      onClick={() => addToCart(item)}
                      disabled={item.stock === 0}
                      className={`w-full py-3 rounded-xl font-semibold transition-all ${
                        item.stock === 0
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-gradient-to-r from-green-500 to-blue-500 text-white hover:from-green-600 hover:to-blue-600 hover:scale-105'
                      }`}
                    >
                      {item.stock === 0 ? 'Out of Stock' : '➕ Add to Cart'}
                    </button>
                  </div>
                ))}
              </div>

              {filteredItems.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🍽️</div>
                  <p className="text-gray-500 text-lg">No items found in this category.</p>
                  <p className="text-gray-400">Try selecting a different category.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">📋 My Orders</h2>
              
              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📋</div>
                  <p className="text-gray-500 text-lg">No orders yet.</p>
                  <p className="text-gray-400 mb-6">Start by adding some items to your cart!</p>
                  <button
                    onClick={() => setActiveTab('menu')}
                    className="btn-modern px-6 py-3"
                  >
                    🍽️ Browse Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map(order => (
                    <div key={order.id} className="iphone-card p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="font-bold text-xl">Order #{order.id.slice(0, 8)}</div>
                          <div className="text-gray-500">{new Date(order.timestamp).toLocaleString()}</div>
                        </div>
                        <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      
                      <div className="space-y-3 mb-4">
                        {order.items?.map((item, index) => (
                          <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <div className="font-medium">{item.quantity}x {item.menuItemName}</div>
                              <div className="text-sm text-gray-500">₹{item.price} each</div>
                            </div>
                            <div className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="flex justify-between border-t border-gray-200 pt-4">
                        <div className="text-sm space-y-1">
                          <div className="flex justify-between w-48">
                            <span>Subtotal:</span>
                            <span>₹{order.totalAmount?.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between w-48">
                            <span>GST (18%):</span>
                            <span>₹{order.gst?.toFixed(2)}</span>
                          </div>
                        </div>
                        <div className="font-bold text-xl">Total: ₹{order.finalAmount?.toFixed(2)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'cart' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">🛒 Your Cart</h2>
              
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🛒</div>
                  <p className="text-gray-500 text-lg">Your cart is empty.</p>
                  <p className="text-gray-400 mb-6">Add some delicious items from our menu!</p>
                  <button
                    onClick={() => setActiveTab('menu')}
                    className="btn-modern px-6 py-3"
                  >
                    🍽️ Browse Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Cart Items */}
                  <div className="space-y-4">
                    {cart.map(item => (
                      <div key={item.id} className="iphone-card p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-blue-100 rounded-xl flex items-center justify-center">
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover rounded-xl" />
                            ) : (
                              <span className="text-2xl">☕</span>
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-lg">{item.name}</div>
                            <div className="text-green-600 font-semibold">₹{item.price}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-10 h-10 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center text-lg font-bold transition-colors"
                            >
                              -
                            </button>
                            <span className="font-bold text-xl w-8 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              disabled={item.quantity >= item.stock}
                              className="w-10 h-10 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center text-lg font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              +
                            </button>
                          </div>
                          <div className="font-bold text-lg w-20 text-right">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="w-10 h-10 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors"
                            title="Remove from cart"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Summary */}
                  <div className="iphone-card p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">💰 Order Summary</h3>
                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between text-lg">
                        <span>Subtotal:</span>
                        <span>₹{getCartTotal().subtotal}</span>
                      </div>
                      <div className="flex justify-between text-lg">
                        <span>GST (18%):</span>
                        <span>₹{getCartTotal().gst}</span>
                      </div>
                      <div className="flex justify-between font-bold text-xl border-t border-gray-200 pt-3">
                        <span>Total Amount:</span>
                        <span>₹{getCartTotal().total}</span>
                      </div>
                    </div>
                    <button
                      onClick={placeOrder}
                      disabled={loading || cart.length === 0}
                      className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white py-4 rounded-2xl font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center">
                          <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                          Placing Order...
                        </span>
                      ) : (
                        '🚀 Place Order'
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;