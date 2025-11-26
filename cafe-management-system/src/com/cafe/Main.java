package com.cafe;

import com.cafe.services.CafeServer;
import com.cafe.utils.FileUtil;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        // Initialize data directory and files
        initializeDataFiles();
        
        // Start HTTP server
        CafeServer server = new CafeServer();
        try {
            server.start(8080);
            System.out.println("Cafe Management System Server is running on http://localhost:8080");
            System.out.println("Press Enter to stop the server...");
            System.in.read();
            server.stop();
        } catch (IOException e) {
            System.out.println("Error starting server: " + e.getMessage());
        }
    }
    
    private static void initializeDataFiles() {
        // Create data directory if it doesn't exist
        new java.io.File("data").mkdirs();
        
        // Initialize users.csv with sample data
        if (!new java.io.File("data/users.csv").exists()) {
            List<String> users = Arrays.asList(
                "1,admin,admin123,ADMIN,Admin User,admin@cafe.com,1234567890",
                "2,inventory,inv123,INVENTORY_MANAGER,Inventory Manager,inv@cafe.com,1234567891",
                "3,client1,client123,CLIENT,John Doe,client1@email.com,1234567892",
                "4,client2,client123,CLIENT,Jane Smith,client2@email.com,1234567893"
            );
            FileUtil.writeFile("data/users.csv", users);
        }
        
        // Initialize menu.csv with sample data
        if (!new java.io.File("data/menu.csv").exists()) {
            List<String> menu = Arrays.asList(
                "1,Cappuccino,Rich espresso with steamed milk,4.50,Drinks,50,/images/cappuccino.jpg",
                "2,Latte,Smooth espresso with steamed milk,4.00,Drinks,45,/images/latte.jpg",
                "3,Espresso,Strong black coffee,3.50,Drinks,60,/images/espresso.jpg",
                "4,Croissant,Buttery French pastry,3.25,Bakery,30,/images/croissant.jpg",
                "5,Blueberry Muffin,Fresh muffin with blueberries,2.75,Bakery,25,/images/muffin.jpg",
                "6,Chocolate Cake,Decadent chocolate dessert,5.50,Desserts,20,/images/cake.jpg",
                "7,Caesar Salad,Fresh salad with Caesar dressing,8.50,Food,35,/images/salad.jpg",
                "8,Club Sandwich,Triple decker sandwich with turkey,9.75,Food,40,/images/sandwich.jpg"
            );
            FileUtil.writeFile("data/menu.csv", menu);
        }
        
        // Initialize empty orders.csv
        if (!new java.io.File("data/orders.csv").exists()) {
            FileUtil.writeFile("data/orders.csv", Arrays.asList());
        }
        
        System.out.println("Data files initialized successfully!");
    }
}