
CREATE DATABASE IF NOT EXISTS cajero_db;
USE cajero_db;

-- Tabla de cuentas
CREATE TABLE IF NOT EXISTS accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  card_number VARCHAR(16) NOT NULL UNIQUE,
  pin VARCHAR(4) NOT NULL,
  balance DECIMAL(10, 2) NOT NULL DEFAULT 0,
  holder_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de cajeros automáticos
CREATE TABLE IF NOT EXISTS atms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  location VARCHAR(200) NOT NULL,
  balance DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de transacciones (opcional pero recomendado)
CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  account_id INT,
  atm_id INT,
  transaction_type ENUM('withdrawal', 'deposit', 'balance_inquiry') NOT NULL,
  amount DECIMAL(10, 2),
  is_external BOOLEAN DEFAULT FALSE,
  status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (account_id) REFERENCES accounts(id),
  FOREIGN KEY (atm_id) REFERENCES atms(id)
);

-- Insertar cuentas de prueba
INSERT INTO accounts (card_number, pin, balance, holder_name) VALUES
('4111111111111111', '1234', 5000.00, 'Juan Pérez'),
('4222222222222222', '2345', 3000.00, 'María García'),
('4333333333333333', '3456', 10000.00, 'Carlos López'),
('5111111111111111', '4567', 2000.00, 'Ana Martínez'),
('5222222222222222', '5678', 8000.00, 'Luis Rodríguez');

-- Insertar cajero de prueba
INSERT INTO atms (location, balance) VALUES
('Sucursal Centro', 100000.00),
('Sucursal Norte', 50000.00);

