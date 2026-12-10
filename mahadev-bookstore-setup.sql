
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `mahadev_bookstore` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `mahadev_bookstore`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE IF NOT EXISTS `books` (
  `id` varchar(100) NOT NULL,
  `category_id` bigint(20) unsigned NOT NULL,
  `title` varchar(255) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `author` varchar(255) NOT NULL,
  `semester` tinyint(3) unsigned DEFAULT NULL,
  `sort_order` int(10) unsigned NOT NULL DEFAULT 0,
  `price` decimal(10,2) NOT NULL,
  `description` text NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_books_category` (`category_id`,`semester`),
  CONSTRAINT `fk_books_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE IF NOT EXISTS `cart` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cart_key` varchar(128) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `book_id` varchar(100) NOT NULL,
  `quantity` tinyint(3) unsigned NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cart_key_book` (`cart_key`,`book_id`),
  KEY `fk_cart_user` (`user_id`),
  KEY `fk_cart_book` (`book_id`),
  CONSTRAINT `fk_cart_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`),
  CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE IF NOT EXISTS `categories` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `slug` varchar(120) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(254) NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE IF NOT EXISTS `delivery` (
  `order_id` bigint(20) unsigned NOT NULL,
  `tracking_number` varchar(100) DEFAULT NULL,
  `carrier` varchar(100) DEFAULT NULL,
  `status` varchar(32) NOT NULL,
  `current_location` varchar(255) NOT NULL,
  `estimated_delivery_at` datetime DEFAULT NULL,
  `delivered_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`order_id`),
  UNIQUE KEY `tracking_number` (`tracking_number`),
  KEY `idx_delivery_status` (`status`,`estimated_delivery_at`),
  CONSTRAINT `fk_delivery_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `book_id` varchar(100) NOT NULL,
  `title_snapshot` varchar(255) NOT NULL,
  `author_snapshot` varchar(255) NOT NULL,
  `quantity` tinyint(3) unsigned NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_order_items_book` (`order_id`,`book_id`),
  KEY `fk_order_items_book` (`book_id`),
  CONSTRAINT `fk_order_items_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE IF NOT EXISTS `orders` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `public_id` varchar(100) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `session_key` varchar(128) NOT NULL,
  `customer_name` varchar(100) NOT NULL,
  `customer_email` varchar(254) NOT NULL,
  `account_email` varchar(254) NOT NULL,
  `phone` varchar(24) NOT NULL,
  `address` varchar(300) NOT NULL,
  `city` varchar(100) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `payment_method` varchar(32) NOT NULL,
  `status` varchar(32) NOT NULL DEFAULT 'Pending',
  `quick_order` tinyint(1) NOT NULL DEFAULT 0,
  `legacy_id` varchar(100) DEFAULT NULL,
  `legacy_owner` varchar(150) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `public_id` (`public_id`),
  UNIQUE KEY `uq_orders_legacy_owner` (`legacy_owner`,`legacy_id`),
  KEY `idx_orders_owner` (`user_id`,`session_key`,`created_at`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE IF NOT EXISTS `payments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `provider` varchar(32) NOT NULL,
  `status` varchar(32) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `currency` char(3) NOT NULL DEFAULT 'INR',
  `gateway_order_id` varchar(64) DEFAULT NULL,
  `gateway_payment_id` varchar(64) DEFAULT NULL,
  `signature` char(64) DEFAULT NULL,
  `receipt_token` char(64) DEFAULT NULL,
  `payment_method` varchar(64) DEFAULT NULL,
  `paid_at` datetime DEFAULT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `gateway_order_id` (`gateway_order_id`),
  UNIQUE KEY `gateway_payment_id` (`gateway_payment_id`),
  UNIQUE KEY `receipt_token` (`receipt_token`),
  KEY `fk_payments_order` (`order_id`),
  KEY `idx_payment_receipt` (`receipt_token`),
  CONSTRAINT `fk_payments_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(254) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
CREATE TABLE IF NOT EXISTS `customer_profiles` (
  `user_id` bigint(20) unsigned NOT NULL,
  `phone` varchar(24) DEFAULT NULL,
  `address` varchar(300) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_customer_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `wishlists` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `wishlist_key` varchar(128) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `book_id` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wishlist_key_book` (`wishlist_key`,`book_id`),
  KEY `idx_wishlist_user` (`user_id`),
  KEY `idx_wishlist_book` (`book_id`),
  CONSTRAINT `fk_wishlist_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_wishlist_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `book_id` varchar(100) NOT NULL,
  `customer_name` varchar(100) DEFAULT NULL,
  `book_name` varchar(255) DEFAULT NULL,
  `rating` tinyint(3) unsigned NOT NULL,
  `comment` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_review_user_book` (`user_id`,`book_id`),
  KEY `idx_review_book` (`book_id`,`created_at`),
  CONSTRAINT `fk_review_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_review_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `admins` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(254) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

DELETE FROM `books` WHERE `id` LIKE 'mca-sem5-%' OR `id` LIKE 'mca-sem6-%';


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

INSERT IGNORE INTO `categories` VALUES (1,'12 COMMERCE','12-commerce'),(2,'BCA','bca'),(3,'MCA','mca'),(4,'GENERAL KNOWLEDGE','general-knowledge');

INSERT IGNORE INTO `books` VALUES ('accountancy',1,'Accountancy: Class 12','Accountancy','T. S. Grewal',NULL,0,699.00,'Practice the principles and problems of Class 12 accountancy, including partnership accounts, company accounts, and financial statement analysis. Designed to support careful revision and exam preparation.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('applied-mathematics',1,'Applied Mathematics: Class 12','Applied Mathematics','R. D. Sharma',NULL,5,575.00,'Practice financial mathematics, algebra, calculus, probability, and statistics through applied problems relevant to commerce and everyday decision-making.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem1-basic-mathematics',2,'Basic Mathematics','Basic Mathematics','B. S. Grewal',1,11,399.00,'A focused BCA Semester 1 guide to Basic Mathematics, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem1-english',2,'English','English','P. C. Wren & H. Martin',1,12,299.00,'A focused BCA Semester 1 guide to English, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem1-fundamental-computer-organisation',2,'Fundamental of Computer Organisation','Fundamental of Computer Organisation','V. Rajaraman',1,10,449.00,'A focused BCA Semester 1 guide to Fundamental of Computer Organisation, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem1-history-computer-india',2,'History of Computer in India','History of Computer in India','V. Rajaraman',1,14,399.00,'A focused BCA Semester 1 guide to History of Computer in India, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem1-office-automation',2,'Office Automation','Office Automation','S. K. Bansal',1,8,399.00,'A focused BCA Semester 1 guide to Office Automation, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem1-time-management',2,'Time Management','Time Management','Brian Tracy',1,13,349.00,'A focused BCA Semester 1 guide to Time Management, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-basic-statistics',2,'Basic Statistics','Basic Statistics','S. C. Gupta',2,24,399.00,'A focused BCA Semester 2 guide to Basic Statistics, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-business-communication',2,'Business Communication','Business Communication','Meenakshi Raman',2,20,399.00,'A focused BCA Semester 2 guide to Business Communication, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-c-programming-ii',2,'C Programming-II','C Programming-II','E. Balagurusamy',2,22,449.00,'A focused BCA Semester 2 guide to C Programming-II, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-computer-organisation-ii',2,'Fundamental of Computer Organisation-II','Fundamental of Computer Organisation-II','William Stallings',2,23,699.00,'A focused BCA Semester 2 guide to Fundamental of Computer Organisation-II, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-computer-organization',2,'Computer Organization and Architecture','Computer Organization and Architecture','William Stallings',2,17,699.00,'A focused BCA Semester 2 guide to Computer Organization and Architecture, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-digital-logic',2,'Digital Logic Design','Digital Logic','M. Morris Mano',2,16,549.00,'Learn number systems, Boolean algebra, logic gates, combinational circuits, and sequential design through clear examples and practice.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-english-communication',2,'English Communication','English Communication','Meenakshi Raman & Sangeeta Sharma',2,25,399.00,'A focused BCA Semester 2 guide to English Communication, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-environmental-science',2,'Environmental Science','Environmental Science','Erach Bharucha',2,27,299.00,'A focused BCA Semester 2 guide to Environmental Science, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-internet-technology',2,'Introduction to Internet Technology','Introduction to Internet Technology','Behrouz A. Forouzan',2,26,499.00,'A focused BCA Semester 2 guide to Introduction to Internet Technology, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-numerical-methods',2,'Numerical Methods','Numerical Methods','S. S. Sastry',2,18,549.00,'A focused BCA Semester 2 guide to Numerical Methods, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-unix-shell',2,'Unix and Shell Programming','Unix and Shell Programming','Yashavant Kanetkar',2,19,449.00,'A focused BCA Semester 2 guide to Unix and Shell Programming, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem2-web-designing',2,'Web Designing','Web Designing','Jon Duckett',2,21,499.00,'A focused BCA Semester 2 guide to Web Designing, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-computer-architecture',2,'Computer Architecture','Computer Architecture','M. Morris Mano',3,33,649.00,'A focused BCA Semester 3 guide to Computer Architecture, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-cpp-programming',2,'C++ Programming: From Problem Analysis to Program Design','C++','D. S. Malik',3,34,699.00,'A focused BCA Semester 3 guide to C++ Programming: From Problem Analysis to Program Design, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-data-file-structure',2,'Data and File Structure','Data and File Structure','Reema Thareja',3,35,549.00,'A focused BCA Semester 3 guide to Data and File Structure, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-english-communication',2,'Technical Communication: Principles and Practice','English Communication','Meenakshi Raman & Sangeeta Sharma',3,38,399.00,'A focused BCA Semester 3 guide to Technical Communication: Principles and Practice, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-indian-business-models',2,'Indian Models of Business','Indian Models of Business','Francis Cherunilam',3,40,399.00,'A focused BCA Semester 3 guide to Indian Models of Business, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-management-information-systems',2,'Management Information Systems','Management Information Systems','Kenneth C. Laudon & Jane P. Laudon',3,32,899.00,'A focused BCA Semester 3 guide to Management Information Systems, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-multimedia',2,'Multimedia: Computing, Communications & Applications','Multimedia','Ralf Steinmetz & Klara Nahrstedt',3,37,799.00,'A focused BCA Semester 3 guide to Multimedia: Computing, Communications & Applications, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-oop-cpp',2,'Object-Oriented Programming with C++','Object-Oriented Programming','E. Balagurusamy',3,29,499.00,'Build programming skills with classes, objects, inheritance, polymorphism, and practical C++ examples.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-operating-system',2,'Operating System Concepts','Operating System','Abraham Silberschatz, Peter B. Galvin & Greg Gagne',3,36,899.00,'A focused BCA Semester 3 guide to Operating System Concepts, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-photoshop',2,'Adobe Photoshop Classroom in a Book','Photoshop','Andrew Faulkner & Conrad Chavez',3,39,899.00,'A focused BCA Semester 3 guide to Adobe Photoshop Classroom in a Book, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-python-programming',2,'Python Programming','Python Programming','Eric Matthes',3,30,599.00,'A focused BCA Semester 3 guide to Python Programming, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem3-system-analysis',2,'Systems Analysis and Design','Systems Analysis and Design','Kenneth E. Kendall & Julie E. Kendall',3,31,799.00,'A focused BCA Semester 3 guide to Systems Analysis and Design, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-business-marketing',2,'Marketing Management','Business Marketing','Philip Kotler & Kevin Lane Keller',4,50,899.00,'A focused BCA Semester 4 guide to Marketing Management, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-computer-graphics',2,'Computer Graphics','Computer Graphics','Donald Hearn & M. Pauline Baker',4,45,749.00,'A focused BCA Semester 4 guide to Computer Graphics, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-cpp',2,'C++ Primer','C++','Stanley B. Lippman, Josée Lajoie & Barbara E. Moo',4,48,899.00,'A focused BCA Semester 4 guide to C++ Primer, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-cyber-security',2,'Cyber Security Fundamentals','Cyber Security Fundamentals','William Stallings',4,46,699.00,'A focused BCA Semester 4 guide to Cyber Security Fundamentals, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-data-file-structure',2,'Data Structures Using C++','Data and File Structure','D. S. Malik',4,49,649.00,'A focused BCA Semester 4 guide to Data Structures Using C++, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-effective-waste-management',2,'Effective Waste Management','Effective Waste Management','George Tchobanoglous & Frank Kreith',4,53,649.00,'A focused BCA Semester 4 guide to Effective Waste Management, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-english-communication',2,'English Communication Skills','English Communication','Meenakshi Raman & Sangeeta Sharma',4,51,399.00,'A focused BCA Semester 4 guide to English Communication Skills, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-operating-systems',2,'Operating Systems','Operating Systems','Abraham Silberschatz, Peter B. Galvin & Greg Gagne',4,41,899.00,'Explore processes, memory, concurrency, file systems, and operating system design with a trusted academic reference.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-social-media-marketing',2,'Social Media Marketing: A Strategic Approach','Social Media Marketing','Melissa Barker, Donald Barker, Nicholas Bormann & Krista Neher',4,52,699.00,'A focused BCA Semester 4 guide to Social Media Marketing: A Strategic Approach, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-software-engineering',2,'Software Engineering','Software Engineering','Ian Sommerville',4,42,799.00,'Understand software processes, requirements, architecture, testing, and maintenance with practical engineering methods.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-system-analysis-design',2,'System Analysis and Design','System Analysis and Design','Alan Dennis, Barbara Haley Wixom & Roberta M. Roth',4,47,799.00,'A focused BCA Semester 4 guide to System Analysis and Design, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-theory-computation',2,'Theory of Computation','Theory of Computation','Michael Sipser',4,43,699.00,'A focused BCA Semester 4 guide to Theory of Computation, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem4-web-programming',2,'Web Programming','Web Programming','Jon Duckett',4,44,599.00,'A focused BCA Semester 4 guide to Web Programming, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-cloud-computing',2,'Cloud Computing','Cloud Computing','Thomas Erl, Ricardo Puttini & Zaigham Mahmood',5,58,899.00,'A focused BCA Semester 5 guide to Cloud Computing, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-core-java',2,'Core Java, Volume I: Fundamentals','Core Java','Cay S. Horstmann',5,61,799.00,'A focused BCA Semester 5 guide to Core Java, Volume I: Fundamentals, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-cyber-security',2,'Cyber Security','Cyber Security','William Stallings & Lawrie Brown',5,65,749.00,'A focused BCA Semester 5 guide to Cyber Security, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-data-communication-networking',2,'Data Communications and Networking','Data Communication and Networking','Behrouz A. Forouzan',5,63,699.00,'A focused BCA Semester 5 guide to Data Communications and Networking, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-data-warehousing',2,'Data Warehousing and Mining','Data Warehousing and Mining','Jiawei Han & Micheline Kamber',5,59,899.00,'A focused BCA Semester 5 guide to Data Warehousing and Mining, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-database-technology-india',2,'Database Technology in India','Database Technology in India','V. Rajaraman',5,62,499.00,'A focused BCA Semester 5 guide to Database Technology in India, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-information-security',2,'Information Security','Information Security','Mark Stamp',5,56,799.00,'A focused BCA Semester 5 guide to Information Security, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-php',2,'PHP and MySQL Web Development','PHP','Luke Welling & Laura Thomson',5,60,699.00,'A focused BCA Semester 5 guide to PHP and MySQL Web Development, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-software-engineering',2,'Software Engineering','Software Engineering','Ian Sommerville',5,64,799.00,'A focused BCA Semester 5 guide to Software Engineering, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-software-testing',2,'Software Testing','Software Testing','Glenford J. Myers, Corey Sandler & Tom Badgett',5,57,749.00,'A focused BCA Semester 5 guide to Software Testing, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem5-web-technologies',2,'Web Technologies','Web Technologies','Uttam K. Roy',5,55,599.00,'Explore the foundations of the web, HTML, CSS, JavaScript, client-server systems, and modern web development.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-advanced-java',2,'Advanced Java Programming','Advanced Java','Cay S. Horstmann',6,72,899.00,'A focused BCA Semester 6 guide to Advanced Java Programming, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-android-development',2,'Android Application Development','Android Application Development','Reto Meier',6,69,799.00,'A focused BCA Semester 6 guide to Android Application Development, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-artificial-intelligence',2,'Artificial Intelligence','Artificial Intelligence','Stuart Russell & Peter Norvig',6,68,999.00,'A focused BCA Semester 6 guide to Artificial Intelligence, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-aspnet',2,'ASP.NET Core in Action','ASP.NET','Andrew Lock',6,74,999.00,'A focused BCA Semester 6 guide to ASP.NET Core in Action, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-data-analytics',2,'Data Analytics','Data Analytics','Anil Maheshwari',6,70,699.00,'A focused BCA Semester 6 guide to Data Analytics, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-english',2,'English for Professional Communication','English','Meenakshi Raman & Sangeeta Sharma',6,76,399.00,'A focused BCA Semester 6 guide to English for Professional Communication, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-java',2,'Java: The Complete Reference','Java Programming','Herbert Schildt',6,66,899.00,'A comprehensive guide to Java syntax, object-oriented programming, libraries, and application development.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-mis',2,'Management Information Systems: Managing the Digital Firm','MIS (Management Information System)','Kenneth C. Laudon & Jane P. Laudon',6,75,899.00,'A focused BCA Semester 6 guide to Management Information Systems: Managing the Digital Firm, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-mobile-computing',2,'Mobile Computing','Mobile Computing','Raj Kamal',6,67,749.00,'Study mobile architectures, wireless communication, mobile networks, and application concepts in a practical reference.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-plsql',2,'Oracle PL/SQL Programming','PL/SQL','Steven Feuerstein & Bill Pribyl',6,73,799.00,'A focused BCA Semester 6 guide to Oracle PL/SQL Programming, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('bca-sem6-project-management',2,'IT Project Management','IT Project Management','Kathy Schwalbe',6,71,749.00,'A focused BCA Semester 6 guide to IT Project Management, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('business-studies',1,'Business Studies: Class 12','Business Studies','Poonam Gandhi',NULL,1,495.00,'A thorough guide to management principles, business environments, marketing, and finance. Clear explanations and chapter-based coverage make it easier to understand the world of business.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('c-programming',2,'C Programming','C Programming','E. Balagurusamy',1,9,399.00,'A clear, structured introduction to C programming, covering core concepts, control structures, functions, arrays, pointers, and practical problem-solving. A trusted foundation for students beginning their computer science journey.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('computer-networks',2,'Computer Networks','Computer Networks','Andrew S. Tanenbaum',5,54,625.00,'A student-friendly path through network architecture, protocols, the internet, and wireless systems. Learn the ideas behind how devices communicate, from fundamental models to real-world networks.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('data-structures',2,'Data Structures Using C','Data Structures','Reema Thareja',2,15,549.00,'Understand how data is organized and processed through approachable explanations of lists, stacks, queues, trees, graphs, and algorithms, with examples that build confidence in implementation.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('dbms',2,'Database Management Systems','Database Management','Raghu Ramakrishnan',3,28,475.00,'Explore relational database concepts, SQL, data modelling, normalization, transactions, and system design. An excellent companion for learning how modern applications store and work with information.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('economics',1,'Introductory Economics','Economics','Sandeep Garg',NULL,2,525.00,'Build a strong understanding of introductory macroeconomics and the Indian economy, from national income and money to government budgets and development. Helpful for classwork and revision alike.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('english-core',1,'English Core: Class 12','English','NCERT',NULL,4,325.00,'Build reading, writing, and literary analysis skills with the prescribed Class 12 English Core texts, including prose, poetry, and practical writing practice.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('entrepreneurship',1,'Entrepreneurship: Class 12','Entrepreneurship','CBSE Study Guide',NULL,6,399.00,'Explore entrepreneurial opportunities, business planning, enterprise development, and marketing with focused Class 12 learning and revision support.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('gk-computer-awareness',4,'Objective Computer Awareness','Objective Computer Awareness','Arihant Experts',NULL,117,325.00,'Practice computer fundamentals, hardware, software, networking, internet concepts, and digital literacy for competitive examinations.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('gk-current-affairs-2026',4,'Current Affairs & Events 2026','Current Affairs & Events 2026','Pratiyogita Darpan Editorial Team',NULL,114,275.00,'A concise yearbook of significant national and international events, public policy, appointments, and developments for exam preparation.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('gk-general-awareness-2026',4,'General Awareness Manual 2026','General Awareness Manual 2026','Disha Experts',NULL,120,299.00,'Strengthen awareness of institutions, culture, environment, economy, science, and the facts commonly covered in general-knowledge tests.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('gk-general-knowledge-2026',4,'General Knowledge 2026','General Knowledge 2026','Manohar Pandey',NULL,113,395.00,'Build a broad foundation across India, the world, important institutions, awards, sports, and key facts for competitive exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('gk-general-science',4,'General Science for Competitive Exams','General Science for Competitive Exams','Lucent Publications',NULL,115,325.00,'Review core concepts from physics, chemistry, biology, and everyday science through clear explanations and focused revision.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('gk-geography',4,'Certificate Physical and Human Geography','Certificate Physical and Human Geography','Goh Cheng Leong',NULL,119,450.00,'Understand landforms, climate, natural systems, and human geography through an accessible introduction to the physical world.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('gk-indian-history',4,'A Brief History of Modern India','A Brief History of Modern India','Rajiv Ahir',NULL,118,399.00,'Trace the major events, movements, and people that shaped modern India in a focused reference for history learners and exam candidates.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('gk-technology-innovation',4,'Technology & Innovation: A Student\'s Guide','Technology & Innovation: A Student\'s Guide','DK Editors',NULL,116,499.00,'Explore the ideas shaping modern life, from communication networks and automation to clean energy and emerging technologies.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('informatics-practices',1,'Informatics Practices: Class 12','Informatics Practices','Sumita Arora',NULL,7,499.00,'Learn data handling, Python programming, database concepts, and information technology applications through clear explanations and practical exercises.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem1-advanced-data-structures',3,'Advanced Data Structures','Advanced Data Structures','Peter Brass',1,79,849.00,'A focused MCA Semester 1 guide to Advanced Data Structures, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem1-advanced-databases',3,'Advanced Database Systems','Advanced Database Systems','Carlo Zaniolo, Stefano Ceri & Christos Faloutsos',1,80,999.00,'A focused MCA Semester 1 guide to Advanced Database Systems, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem1-computer-architecture',3,'Computer Architecture','Computer Architecture','John L. Hennessy & David A. Patterson',1,82,1099.00,'A focused MCA Semester 1 guide to Computer Architecture, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem1-discrete-mathematics',3,'Discrete Mathematics and Its Applications','Discrete Mathematics','Kenneth H. Rosen',1,77,899.00,'Build a foundation in logic, sets, relations, counting, graph theory, and discrete probability. This reference supports the mathematical foundations commonly taught in the first semester of MCA programs.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem1-oop-java',3,'Object-Oriented Programming with Java','Object-Oriented Programming with Java','Herbert Schildt',1,81,799.00,'A focused MCA Semester 1 guide to Object-Oriented Programming with Java, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem1-programming-c',3,'Programming in ANSI C','Programming in C','E. Balagurusamy',1,78,449.00,'Learn structured programming with clear coverage of expressions, control flow, functions, arrays, pointers, structures, and file handling. Includes a practical foundation for early programming coursework.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem2-algorithm-design',3,'Algorithm Design and Analysis','Algorithm Design and Analysis','Anany Levitin',2,85,899.00,'A focused MCA Semester 2 guide to Algorithm Design and Analysis, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem2-computer-graphics',3,'Computer Graphics','Computer Graphics','Donald Hearn & M. Pauline Baker',2,88,799.00,'A focused MCA Semester 2 guide to Computer Graphics, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem2-computer-organization',3,'Computer Organization and Architecture','Computer Organization','William Stallings',2,84,749.00,'Explore processor structure, instruction sets, memory hierarchy, input/output, and parallel processing. This text introduces the hardware concepts behind modern computer systems.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem2-data-structures',3,'Data Structures and Algorithm Analysis in C++','Data Structures','Mark Allen Weiss',2,83,799.00,'Study lists, trees, hashing, priority queues, graphs, and algorithm analysis with implementation-focused explanations. A strong companion for data structures and algorithms coursework.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem2-statistical-computing',3,'Statistical Computing','Statistical Computing','Maria L. Rizzo',2,86,849.00,'A focused MCA Semester 2 guide to Statistical Computing, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem2-web-technologies',3,'Web Technologies','Web Technologies','Uttam K. Roy',2,87,699.00,'A focused MCA Semester 2 guide to Web Technologies, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem3-advanced-java',3,'Advanced Java Programming','Advanced Java Programming','Cay S. Horstmann',3,92,849.00,'A focused MCA Semester 3 guide to Advanced Java Programming, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem3-compiler-design',3,'Compiler Design','Compiler Design','Alfred V. Aho, Monica S. Lam, Ravi Sethi & Jeffrey D. Ullman',3,94,1099.00,'A focused MCA Semester 3 guide to Compiler Design, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem3-computer-networks',3,'Computer Networks','Computer Networks','Andrew S. Tanenbaum & David J. Wetherall',3,91,899.00,'A focused MCA Semester 3 guide to Computer Networks, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem3-data-mining',3,'Data Mining','Data Mining','Jiawei Han, Micheline Kamber & Jian Pei',3,93,999.00,'A focused MCA Semester 3 guide to Data Mining, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem3-database-systems',3,'Database System Concepts','Database Systems','Abraham Silberschatz, Henry F. Korth & S. Sudarshan',3,90,999.00,'Build database knowledge across relational models, SQL, transactions, storage, indexing, and distributed data. A comprehensive reference for database systems coursework.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem3-operating-systems',3,'Operating System Concepts','Operating Systems','Abraham Silberschatz, Peter B. Galvin & Greg Gagne',3,89,1099.00,'Understand processes, threads, memory management, concurrency, file systems, and security through a thorough introduction to modern operating systems and their design.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem4-artificial-intelligence',3,'Artificial Intelligence','Artificial Intelligence','Stuart Russell & Peter Norvig',4,97,1199.00,'A focused MCA Semester 4 guide to Artificial Intelligence, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem4-computer-networks',3,'Computer Networks','Computer Networks','Andrew S. Tanenbaum & David J. Wetherall',4,96,849.00,'Explore network architectures, protocols, wireless systems, and the internet, from foundational models to practical network design and operation.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem4-distributed-systems',3,'Distributed Systems','Distributed Systems','Andrew S. Tanenbaum & Maarten Van Steen',4,98,999.00,'A focused MCA Semester 4 guide to Distributed Systems, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem4-information-security',3,'Information Security','Information Security','William Stallings',4,100,899.00,'A focused MCA Semester 4 guide to Information Security, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem4-software-engineering',3,'Software Engineering','Software Engineering','Ian Sommerville',4,95,899.00,'Study software processes, requirements, architecture, testing, maintenance, and agile development. This text connects engineering principles with the design of reliable software systems.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem4-web-engineering',3,'Web Engineering','Web Engineering','Roger S. Pressman & David Lowe',4,99,899.00,'A focused MCA Semester 4 guide to Web Engineering, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem5-artificial-intelligence',3,'Artificial Intelligence: A Modern Approach','Artificial Intelligence','Stuart Russell & Peter Norvig',5,101,1199.00,'An introduction to intelligent agents, search, knowledge representation, reasoning, planning, and learning. Useful for advanced study of artificial intelligence concepts and applications.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem5-big-data-analytics',3,'Big Data Analytics','Big Data Analytics','Seema Acharya & Subhashini Chellappan',5,106,999.00,'A focused MCA Semester 5 guide to Big Data Analytics, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem5-cloud-architecture',3,'Cloud Computing Architecture','Cloud Computing Architecture','Rajkumar Buyya, Christian Vecchiola & S. Thamarai Selvi',5,104,1099.00,'A focused MCA Semester 5 guide to Cloud Computing Architecture, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem5-design-patterns',3,'Design Patterns: Elements of Reusable Object-Oriented Software','Design Patterns','Erich Gamma, Richard Helm, Ralph Johnson & John Vlissides',5,102,999.00,'Learn reusable object-oriented design solutions and the principles behind applying them. The patterns provide a practical reference for software architecture and application development.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem5-machine-learning',3,'Machine Learning','Machine Learning','Ethem Alpaydin',5,103,1099.00,'A focused MCA Semester 5 guide to Machine Learning, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem5-mobile-applications',3,'Mobile Application Development','Mobile Application Development','Jeff McWherter & Scott Gowell',5,105,899.00,'A focused MCA Semester 5 guide to Mobile Application Development, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem6-cloud-computing',3,'Cloud Computing: Concepts, Technology & Architecture','Cloud Computing','Thomas Erl, Ricardo Puttini & Zaigham Mahmood',6,108,1099.00,'Explore cloud architecture, service models, virtualization, and deployment patterns. A technical reference for understanding how scalable cloud environments are designed and operated.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem6-deep-learning',3,'Deep Learning','Deep Learning','Ian Goodfellow, Yoshua Bengio & Aaron Courville',6,109,1299.00,'A focused MCA Semester 6 guide to Deep Learning, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem6-internet-of-things',3,'Internet of Things','Internet of Things','Arshdeep Bahga & Vijay Madisetti',6,110,999.00,'A focused MCA Semester 6 guide to Internet of Things, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem6-machine-learning',3,'Machine Learning','Machine Learning','Tom M. Mitchell',6,107,799.00,'Understand core machine-learning ideas including concept learning, neural networks, Bayesian methods, and instance-based learning, with connections to practical computing.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem6-natural-language-processing',3,'Natural Language Processing','Natural Language Processing','Daniel Jurafsky & James H. Martin',6,111,1199.00,'A focused MCA Semester 6 guide to Natural Language Processing, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('mca-sem6-project-management',3,'Project Management and Research Methods','Project Management and Research Methods','Kathy Schwalbe',6,112,899.00,'A focused MCA Semester 6 guide to Project Management and Research Methods, with clear explanations, examples, and practice for coursework and exams.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48'),('statistics',1,'Statistics for Economics','Statistics','S. P. Gupta',NULL,3,425.00,'Make sense of data with an accessible introduction to collection, presentation, averages, dispersion, correlation, and index numbers. A practical resource for building essential statistical skills.',1,'2026-12-09 10:37:48','2026-12-09 10:37:48');
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

