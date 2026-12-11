INSERT INTO locations(id,name_es,name_en,created_at,updated_at) VALUES
('palma-soriano','Palma Soriano','Palma Soriano',UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('mella','Mella','Mella',UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('san-luis','San Luis','San Luis',UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('contramaestre','Contramaestre','Contramaestre',UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('santiago-de-cuba','Santiago de Cuba','Santiago de Cuba',UTC_TIMESTAMP(),UTC_TIMESTAMP())
ON DUPLICATE KEY UPDATE name_es=VALUES(name_es),name_en=VALUES(name_en),updated_at=UTC_TIMESTAMP();

INSERT INTO categories(id,name_es,name_en,sort_order,created_at,updated_at) VALUES
('services','Servicios','Services',10,UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('products','Productos','Products',20,UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('jobs','Empleo','Jobs',30,UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('housing','Vivienda','Housing',40,UTC_TIMESTAMP(),UTC_TIMESTAMP())
ON DUPLICATE KEY UPDATE name_es=VALUES(name_es),name_en=VALUES(name_en),updated_at=UTC_TIMESTAMP();

INSERT INTO subcategories(id,category_id,name_es,name_en,sort_order,created_at,updated_at) VALUES
('repair','services','Reparaciones','Repairs',10,UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('food','products','Alimentos','Food',10,UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('electronics','products','Electrónica','Electronics',20,UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('employment','jobs','Ofertas de empleo','Employment',10,UTC_TIMESTAMP(),UTC_TIMESTAMP()),
('rentals','housing','Alquileres','Rentals',10,UTC_TIMESTAMP(),UTC_TIMESTAMP())
ON DUPLICATE KEY UPDATE name_es=VALUES(name_es),name_en=VALUES(name_en),updated_at=UTC_TIMESTAMP();
