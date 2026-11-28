CREATE DATABASE IF NOT EXISTS quickcart_pos;
USE quickcart_pos;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE `customer` (
  `CustomerID` int(11) NOT NULL AUTO_INCREMENT,
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Email` varchar(100) DEFAULT NULL,
  `PhoneNumber` varchar(15) DEFAULT NULL,
  `LoyaltyPoints` int(11) NOT NULL DEFAULT 0,
  `DateRegistered` date NOT NULL,
  PRIMARY KEY (`CustomerID`),
  UNIQUE KEY `IDX_a917b1bb75400f25c5f477a4e5` (`Email`),
  UNIQUE KEY `IDX_496577d42135467627f3d02018` (`PhoneNumber`),
  CONSTRAINT `CHK_Customer_LoyaltyPoints` CHECK (`LoyaltyPoints` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE `employee` (
  `EmployeeID` int(11) NOT NULL AUTO_INCREMENT,
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Username` varchar(30) NOT NULL,
  `PasswordHash` varchar(255) NOT NULL,
  `Role` varchar(20) NOT NULL,
  `Email` varchar(100) DEFAULT NULL,
  `IsActive` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`EmployeeID`),
  UNIQUE KEY `IDX_d8161558bbc29b37f5f4a1617b` (`Username`),
  UNIQUE KEY `IDX_dd7cd8bed31b1a5c877d7bca60` (`Email`),
  CONSTRAINT `CHK_Employee_Role` CHECK (`Role` in ('Cashier','Manager','InventoryStaff'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE `payment` (
  `PaymentID` int(11) NOT NULL AUTO_INCREMENT,
  `SaleID` int(11) NOT NULL,
  `PaymentMethod` varchar(20) NOT NULL,
  `AmountPaid` decimal(10,2) NOT NULL,
  `PaymentStatus` varchar(15) NOT NULL,
  `GatewayReference` varchar(50) DEFAULT NULL,
  `PaymentDateTime` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`PaymentID`),
  KEY `FK_Payment_Sale` (`SaleID`),
  CONSTRAINT `FK_Payment_Sale` FOREIGN KEY (`SaleID`) REFERENCES `sale` (`SaleID`) ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT `CHK_Payment_Status` CHECK (`PaymentStatus` in ('Approved','Declined','Pending')),
  CONSTRAINT `CHK_Payment_AmountPaid` CHECK (`AmountPaid` > 0),
  CONSTRAINT `CHK_Payment_Method` CHECK (`PaymentMethod` in ('Cash','Card','DigitalWallet'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE `product` (
  `ProductID` int(11) NOT NULL AUTO_INCREMENT,
  `Barcode` varchar(20) NOT NULL,
  `ProductName` varchar(100) NOT NULL,
  `Category` varchar(50) NOT NULL,
  `UnitPrice` decimal(10,2) NOT NULL,
  `StockQuantity` int(11) NOT NULL DEFAULT 0,
  `ReorderLevel` int(11) NOT NULL DEFAULT 10,
  PRIMARY KEY (`ProductID`),
  UNIQUE KEY `IDX_a4b515c1a3129ef6d97b2b1fcc` (`Barcode`),
  CONSTRAINT `CHK_Product_ReorderLevel` CHECK (`ReorderLevel` >= 0),
  CONSTRAINT `CHK_Product_StockQuantity` CHECK (`StockQuantity` >= 0),
  CONSTRAINT `CHK_Product_UnitPrice` CHECK (`UnitPrice` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE `revokedtoken` (
  `Jti` varchar(64) NOT NULL,
  `EmployeeID` int(11) NOT NULL,
  `ExpiresAt` datetime NOT NULL,
  PRIMARY KEY (`Jti`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE `sale` (
  `SaleID` int(11) NOT NULL AUTO_INCREMENT,
  `EmployeeID` int(11) NOT NULL,
  `CustomerID` int(11) DEFAULT NULL,
  `SaleDateTime` datetime NOT NULL DEFAULT current_timestamp(),
  `TotalAmount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `SaleStatus` varchar(15) NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (`SaleID`),
  KEY `FK_Sale_Employee` (`EmployeeID`),
  KEY `FK_Sale_Customer` (`CustomerID`),
  CONSTRAINT `FK_Sale_Customer` FOREIGN KEY (`CustomerID`) REFERENCES `customer` (`CustomerID`) ON UPDATE NO ACTION,
  CONSTRAINT `FK_Sale_Employee` FOREIGN KEY (`EmployeeID`) REFERENCES `employee` (`EmployeeID`) ON UPDATE NO ACTION,
  CONSTRAINT `CHK_Sale_SaleStatus` CHECK (`SaleStatus` in ('Pending','Completed','Voided')),
  CONSTRAINT `CHK_Sale_TotalAmount` CHECK (`TotalAmount` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE `saleitem` (
  `SaleItemID` int(11) NOT NULL AUTO_INCREMENT,
  `SaleID` int(11) NOT NULL,
  `ProductID` int(11) NOT NULL,
  `Quantity` int(11) NOT NULL,
  `UnitPrice` decimal(10,2) NOT NULL,
  `Subtotal` decimal(10,2) NOT NULL,
  PRIMARY KEY (`SaleItemID`),
  KEY `FK_SaleItem_Sale` (`SaleID`),
  KEY `FK_SaleItem_Product` (`ProductID`),
  CONSTRAINT `FK_SaleItem_Product` FOREIGN KEY (`ProductID`) REFERENCES `product` (`ProductID`) ON UPDATE NO ACTION,
  CONSTRAINT `FK_SaleItem_Sale` FOREIGN KEY (`SaleID`) REFERENCES `sale` (`SaleID`) ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT `CHK_SaleItem_Subtotal` CHECK (`Subtotal` >= 0),
  CONSTRAINT `CHK_SaleItem_UnitPrice` CHECK (`UnitPrice` > 0),
  CONSTRAINT `CHK_SaleItem_Quantity` CHECK (`Quantity` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE `stockmovement` (
  `StockMovementID` int(11) NOT NULL AUTO_INCREMENT,
  `ProductID` int(11) NOT NULL,
  `EmployeeID` int(11) NOT NULL,
  `MovementType` varchar(15) NOT NULL,
  `Quantity` int(11) NOT NULL,
  `MovementDateTime` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`StockMovementID`),
  KEY `FK_StockMovement_Product` (`ProductID`),
  KEY `FK_StockMovement_Employee` (`EmployeeID`),
  CONSTRAINT `FK_StockMovement_Employee` FOREIGN KEY (`EmployeeID`) REFERENCES `employee` (`EmployeeID`) ON UPDATE NO ACTION,
  CONSTRAINT `FK_StockMovement_Product` FOREIGN KEY (`ProductID`) REFERENCES `product` (`ProductID`) ON UPDATE NO ACTION,
  CONSTRAINT `CHK_StockMovement_Quantity` CHECK (`Quantity` <> 0),
  CONSTRAINT `CHK_StockMovement_Type` CHECK (`MovementType` in ('Delivery','Sale','Adjustment'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


SET FOREIGN_KEY_CHECKS = 1;
