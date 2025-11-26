package com.cafe.models;

public class User {
    private String id;
    private String username;
    private String password;
    private String role; // ADMIN, INVENTORY_MANAGER, CLIENT
    private String name;
    private String email;
    private String phone;
    
    public User(String id, String username, String password, String role, String name, String email, String phone) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.role = role;
        this.name = name;
        this.email = email;
        this.phone = phone;
    }
    
    // Getters and Setters
    public String getId() { return id; }
    public String getUsername() { return username; }
    public String getPassword() { return password; }
    public String getRole() { return role; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    
    public void setPassword(String password) { this.password = password; }
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    
    public String toCSV() {
        return String.join(",", 
            id != null ? id : "",
            username != null ? username : "",
            password != null ? password : "",
            role != null ? role : "CLIENT",
            name != null ? name : "",
            email != null ? email : "",
            phone != null ? phone : ""
        );
    }
    
    public static User fromCSV(String csvLine) {
        try {
            String[] data = csvLine.split(",", 7); // Split into max 7 parts
            
            String id = data.length > 0 ? data[0].trim() : "";
            String username = data.length > 1 ? data[1].trim() : "";
            String password = data.length > 2 ? data[2].trim() : "";
            String role = data.length > 3 ? data[3].trim() : "CLIENT";
            String name = data.length > 4 ? data[4].trim() : "";
            String email = data.length > 5 ? data[5].trim() : "";
            String phone = data.length > 6 ? data[6].trim() : "";
            
            return new User(id, username, password, role, name, email, phone);
        } catch (Exception e) {
            System.out.println("Error parsing user from CSV: " + csvLine);
            throw new RuntimeException("Failed to parse user: " + e.getMessage());
        }
    }
}