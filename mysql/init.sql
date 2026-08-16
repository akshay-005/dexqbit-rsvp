-- Create database (in case it isn't auto-created by env var)
CREATE DATABASE IF NOT EXISTS rsvp_tracker;
USE rsvp_tracker;

-- USERS TABLE
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EVENTS TABLE
CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    location VARCHAR(200) NOT NULL,
    event_time DATETIME NOT NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- RSVPS TABLE
CREATE TABLE rsvps (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    user_id INT NOT NULL,
    status ENUM('going', 'maybe', 'declined') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_rsvp_per_user (event_id, user_id)
);

-- SEED USERS
-- Passwords below are bcrypt hashes for the plaintext "password123"
INSERT INTO users (name, email, password_hash) VALUES
('Akshay Dev', 'akshay@example.com','$2b$10$JvCHg5Fss1Hpua6JEn0U8uHjW0S5e4LmuznggsvYrOIqdGnK8osVa'),
('Priya Nair', 'priya@example.com', '$2b$10$uagHnA6CdxY0IEX2ndQKB.7rcP5BTZ6OgLAHn8Jn7VEPah3UVpFIG'),
('Rahul Menon', 'rahul@example.com', '$2b$10$rCrSnHnc1vYQGkQpPInM5.gWEXmK.7nPCgouNhjeu.3hxXfMlTMAW');