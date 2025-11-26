const API_BASE = 'http://localhost:8080/api';

// ALL API FUNCTIONS IN ONE OBJECT
const api = {
  // Auth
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

  // Menu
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

  // Orders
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

  // BILL FUNCTIONS - THESE ARE THE ONES YOU NEED
  generateTextBill: async (orderId) => {
    try {
      const response = await fetch(`${API_BASE}/bill/text?orderId=${orderId}`);
      if (response.ok) {
        return await response.text();
      } else {
        throw new Error('Failed to generate text bill');
      }
    } catch (error) {
      throw new Error('Connection failed: ' + error.message);
    }
  },

  generateHTMLBill: async (orderId) => {
    try {
      const response = await fetch(`${API_BASE}/bill/html?orderId=${orderId}`);
      if (response.ok) {
        return await response.text();
      } else {
        throw new Error('Failed to generate HTML bill');
      }
    } catch (error) {
      throw new Error('Connection failed: ' + error.message);
    }
  },

  printBill: async (orderId) => {
    try {
      // First get the HTML bill
      const htmlBill = await api.generateHTMLBill(orderId);
      
      // Open new window and write the bill
      const printWindow = window.open('', '_blank');
      printWindow.document.write(htmlBill);
      printWindow.document.close();
      
      // Wait a bit then print
      setTimeout(() => {
        printWindow.print();
      }, 1000);
      
      return true;
    } catch (error) {
      throw new Error('Failed to print bill: ' + error.message);
    }
  },

  downloadTextBill: async (orderId) => {
    try {
      // Get the text bill
      const textBill = await api.generateTextBill(orderId);
      
      // Create download
      const blob = new Blob([textBill], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bill-${orderId}.txt`;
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

// EXPORT THE API OBJECT
export { api };