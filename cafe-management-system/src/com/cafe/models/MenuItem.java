package com.cafe.models;

public class MenuItem {
    private String id;
    private String name;
    private String description;
    private double price;
    private String category;
    private int stock;
    private String imageUrl;
    
    public MenuItem(String id, String name, String description, double price, String category, int stock, String imageUrl) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.price = price;
        this.category = category;
        this.stock = stock;
        this.imageUrl = imageUrl;
    }
    
    // Getters and Setters
    public String getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public double getPrice() { return price; }
    public String getCategory() { return category; }
    public int getStock() { return stock; }
    public String getImageUrl() { return imageUrl; }
    
    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setPrice(double price) { this.price = price; }
    public void setCategory(String category) { this.category = category; }
    public void setStock(int stock) { this.stock = stock; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    
    public String toCSV() {
        return String.join(",", id, name, description, String.valueOf(price), category, String.valueOf(stock), imageUrl);
    }
    
    public static MenuItem fromCSV(String csvLine) {
        String[] data = csvLine.split(",");
        return new MenuItem(data[0], data[1], data[2], Double.parseDouble(data[3]), data[4], Integer.parseInt(data[5]), data[6]);
    }
}