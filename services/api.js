const API_BASE = 'http://localhost:8080/api';

export const api = {
  // Auth endpoints
  login: async (credentials) => {
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Connection failed' };
    }
  },

  register: async (userData) => {
    try {
      const response = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Connection failed' };
    }
  },

  // Menu endpoints
  getMenu: async () => {
    try {
      const response = await fetch(`${API_BASE}/menu`);
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Connection failed', menuItems: [] };
    }
  },

  addMenuItem: async (item) => {
    try {
      const response = await fetch(`${API_BASE}/menu/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Connection failed' };
    }
  },

  updateMenuItem: async (item) => {
    try {
      const response = await fetch(`${API_BASE}/menu/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Connection failed' };
    }
  },

  deleteMenuItem: async (id) => {
    try {
      const response = await fetch(`${API_BASE}/menu/delete?id=${id}`, {
        method: 'DELETE'
      });
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Connection failed' };
    }
  },

  // Order endpoints
  placeOrder: async (orderData) => {
    try {
      const response = await fetch(`${API_BASE}/order/place`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Connection failed' };
    }
  },

  getUserOrders: async (userId) => {
    try {
      const response = await fetch(`${API_BASE}/orders/user?userId=${userId}`);
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Connection failed', orders: [] };
    }
  },

  getAllOrders: async () => {
    try {
      const response = await fetch(`${API_BASE}/orders/all`);
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Connection failed', orders: [] };
    }
  },

  updateOrderStatus: async (orderId, status) => {
    try {
      const response = await fetch(`${API_BASE}/order/update-status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status })
      });
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Connection failed' };
    }
  },

  // BILL ENDPOINTS - THESE ARE THE MISSING FUNCTIONS
  generateTextBill: async (orderId) => {
    try {
      const response = await fetch(`${API_BASE}/bill/text?orderId=${orderId}`);
      if (response.ok) {
        return await response.text();
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate bill');
      }
    } catch (error) {
      throw new Error('Connection failed');
    }
  },

  generateHTMLBill: async (orderId) => {
    try {
      const response = await fetch(`${API_BASE}/bill/html?orderId=${orderId}`);
      if (response.ok) {
        return await response.text();
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate bill');
      }
    } catch (error) {
      throw new Error('Connection failed');
    }
  },

  printBill: async (orderId) => {
    try {
      const htmlBill = await api.generateHTMLBill(orderId);
      const printWindow = window.open('', '_blank');
      printWindow.document.write(htmlBill);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
      return true;
    } catch (error) {
      throw new Error('Failed to print bill: ' + error.message);
    }
  },

  downloadTextBill: async (orderId) => {
    try {
      const textBill = await api.generateTextBill(orderId);
      const blob = new Blob([textBill], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bill-${orderId.substring(0, 8)}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    } catch (error) {
      throw new Error('Failed to download bill: ' + error.message);
    }
  }
};