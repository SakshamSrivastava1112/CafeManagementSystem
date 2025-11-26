package com.cafe.models;

public class OrderItem {
    private String menuItemId;
    private String menuItemName;
    private int quantity;
    private double price;
    
    public OrderItem(String menuItemId, String menuItemName, int quantity, double price) {
        this.menuItemId = menuItemId;
        this.menuItemName = menuItemName;
        this.quantity = quantity;
        this.price = price;
    }
    
    public String getMenuItemId() { return menuItemId; }
    public String getMenuItemName() { return menuItemName; }
    public int getQuantity() { return quantity; }
    public double getPrice() { return price; }
    
    public String toCSV() {
        return String.join(":", 
            menuItemId, 
            menuItemName, 
            String.valueOf(quantity), 
            String.valueOf(price)
        );
    }
    
    public static OrderItem fromCSV(String csvLine) {
        try {
            String[] data = csvLine.split(":");
            
            if (data.length >= 4) {
                String menuItemId = data[0];
                String menuItemName = data[1];
                int quantity = Integer.parseInt(data[2]);
                double price = Double.parseDouble(data[3]);
                return new OrderItem(menuItemId, menuItemName, quantity, price);
            } else {
                throw new IllegalArgumentException("Invalid order item data: " + csvLine);
            }
        } catch (Exception e) {
            System.out.println("Error parsing order item: " + csvLine);
            throw new RuntimeException("Failed to parse order item", e);
        }
    }
}