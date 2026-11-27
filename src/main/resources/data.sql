-- 1. Insert Categories
INSERT INTO categories (id, name) VALUES
(1, 'Laptop & Komputer'),
(2, 'Smartphone & Tablet'),
(3, 'Aksesoris & Periferal'),
(4, 'Audio & Wearable');

-- 2. Insert Products (10 Dummy Data)
INSERT INTO products (id, name, price, specs, ai_generated_description, category_id) VALUES
(1, 'ASUS Vivobook 14 A1404', 7899000, 'Intel Core i5-1335U, RAM 8GB DDR4, SSD 512GB NVMe, Layar 14" FHD IPS, Windows 11', NULL, 1),
(2, 'Lenovo ThinkPad E14 Gen 5', 11500000, 'AMD Ryzen 5 7530U, RAM 16GB DDR4, SSD 512GB NVMe, Layar 14" FHD, Fingerprint, Backlit Keyboard', NULL, 1),
(3, 'Acer Aspire 5 Slim A514', 6450000, 'Intel Core i3-1315U, RAM 8GB LPDDR5, SSD 512GB NVMe, Layar 14" FHD IPS, Berat 1.5kg', NULL, 1),
(4, 'MSI Bravo 15 B7ED', 10999000, 'AMD Ryzen 5 7535HS, Radeon RX 6550M 4GB, RAM 16GB DDR5, SSD 512GB, Layar 15.6" FHD 144Hz', NULL, 1),
(5, 'Poco X6 5G', 3799000, 'Snapdragon 7s Gen 2, RAM 12GB, Storage 256GB, Layar AMOLED 6.67" 120Hz, Baterai 5100mAh 67W', NULL, 2),
(6, 'Samsung Galaxy A55 5G', 5999000, 'Exynos 1480, RAM 8GB, Storage 256GB, Layar Super AMOLED 6.6" 120Hz, IP67 Water Resistant', NULL, 2),
(7, 'Xiaomi Pad 6', 4999000, 'Snapdragon 870, RAM 8GB, Storage 256GB, Layar 11" WQHD+ 144Hz, Quad Speakers Dolby Atmos', NULL, 2),
(8, 'Logitech MX Master 3S', 1450000, 'Sensor 8000 DPI, Quiet Clicks, MagSpeed Scroll Wheel, Bluetooth & Logi Bolt, USB-C Rechargeable', NULL, 3),
(9, 'Keychron K2 V2 Mechanical Keyboard', 1290000, 'Layout 75%, Gateron Brown Switch, Hot-swappable, Bluetooth 5.1 & Wired USB-C, White Backlight', NULL, 3),
(10, 'Sony WH-1000XM4 Wireless Headphone', 3499000, 'Active Noise Cancelling (ANC), Baterai 30 Jam, Bluetooth 5.0 Multipoint, LDAC Support, USB-C', NULL, 4);

-- 3. Reset Auto-Increment H2 agar POST produk baru otomatis mulai dari ID 11
ALTER TABLE categories ALTER COLUMN id RESTART WITH 5;
ALTER TABLE products ALTER COLUMN id RESTART WITH 11;