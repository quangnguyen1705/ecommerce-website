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
-- Table structure for table `address`
--

DROP TABLE IF EXISTS `address`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `address` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `city` varchar(255) DEFAULT NULL,
  `country` varchar(255) DEFAULT NULL,
  `state` varchar(255) DEFAULT NULL,
  `street` varchar(255) DEFAULT NULL,
  `zip_code` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `address`
--

LOCK TABLES `address` WRITE;
/*!40000 ALTER TABLE `address` DISABLE KEYS */;
INSERT INTO `address` VALUES (1,'San Jose','United States','California','123 Test Street','95121'),(2,'San Jose','United States','California','123 Test Street','95121'),(3,'San Jose','United States','California','1321 Ebano Ct','95121'),(4,'San Jose','United States','California','1321 Ebano Ct','95121'),(5,'San JOse','Canada','Manitoba','1222 Ebano Ct','K1A 0B1'),(6,'San JOse','Canada','Manitoba','1222 Ebano Ct','K1A 0B1'),(7,'San Jose','United States','California','1321 Ebano Ct','95121'),(8,'San Jose','United States','California','1321 Ebano Ct','95121'),(9,'San Jose','United States','California','1321 Ebano Ct','95121'),(10,'San Jose','United States','California','1321 Ebano Ct','95121'),(11,'San Jose','United States','California','1321 Ebano Ct','95121'),(12,'San Jose','United States','California','1321 Ebano Ct','95121'),(13,'San Jose','United States','California','1321 Eabno Ct','95121'),(14,'San Jose','United States','California','1321 Eabno Ct','95121'),(15,'San Jose','United States','California','1321 Ebano Ct','95121'),(16,'San Jose','United States','California','1321 Ebano Ct','95121'),(17,'San Jose','United States','California','100 Test Street','95112'),(18,'San Jose','United States','California','100 Test Street','95112'),(19,'San Jose','United States','California','100 Test Street','95112'),(20,'San Jose','United States','California','100 Test Street','95112'),(21,'San Jose','United States','California','12345 Ebano Ct','95121'),(22,'San Jose','United States','California','12345 Ebano Ct','95121'),(23,'San Jose','United States','California','12345 Court','95121'),(24,'San Jose','United States','California','4567 Ebano Ct','95123'),(25,'San Jose','United States','California','5467 Ebano Ct','95321'),(26,'San Jose','United States','California','1321 Ebano Ct','95121');
/*!40000 ALTER TABLE `address` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-02 16:11:09
