package com.cafe.services;

import com.cafe.models.User;
import com.cafe.utils.FileUtil;
import java.util.List;

public class AuthService {
    private static final String USERS_FILE = "data/users.csv";
    
    public User login(String username, String password) {
        List<String> lines = FileUtil.readFile(USERS_FILE);
        
        for (String line : lines) {
            if (line.trim().isEmpty()) continue;
            
            User user = User.fromCSV(line);
            if (user.getUsername().equals(username) && user.getPassword().equals(password)) {
                return user;
            }
        }
        return null;
    }
    
    public boolean register(User user) {
        List<String> lines = FileUtil.readFile(USERS_FILE);
        
        // Check if username already exists
        for (String line : lines) {
            if (line.trim().isEmpty()) continue;
            
            User existingUser = User.fromCSV(line);
            if (existingUser.getUsername().equals(user.getUsername())) {
                return false;
            }
        }
        
        FileUtil.appendToFile(USERS_FILE, user.toCSV());
        return true;
    }
}