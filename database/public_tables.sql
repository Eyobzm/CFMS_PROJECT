-- Public-facing tables for contact & customer inquiries
-- Run after schema.sql if using MySQL manually

USE construction_fleet_db;

CREATE TABLE IF NOT EXISTS customer_inquiry (
  InquiryID INT AUTO_INCREMENT PRIMARY KEY,
  Full_Name VARCHAR(100) NOT NULL,
  Email VARCHAR(100) NOT NULL,
  Phone VARCHAR(20),
  Machine_Type VARCHAR(100) NOT NULL,
  Message TEXT,
  Status ENUM('New','Contacted','Quoted','Closed') DEFAULT 'New',
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_inquiry_status (Status),
  INDEX idx_inquiry_created (Created_At)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_message (
  MessageID INT AUTO_INCREMENT PRIMARY KEY,
  Full_Name VARCHAR(100) NOT NULL,
  Email VARCHAR(100) NOT NULL,
  Subject VARCHAR(200) NOT NULL,
  Message TEXT NOT NULL,
  Status ENUM('New','Read','Replied','Archived') DEFAULT 'New',
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contact_status (Status),
  INDEX idx_contact_created (Created_At)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
