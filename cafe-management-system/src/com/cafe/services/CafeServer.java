package com.cafe.services;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;
import com.cafe.models.*;
import com.cafe.utils.FileUtil;

import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collectors;

public class CafeServer {
    private AuthService authService;
    private MenuService menuService;
    private OrderService orderService;
    private HttpServer server;
    
    public CafeServer() {
        this.authService = new AuthService();
        this.menuService = new MenuService();
        this.orderService = new OrderService();
    }
    
    public void start(int port) throws IOException {
        server = HttpServer.create(new InetSocketAddress("0.0.0.0",port), 0);
        
        // Auth endpoints
        server.createContext("/api/login", new LoginHandler());
        server.createContext("/api/register", new RegisterHandler());
        
        // Menu endpoints
        server.createContext("/api/menu", new MenuHandler());
        server.createContext("/api/menu/add", new AddMenuHandler());
        server.createContext("/api/menu/update", new UpdateMenuHandler());
        server.createContext("/api/menu/delete", new DeleteMenuHandler());
        
        // Order endpoints
        server.createContext("/api/order/place", new PlaceOrderHandler());
        server.createContext("/api/orders/user", new UserOrdersHandler());
        server.createContext("/api/orders/all", new AllOrdersHandler());
        server.createContext("/api/order/update-status", new UpdateOrderStatusHandler());
        
        // Bill endpoints
        server.createContext("/api/bill/text", new TextBillHandler());
        server.createContext("/api/bill/html", new HTMLBillHandler());
        
        server.setExecutor(null);
        server.start();
        System.out.println("Server started on port " + port);
    }
    
    public void stop() {
        if (server != null) {
            server.stop(0);
        }
    }
    
    private String getRequestBody(HttpExchange exchange) throws IOException {
        InputStream is = exchange.getRequestBody();
        BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8));
        return br.lines().collect(Collectors.joining("\n"));
    }
    
    private void sendResponse(HttpExchange exchange, String response, int statusCode) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
        
        if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }
        
        byte[] responseBytes = response.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(statusCode, responseBytes.length);
        OutputStream os = exchange.getResponseBody();
        os.write(responseBytes);
        os.close();
    }
    
    private void sendHTMLResponse(HttpExchange exchange, String html, int statusCode) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "text/html");
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        
        byte[] responseBytes = html.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(statusCode, responseBytes.length);
        OutputStream os = exchange.getResponseBody();
        os.write(responseBytes);
        os.close();
    }
    
    private void sendTextResponse(HttpExchange exchange, String text, int statusCode) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "text/plain");
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        
        byte[] responseBytes = text.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(statusCode, responseBytes.length);
        OutputStream os = exchange.getResponseBody();
        os.write(responseBytes);
        os.close();
    }
    
    private class LoginHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                String requestBody = getRequestBody(exchange);
                Map<String, String> data = parseJson(requestBody);
                
                String username = data.get("username");
                String password = data.get("password");
                
                if (username == null || password == null || username.trim().isEmpty() || password.trim().isEmpty()) {
                    sendResponse(exchange, "{\"success\":false,\"error\":\"Username and password are required\"}", 400);
                    return;
                }
                
                User user = authService.login(username.trim(), password.trim());
                if (user != null) {
                    String response = String.format("{\"success\":true,\"user\":{\"id\":\"%s\",\"username\":\"%s\",\"role\":\"%s\",\"name\":\"%s\",\"email\":\"%s\",\"phone\":\"%s\"}}",
                            user.getId(), user.getUsername(), user.getRole(), user.getName(), user.getEmail(), user.getPhone());
                    sendResponse(exchange, response, 200);
                } else {
                    sendResponse(exchange, "{\"success\":false,\"error\":\"Invalid credentials\"}", 401);
                }
            } catch (Exception e) {
                System.out.println("Login error: " + e.getMessage());
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    
    private class RegisterHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                String requestBody = getRequestBody(exchange);
                System.out.println("Registration request: " + requestBody);
                
                Map<String, String> data = parseJson(requestBody);
                
                String username = data.get("username");
                String password = data.get("password");
                String role = data.get("role");
                String name = data.get("name");
                String email = data.get("email");
                String phone = data.get("phone");
                
                // Validate required fields
                if (username == null || username.trim().isEmpty() || 
                    password == null || password.trim().isEmpty() ||
                    name == null || name.trim().isEmpty()) {
                    sendResponse(exchange, "{\"success\":false,\"error\":\"Username, password, and name are required\"}", 400);
                    return;
                }
                
                // Set default role if not provided
                if (role == null || role.trim().isEmpty()) {
                    role = "CLIENT";
                }
                
                User user = new User(null, username.trim(), password.trim(), role, name.trim(), 
                                   email != null ? email.trim() : "", 
                                   phone != null ? phone.trim() : "");
                boolean success = authService.register(user);
                
                if (success) {
                    sendResponse(exchange, "{\"success\":true,\"message\":\"User registered successfully\"}", 200);
                } else {
                    sendResponse(exchange, "{\"success\":false,\"error\":\"Username already exists\"}", 400);
                }
            } catch (Exception e) {
                System.out.println("Error during registration: " + e.getMessage());
                e.printStackTrace();
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    
    private class MenuHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                List<MenuItem> menuItems = menuService.getAllMenuItems();
                StringBuilder response = new StringBuilder("{\"success\":true,\"menuItems\":[");
                
                for (int i = 0; i < menuItems.size(); i++) {
                    MenuItem item = menuItems.get(i);
                    if (i > 0) response.append(",");
                    response.append(String.format("{\"id\":\"%s\",\"name\":\"%s\",\"description\":\"%s\",\"price\":%.2f,\"category\":\"%s\",\"stock\":%d,\"imageUrl\":\"%s\"}",
                            item.getId(), item.getName(), item.getDescription(), item.getPrice(), item.getCategory(), item.getStock(), item.getImageUrl()));
                }
                
                response.append("]}");
                sendResponse(exchange, response.toString(), 200);
            } catch (Exception e) {
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    
    private class AddMenuHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                String requestBody = getRequestBody(exchange);
                Map<String, String> data = parseJson(requestBody);
                
                String id = UUID.randomUUID().toString();
                String name = data.get("name");
                String description = data.get("description");
                double price = Double.parseDouble(data.get("price"));
                String category = data.get("category");
                int stock = Integer.parseInt(data.get("stock"));
                String imageUrl = data.get("imageUrl");
                
                MenuItem item = new MenuItem(id, name, description, price, category, stock, imageUrl);
                boolean success = menuService.addMenuItem(item);
                
                if (success) {
                    sendResponse(exchange, "{\"success\":true,\"message\":\"Menu item added successfully\"}", 200);
                } else {
                    sendResponse(exchange, "{\"success\":false,\"error\":\"Menu item already exists\"}", 400);
                }
            } catch (Exception e) {
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    
    private class UpdateMenuHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("PUT")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                String requestBody = getRequestBody(exchange);
                Map<String, String> data = parseJson(requestBody);
                
                String id = data.get("id");
                String name = data.get("name");
                String description = data.get("description");
                double price = Double.parseDouble(data.get("price"));
                String category = data.get("category");
                int stock = Integer.parseInt(data.get("stock"));
                String imageUrl = data.get("imageUrl");
                
                MenuItem item = new MenuItem(id, name, description, price, category, stock, imageUrl);
                boolean success = menuService.updateMenuItem(item);
                
                if (success) {
                    sendResponse(exchange, "{\"success\":true,\"message\":\"Menu item updated successfully\"}", 200);
                } else {
                    sendResponse(exchange, "{\"success\":false,\"error\":\"Menu item not found\"}", 404);
                }
            } catch (Exception e) {
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    
    private class DeleteMenuHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("DELETE")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                String query = exchange.getRequestURI().getQuery();
                String id = query.split("=")[1];
                
                boolean success = menuService.deleteMenuItem(id);
                
                if (success) {
                    sendResponse(exchange, "{\"success\":true,\"message\":\"Menu item deleted successfully\"}", 200);
                } else {
                    sendResponse(exchange, "{\"success\":false,\"error\":\"Menu item not found\"}", 404);
                }
            } catch (Exception e) {
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    
    private class PlaceOrderHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                String requestBody = getRequestBody(exchange);
                System.out.println("Received order request: " + requestBody);
                
                // SIMPLE MANUAL PARSING - NO COMPLEX PARSING
                String userId = extractValue(requestBody, "userId");
                
                List<OrderItem> orderItems = new ArrayList<>();
                
                // Extract items array section
                int itemsStart = requestBody.indexOf("\"items\":[") + 9;
                int itemsEnd = requestBody.lastIndexOf("]");
                String itemsSection = requestBody.substring(itemsStart, itemsEnd);
                
                // Split items by },{ 
                String[] itemStrings = itemsSection.split("\\},\\s*\\{");
                
                for (String itemStr : itemStrings) {
                    // Clean up the item string
                    itemStr = itemStr.replace("{", "").replace("}", "").trim();
                    
                    String menuItemId = extractJsonValue(itemStr, "menuItemId");
                    String menuItemName = extractJsonValue(itemStr, "menuItemName");
                    int quantity = Integer.parseInt(extractJsonValue(itemStr, "quantity"));
                    double price = Double.parseDouble(extractJsonValue(itemStr, "price"));
                    
                    orderItems.add(new OrderItem(menuItemId, menuItemName, quantity, price));
                }
                
                Order order = orderService.placeOrder(userId, orderItems);
                
                String response = String.format("{\"success\":true,\"order\":{\"id\":\"%s\",\"totalAmount\":%.2f,\"gst\":%.2f,\"finalAmount\":%.2f,\"status\":\"%s\"}}",
                        order.getId(), order.getTotalAmount(), order.getGst(), order.getFinalAmount(), order.getStatus());
                sendResponse(exchange, response, 200);
                
            } catch (IllegalArgumentException e) {
                sendResponse(exchange, "{\"success\":false,\"error\":\"" + e.getMessage() + "\"}", 400);
            } catch (Exception e) {
                System.out.println("Error placing order: " + e.getMessage());
                e.printStackTrace();
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
        
        private String extractValue(String json, String key) {
            String searchKey = "\"" + key + "\":";
            int start = json.indexOf(searchKey) + searchKey.length();
            int end = json.indexOf(",", start);
            if (end == -1) end = json.indexOf("}", start);
            String value = json.substring(start, end).replace("\"", "").trim();
            return value;
        }
        
        private String extractJsonValue(String itemStr, String key) {
            String searchKey = "\"" + key + "\":";
            int start = itemStr.indexOf(searchKey);
            if (start == -1) return "";
            start += searchKey.length();
            
            int end = itemStr.indexOf(",", start);
            if (end == -1) end = itemStr.indexOf("}", start);
            if (end == -1) end = itemStr.length();
            
            String value = itemStr.substring(start, end).trim();
            
            // Remove quotes if present
            if (value.startsWith("\"") && value.endsWith("\"")) {
                value = value.substring(1, value.length() - 1);
            }
            
            return value;
        }
    }
    
    private class UserOrdersHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                String query = exchange.getRequestURI().getQuery();
                String userId = query.split("=")[1];
                
                List<Order> orders = orderService.getUserOrders(userId);
                StringBuilder response = new StringBuilder("{\"success\":true,\"orders\":[");
                
                for (int i = 0; i < orders.size(); i++) {
                    Order order = orders.get(i);
                    if (i > 0) response.append(",");
                    
                    StringBuilder itemsJson = new StringBuilder("[");
                    List<OrderItem> items = order.getItems();
                    for (int j = 0; j < items.size(); j++) {
                        OrderItem item = items.get(j);
                        if (j > 0) itemsJson.append(",");
                        itemsJson.append(String.format("{\"menuItemId\":\"%s\",\"menuItemName\":\"%s\",\"quantity\":%d,\"price\":%.2f}",
                                item.getMenuItemId(), item.getMenuItemName(), item.getQuantity(), item.getPrice()));
                    }
                    itemsJson.append("]");
                    
                    response.append(String.format("{\"id\":\"%s\",\"userId\":\"%s\",\"items\":%s,\"totalAmount\":%.2f,\"gst\":%.2f,\"finalAmount\":%.2f,\"status\":\"%s\",\"timestamp\":\"%s\"}",
                            order.getId(), order.getUserId(), itemsJson.toString(), order.getTotalAmount(), order.getGst(), order.getFinalAmount(), order.getStatus(), order.getTimestamp()));
                }
                
                response.append("]}");
                sendResponse(exchange, response.toString(), 200);
            } catch (Exception e) {
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    	
    private class AllOrdersHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                List<Order> orders = orderService.getAllOrders();
                StringBuilder response = new StringBuilder("{\"success\":true,\"orders\":[");
                
                for (int i = 0; i < orders.size(); i++) {
                    Order order = orders.get(i);
                    if (i > 0) response.append(",");
                    
                    StringBuilder itemsJson = new StringBuilder("[");
                    List<OrderItem> items = order.getItems();
                    for (int j = 0; j < items.size(); j++) {
                        OrderItem item = items.get(j);
                        if (j > 0) itemsJson.append(",");
                        itemsJson.append(String.format("{\"menuItemId\":\"%s\",\"menuItemName\":\"%s\",\"quantity\":%d,\"price\":%.2f}",
                                item.getMenuItemId(), item.getMenuItemName(), item.getQuantity(), item.getPrice()));
                    }
                    itemsJson.append("]");
                    
                    response.append(String.format("{\"id\":\"%s\",\"userId\":\"%s\",\"items\":%s,\"totalAmount\":%.2f,\"gst\":%.2f,\"finalAmount\":%.2f,\"status\":\"%s\",\"timestamp\":\"%s\"}",
                            order.getId(), order.getUserId(), itemsJson.toString(), order.getTotalAmount(), order.getGst(), order.getFinalAmount(), order.getStatus(), order.getTimestamp()));
                }
                
                response.append("]}");
                sendResponse(exchange, response.toString(), 200);
            } catch (Exception e) {
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    
    private class UpdateOrderStatusHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("PUT")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                String requestBody = getRequestBody(exchange);
                Map<String, String> data = parseJson(requestBody);
                
                String orderId = data.get("orderId");
                String newStatus = data.get("status");
                
                boolean success = orderService.updateOrderStatus(orderId, newStatus);
                
                if (success) {
                    sendResponse(exchange, "{\"success\":true,\"message\":\"Order status updated successfully\"}", 200);
                } else {
                    sendResponse(exchange, "{\"success\":false,\"error\":\"Order not found\"}", 404);
                }
            } catch (Exception e) {
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    
    private class TextBillHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                String query = exchange.getRequestURI().getQuery();
                String orderId = query.split("=")[1];
                
                List<Order> orders = orderService.getAllOrders();
                Order targetOrder = null;
                
                for (Order order : orders) {
                    if (order.getId().equals(orderId)) {
                        targetOrder = order;
                        break;
                    }
                }
                
                if (targetOrder != null) {
                    String billText = targetOrder.generateBill();
                    sendTextResponse(exchange, billText, 200);
                } else {
                    sendResponse(exchange, "{\"success\":false,\"error\":\"Order not found\"}", 404);
                }
            } catch (Exception e) {
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    
    private class HTMLBillHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                sendResponse(exchange, "{\"error\":\"Method not allowed\"}", 405);
                return;
            }
            
            try {
                String query = exchange.getRequestURI().getQuery();
                String orderId = query.split("=")[1];
                
                List<Order> orders = orderService.getAllOrders();
                Order targetOrder = null;
                
                for (Order order : orders) {
                    if (order.getId().equals(orderId)) {
                        targetOrder = order;
                        break;
                    }
                }
                
                if (targetOrder != null) {
                    String htmlBill = targetOrder.generateHTMLBill();
                    sendHTMLResponse(exchange, htmlBill, 200);
                } else {
                    sendResponse(exchange, "{\"success\":false,\"error\":\"Order not found\"}", 404);
                }
            } catch (Exception e) {
                sendResponse(exchange, "{\"error\":\"Server error: " + e.getMessage() + "\"}", 500);
            }
        }
    }
    
    private Map<String, String> parseJson(String json) {
        Map<String, String> result = new HashMap<>();
        try {
            json = json.replace("{", "").replace("}", "").replace("\"", "");
            String[] pairs = json.split(",");
            for (String pair : pairs) {
                String[] keyValue = pair.split(":");
                if (keyValue.length == 2) {
                    result.put(keyValue[0].trim(), keyValue[1].trim());
                }
            }
        } catch (Exception e) {
            System.out.println("Error parsing simple JSON: " + json);
        }
        return result;
    }
}