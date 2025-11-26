package com.cafe.models;

import java.util.ArrayList;
import java.util.List;

public class Order {
    private String id;
    private String userId;
    private List<OrderItem> items;
    private double totalAmount;
    private double gst;
    private double finalAmount;
    private String status;
    private String timestamp;
    
    public Order(String id, String userId, List<OrderItem> items, String status, String timestamp) {
        this.id = id;
        this.userId = userId;
        this.items = items != null ? items : new ArrayList<>();
        this.status = status;
        this.timestamp = timestamp;
        calculateAmounts();
    }
    
    private void calculateAmounts() {
        totalAmount = items.stream().mapToDouble(item -> item.getQuantity() * item.getPrice()).sum();
        gst = totalAmount * 0.18;
        finalAmount = totalAmount + gst;
    }
    
    public String getId() { return id; }
    public String getUserId() { return userId; }
    public List<OrderItem> getItems() { return items; }
    public double getTotalAmount() { return totalAmount; }
    public double getGst() { return gst; }
    public double getFinalAmount() { return finalAmount; }
    public String getStatus() { return status; }
    public String getTimestamp() { return timestamp; }
    
    public void setStatus(String status) { this.status = status; }
    
    public String toCSV() {
        StringBuilder sb = new StringBuilder();
        sb.append(id).append(",")
          .append(userId).append(",")
          .append(status).append(",")
          .append(timestamp).append(",")
          .append(totalAmount).append(",")
          .append(gst).append(",")
          .append(finalAmount).append(",");
        
        List<String> itemStrings = new ArrayList<>();
        for (OrderItem item : items) {
            itemStrings.add(item.toCSV());
        }
        sb.append(String.join(";", itemStrings));
        
        return sb.toString();
    }
    
    public static Order fromCSV(String csvLine) {
        try {
            String[] data = csvLine.split(",", 8);
            
            String id = data[0];
            String userId = data[1];
            String status = data[2];
            String timestamp = data[3];
            double totalAmount = data.length > 4 ? Double.parseDouble(data[4]) : 0.0;
            double gst = data.length > 5 ? Double.parseDouble(data[5]) : 0.0;
            double finalAmount = data.length > 6 ? Double.parseDouble(data[6]) : 0.0;
            
            List<OrderItem> items = new ArrayList<>();
            
            if (data.length > 7 && !data[7].isEmpty()) {
                String itemsData = data[7];
                String[] itemArray = itemsData.split(";");
                
                for (String itemStr : itemArray) {
                    if (!itemStr.trim().isEmpty()) {
                        OrderItem item = OrderItem.fromCSV(itemStr);
                        items.add(item);
                    }
                }
            }
            
            Order order = new Order(id, userId, items, status, timestamp);
            order.totalAmount = totalAmount;
            order.gst = gst;
            order.finalAmount = finalAmount;
            
            return order;
        } catch (Exception e) {
            System.out.println("Error parsing order from CSV: " + csvLine);
            e.printStackTrace();
            return null;
        }
    }
    
    public String generateBill() {
        StringBuilder bill = new StringBuilder();
        
        bill.append("========================================\n");
        bill.append("             CAFESYNC RECEIPT           \n");
        bill.append("========================================\n");
        bill.append("Order ID: ").append(id.substring(0, 8)).append("\n");
        bill.append("Date: ").append(timestamp).append("\n");
        bill.append("Status: ").append(status).append("\n");
        bill.append("----------------------------------------\n");
        bill.append("ITEMS ORDERED:\n");
        bill.append("----------------------------------------\n");
        
        for (OrderItem item : items) {
            String itemName = item.getMenuItemName();
            if (itemName.length() > 20) {
                itemName = itemName.substring(0, 17) + "...";
            }
            bill.append(String.format("%-20s %2d x ₹%6.2f\n", 
                itemName, 
                item.getQuantity(), 
                item.getPrice()));
            bill.append(String.format("                      ₹%8.2f\n", 
                item.getQuantity() * item.getPrice()));
        }
        
        bill.append("----------------------------------------\n");
        bill.append(String.format("SUBTOTAL:            ₹%8.2f\n", totalAmount));
        bill.append(String.format("GST (18%%):           ₹%8.2f\n", gst));
        bill.append(String.format("TOTAL:               ₹%8.2f\n", finalAmount));
        bill.append("========================================\n");
        bill.append("        THANK YOU FOR YOUR ORDER!       \n");
        bill.append("========================================\n");
        
        return bill.toString();
    }
    
    public String generateHTMLBill() {
        StringBuilder html = new StringBuilder();
        html.append("<!DOCTYPE html>");
        html.append("<html>");
        html.append("<head>");
        html.append("<title>CafeSync Receipt - Order ").append(id.substring(0, 8)).append("</title>");
        html.append("<style>");
        html.append("body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }");
        html.append(".receipt { background: white; padding: 25px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); max-width: 400px; margin: 0 auto; border: 2px solid #e74c3c; }");
        html.append(".header { text-align: center; color: #e74c3c; border-bottom: 2px dashed #e74c3c; padding-bottom: 15px; margin-bottom: 20px; }");
        html.append(".item-row { display: flex; justify-content: space-between; margin: 8px 0; padding: 5px 0; border-bottom: 1px dotted #ddd; }");
        html.append(".item-name { flex: 2; font-weight: bold; }");
        html.append(".item-details { flex: 1; text-align: right; }");
        html.append(".total-section { background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #e74c3c; }");
        html.append(".footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; padding-top: 15px; border-top: 2px dashed #e74c3c; }");
        html.append("@media print { body { background: white; } .receipt { box-shadow: none; border: 1px solid #000; } }");
        html.append("</style>");
        html.append("</head>");
        html.append("<body>");
        html.append("<div class='receipt'>");
        html.append("<div class='header'>");
        html.append("<h1>☕ CafeSync</h1>");
        html.append("<h3>ORDER RECEIPT</h3>");
        html.append("</div>");
        
        html.append("<div style='margin-bottom: 15px;'>");
        html.append("<p><strong>Order ID:</strong> ").append(id.substring(0, 8)).append("</p>");
        html.append("<p><strong>Date:</strong> ").append(timestamp).append("</p>");
        html.append("<p><strong>Status:</strong> <span style='color: #e74c3c; font-weight: bold;'>").append(status).append("</span></p>");
        html.append("</div>");
        
        html.append("<div style='border-bottom: 2px solid #e74c3c; margin: 15px 0; padding-bottom: 10px;'>");
        html.append("<h4 style='color: #e74c3c; margin: 0;'>ITEMS ORDERED</h4>");
        html.append("</div>");
        
        for (OrderItem item : items) {
            html.append("<div class='item-row'>");
            html.append("<div class='item-name'>").append(item.getMenuItemName()).append("</div>");
            html.append("<div class='item-details'>");
            html.append(item.getQuantity()).append(" x ₹").append(String.format("%.2f", item.getPrice())).append("<br>");
            html.append("<strong>₹").append(String.format("%.2f", item.getQuantity() * item.getPrice())).append("</strong>");
            html.append("</div>");
            html.append("</div>");
        }
        
        html.append("<div class='total-section'>");
        html.append("<div class='item-row'><strong>Subtotal:</strong> <strong>₹").append(String.format("%.2f", totalAmount)).append("</strong></div>");
        html.append("<div class='item-row'><strong>GST (18%):</strong> <strong>₹").append(String.format("%.2f", gst)).append("</strong></div>");
        html.append("<div class='item-row' style='font-size: 1.2em; color: #e74c3c; border-top: 2px solid #e74c3c; padding-top: 10px;'><strong>TOTAL:</strong> <strong>₹").append(String.format("%.2f", finalAmount)).append("</strong></div>");
        html.append("</div>");
        
        html.append("<div class='footer'>");
        html.append("<p><strong>Thank you for your order!</strong></p>");
        html.append("<p>Visit us again at CafeSync ☕</p>");
        html.append("</div>");
        
        html.append("</div>");
        html.append("</body>");
        html.append("</html>");
        
        return html.toString();
    }
}