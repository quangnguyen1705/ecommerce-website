-- v2.0: orders keep the currency the shopper saw and the USD rate at the time.
-- Prices and totals stay in USD. Orders placed before v2.0 keep NULL here and are shown in USD.
-- Run once on an existing database: mariadb -u root -p ecommerce < sql/migrations/v2.0-001-order-currency.sql
USE `ecommerce`;

ALTER TABLE `orders`
  ADD COLUMN IF NOT EXISTS `currency` varchar(3) DEFAULT NULL AFTER `total_quantity`,
  ADD COLUMN IF NOT EXISTS `exchange_rate` decimal(19,6) DEFAULT NULL AFTER `currency`;
