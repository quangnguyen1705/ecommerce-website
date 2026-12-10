CREATE DATABASE  IF NOT EXISTS `ecommerce` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;
USE `ecommerce`;
-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: ecommerce
-- ------------------------------------------------------
-- Server version	5.5.5-10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `order_tracking_number` varchar(255) DEFAULT NULL,
  `total_price` decimal(19,2) DEFAULT NULL,
  `total_quantity` int(11) DEFAULT NULL,
  `currency` varchar(3) DEFAULT NULL,
  `exchange_rate` decimal(19,6) DEFAULT NULL,
  `billing_address_id` bigint(20) DEFAULT NULL,
  `customer_id` bigint(20) DEFAULT NULL,
  `shipping_address_id` bigint(20) DEFAULT NULL,
  `status` varchar(128) DEFAULT NULL,
  `date_created` datetime(6) DEFAULT NULL,
  `last_updated` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK_billing_address_id` (`billing_address_id`),
  UNIQUE KEY `UK_shipping_address_id` (`shipping_address_id`),
  KEY `K_customer_id` (`customer_id`),
  CONSTRAINT `FK_billing_address_id` FOREIGN KEY (`billing_address_id`) REFERENCES `address` (`id`),
  CONSTRAINT `FK_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `customer` (`id`),
  CONSTRAINT `FK_shipping_address_id` FOREIGN KEY (`shipping_address_id`) REFERENCES `address` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` (`id`, `order_tracking_number`, `total_price`, `total_quantity`, `billing_address_id`, `customer_id`, `shipping_address_id`, `status`, `date_created`, `last_updated`) VALUES (1,'bdadbd3f-3d25-4b96-86e2-a3ac89d4485e',27.98,2,1,1,2,NULL,'2026-11-30 18:20:19.994000','2026-11-30 18:20:19.994000'),(2,'9c963531-7a42-4d87-8c22-6fce430b257e',64.96,4,3,2,4,NULL,'2026-11-30 23:08:30.283000','2026-11-30 23:08:30.283000'),(3,'2807e1f7-e991-4ad9-8375-f696607bb143',81.95,5,5,3,6,NULL,'2026-11-30 23:35:38.690000','2026-11-30 23:35:38.690000'),(4,'fb0b5392-661d-4945-be26-f7876645a390',69.96,4,7,4,8,NULL,'2026-11-30 23:40:44.129000','2026-11-30 23:40:44.129000'),(5,'0524a727-b457-46ac-9a6e-d68115053c90',41.97,3,9,5,10,NULL,'2026-12-01 05:23:38.659000','2026-12-01 05:23:38.659000'),(6,'950a892b-b26b-4c6c-ba5e-b314e173afaf',20.99,1,11,6,12,NULL,'2026-12-01 06:10:20.245000','2026-12-01 06:10:20.245000'),(7,'6a84b95a-d57e-43c6-b276-818b88535b8d',14.99,1,13,7,14,NULL,'2026-12-01 06:18:19.816000','2026-12-01 06:18:19.816000'),(8,'a7042179-14b2-4fd0-b309-d04079c3bc8a',105.94,6,15,8,16,NULL,'2026-12-02 03:11:16.685000','2026-12-02 03:11:16.685000'),(9,'30f54e50-fda3-42e8-bc9d-555b3756638e',28.98,2,17,9,18,'PLACED','2026-12-02 04:53:27.112000','2026-12-02 04:53:27.112000'),(10,'81d7457f-9efd-4d5b-aa4e-58fe94452450',29.98,2,19,9,20,'PLACED','2026-12-02 04:58:05.343000','2026-12-02 04:58:05.343000'),(11,'fb3e3cb1-9303-489d-8023-c9b14a83c0a1',35.98,2,21,9,22,'PLACED','2026-12-02 09:06:29.474000','2026-12-02 09:06:29.474000'),(12,'bb018333-c1ba-4e93-a531-b420db067815',37.98,2,23,9,24,'PLACED','2026-12-02 09:08:41.727000','2026-12-02 09:08:41.727000'),(13,'2e68c21b-a20a-4c3e-b807-8875837fc02b',34.98,2,25,9,26,'PLACED','2026-12-02 15:15:15.949000','2026-12-02 15:15:15.949000');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-02 16:11:10
