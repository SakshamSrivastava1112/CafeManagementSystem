package com.cafe.services;

import com.cafe.models.Order;
import com.cafe.models.OrderItem;
import com.cafe.models.MenuItem;
import com.cafe.utils.FileUtil;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class OrderService {
    private static final String ORDERS_FILE = "data/orders.csv";
    private MenuService menuService;
    
    public OrderService() {
        this.menuService = new MenuService();
    }
    
    public Order placeOrder(String userId, List<OrderItem> orderItems) {
        for (OrderItem orderItem : orderItems) {
            MenuItem menuItem = menuService.getMenuItemById(orderItem.getMenuItemId());
            if (menuItem == null) {
                throw new IllegalArgumentException("Menu item not found: " + orderItem.getMenuItemId());
            }
            if (menuItem.getStock() < orderItem.getQuantity()) {
                throw new IllegalArgumentException("Insufficient stock for: " + menuItem.getName());
            }
        }
        
        for (OrderItem orderItem : orderItems) {
            menuService.updateStock(orderItem.getMenuItemId(), -orderItem.getQuantity());
        }
        
        String orderId = UUID.randomUUID().toString();
        String timestamp = java.time.LocalDateTime.now().toString();
        Order order = new Order(orderId, userId, orderItems, "PLACED", timestamp);
        
        try {
            FileUtil.appendToFile(ORDERS_FILE, order.toCSV());
            System.out.println("Order saved: " + order.toCSV());
        } catch (Exception e) {
            System.out.println("Error saving order: " + e.getMessage());
            throw new RuntimeException("Failed to save order", e);
        }
        
        return order;
    }
    
    public List<Order> getUserOrders(String userId) {
        List<Order> orders = new ArrayList<>();
        List<String> lines = FileUtil.readFile(ORDERS_FILE);
        
        for (String line : lines) {
            if (line.trim().isEmpty()) continue;
            
            Order order = Order.fromCSV(line);
            if (order != null && order.getUserId().equals(userId)) {
                orders.add(order);
            }
        }
        return orders;
    }
    
    public List<Order> getAllOrders() {
        List<Order> orders = new ArrayList<>();
        List<String> lines = FileUtil.readFile(ORDERS_FILE);
        
        for (String line : lines) {
            if (line.trim().isEmpty()) continue;
            Order order = Order.fromCSV(line);
            if (order != null) {
                orders.add(order);
            }
        }
        return orders;
    }
    
    public boolean updateOrderStatus(String orderId, String newStatus) {
        List<Order> orders = getAllOrders();
        List<String> lines = new ArrayList<>();
        
        boolean found = false;
        for (Order order : orders) {
            if (order.getId().equals(orderId)) {
                order.setStatus(newStatus);
                found = true;
            }
            lines.add(order.toCSV());
        }
        
        if (found) {
            FileUtil.writeFile(ORDERS_FILE, lines);
        }
        return found;
    }
    
    public Order getOrderById(String orderId) {
        List<Order> orders = getAllOrders();
        for (Order order : orders) {
            if (order.getId().equals(orderId)) {
                return order;
            }
        }
        return null;
    }
}