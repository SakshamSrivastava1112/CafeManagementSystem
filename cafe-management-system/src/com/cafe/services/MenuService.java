package com.cafe.services;

import com.cafe.models.MenuItem;
import com.cafe.utils.FileUtil;
import java.util.ArrayList;
import java.util.List;

public class MenuService {
    private static final String MENU_FILE = "data/menu.csv";
    
    public List<MenuItem> getAllMenuItems() {
        List<MenuItem> items = new ArrayList<>();
        List<String> lines = FileUtil.readFile(MENU_FILE);
        
        for (String line : lines) {
            if (line.trim().isEmpty()) continue;
            items.add(MenuItem.fromCSV(line));
        }
        return items;
    }
    
    public MenuItem getMenuItemById(String id) {
        List<MenuItem> items = getAllMenuItems();
        return items.stream()
                .filter(item -> item.getId().equals(id))
                .findFirst()
                .orElse(null);
    }
    
    public boolean addMenuItem(MenuItem item) {
        List<String> lines = FileUtil.readFile(MENU_FILE);
        
        // Check if item already exists
        for (String line : lines) {
            if (line.trim().isEmpty()) continue;
            
            MenuItem existingItem = MenuItem.fromCSV(line);
            if (existingItem.getId().equals(item.getId())) {
                return false;
            }
        }
        
        FileUtil.appendToFile(MENU_FILE, item.toCSV());
        return true;
    }
    
    public boolean updateMenuItem(MenuItem updatedItem) {
        List<MenuItem> items = getAllMenuItems();
        List<String> lines = new ArrayList<>();
        
        boolean found = false;
        for (MenuItem item : items) {
            if (item.getId().equals(updatedItem.getId())) {
                lines.add(updatedItem.toCSV());
                found = true;
            } else {
                lines.add(item.toCSV());
            }
        }
        
        if (found) {
            FileUtil.writeFile(MENU_FILE, lines);
        }
        return found;
    }
    
    public boolean deleteMenuItem(String id) {
        List<MenuItem> items = getAllMenuItems();
        List<String> lines = new ArrayList<>();
        
        boolean found = false;
        for (MenuItem item : items) {
            if (!item.getId().equals(id)) {
                lines.add(item.toCSV());
            } else {
                found = true;
            }
        }
        
        if (found) {
            FileUtil.writeFile(MENU_FILE, lines);
        }
        return found;
    }
    
    public void updateStock(String menuItemId, int quantityChange) {
        MenuItem item = getMenuItemById(menuItemId);
        if (item != null) {
            int newStock = item.getStock() + quantityChange;
            if (newStock < 0) {
                throw new IllegalArgumentException("Insufficient stock for item: " + item.getName());
            }
            item.setStock(newStock);
            updateMenuItem(item);
        }
    }
}