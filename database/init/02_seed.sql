-- =============================================================================
-- Development fixtures. Explicit IDs keep basket references and manual tests stable.
-- =============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

START TRANSACTION;

INSERT INTO products (id, name, description, price, stock) VALUES
    -- Original demo products.
    (1, 'Vezeték nélküli fejhallgató', 'Bluetooth 5.3, 30 óra üzemidő', 24990, 14),
    (2, 'USB-C kábel 1 m', 'Gyorstöltésre alkalmas, fonott borítás', 2490, 3),
    (3, 'Okos konnektor', 'Wi-Fi-s, alkalmazásból vezérelhető', 6990, 0),
    (4, 'Gamer egér', 'Állítható DPI, RGB világítás', 12990, 25),
    -- Phone accessories, cables and chargers.
    (5, 'USB-C kábel 2 m', 'Fonott kábel 100 W-os töltéshez', 3490, 34),
    (6, 'USB-C kábel 3 m', 'Megerősített csatlakozóval', 4490, 17),
    (7, 'USB-A – USB-C kábel', 'Adatátvitelhez és töltéshez', 1990, 62),
    (8, 'USB-C fali töltő 20 W', 'Kompakt töltő egy USB-C kimenettel', 5490, 40),
    (9, 'USB-C fali töltő 30 W', 'Kihajtható csatlakozóval', 7490, 18),
    (10, 'GaN töltő 65 W', 'Két USB-C és egy USB-A kimenet', 17990, 8),
    (11, 'GaN töltő 100 W', 'Négyportos töltő laptophoz és telefonhoz', 26990, 2),
    (12, 'Mágneses telefontartó', 'Szellőzőrácsra pattintható tartó', 5490, 23),
    (13, 'Asztali telefontartó', 'Dönthető, csúszásgátló talppal', 3990, 42),
    (14, 'Vízálló telefontok', 'Átlátszó, nyakpánttal', 2990, 16),
    (15, 'Kijelzővédő üveg 6,1″', 'Tisztítókendővel és felhelyező kerettel', 3290, 30),
    (16, 'Mágneses power bank 5000 mAh', 'Vékony külső akkumulátor vezeték nélküli töltéssel', 14990, 0),
    (17, 'Power bank 10 000 mAh', 'Két kimenet és töltöttségjelző', 12990, 1),
    (18, 'Power bank 20 000 mAh', 'USB-C be- és kimenet, 45 W', 21990, 9),
    (19, 'Autós USB-C töltő', 'Két eszköz egyidejű töltéséhez', 5990, 21),
    (20, 'Kerékpáros telefontartó', 'Állítható rögzítővel és gumipánttal', 6990, 4),
    -- Computer peripherals and storage.
    (21, 'USB-C dokkoló', 'HDMI, Ethernet és négy USB-port', 29990, 12),
    (22, 'USB-C hub 4 port', 'Könnyű alumínium ház', 7990, 26),
    (23, 'USB-A hub 7 port', 'Külső tápegységgel, kapcsolható portokkal', 11990, 6),
    (24, 'HDMI kábel 2 m', '4K felbontás 60 Hz-en', 3990, 49),
    (25, 'DisplayPort kábel 2 m', 'Reteszelhető csatlakozó, DP 1.4', 4990, 20),
    (26, 'USB-C – HDMI adapter', 'Külső kijelző csatlakoztatásához', 7490, 11),
    (27, 'USB-C – Ethernet adapter', 'Gigabites vezetékes kapcsolat', 6990, 0),
    (28, 'Vezeték nélküli egér', 'Csendes gombok, USB-vevőegység', 6990, 32),
    (29, 'Ergonomikus egér', 'Függőleges kialakítás, jobb kézhez', 13990, 5),
    (30, 'Kompakt billentyűzet', 'Magyar kiosztás, vezetékes csatlakozás', 9990, 14),
    (31, 'Mechanikus billentyűzet', 'Cserélhető barna kapcsolók, magyar kiosztás', 34990, 7),
    (32, 'Bluetooth számbillentyűzet', 'Újratölthető, 22 gombos', 8990, 10),
    (33, 'Full HD webkamera', 'Beépített mikrofon és takarófedél', 14990, 19),
    (34, 'Webkamera takaró', NULL, 990, 86),
    (35, 'Állítható notebookállvány', 'Összecsukható, 11–17 hüvelykes gépekhez', 11990, 15),
    (36, 'Notebook hűtőpad', 'Két ventilátor és állítható dőlésszög', 12990, 2),
    (37, 'Memóriakártya-olvasó', 'SD és microSD foglalat USB-C csatlakozóval', 5490, 28),
    (38, 'microSD kártya 128 GB', 'UHS-I kártya SD-adapterrel', 6990, 55),
    (39, 'USB pendrive 64 GB', 'Forgatható fémház', 4490, 45),
    (40, 'Külső SSD 1 TB', 'USB 3.2 csatlakozó, ütésálló tok', 39990, 9),
    -- Audio and video.
    (41, 'Külső SSD 2 TB', 'USB-C csatlakozó, 1050 MB/s olvasás', 68990, 3),
    (42, 'Bluetooth fülhallgató', 'Töltőtokkal és három méretű illesztékkel', 18990, 31),
    (43, 'Zajszűrős fejhallgató', 'Aktív zajszűrés és többpontos kapcsolat', 49990, 7),
    (44, 'Vezetékes fülhallgató', '3,5 mm-es jack és kábelmikrofon', 3490, 33),
    (45, 'USB-C fülhallgató', 'Kábelre szerelt hangerőszabályzóval', 4990, 0),
    (46, 'Bluetooth hangszóró mini', 'Fröccsenésálló ház és hordpánt', 10990, 24),
    (47, 'Bluetooth hangszóró kültérre', 'IP67, akár 16 órás lejátszás', 24990, 13),
    (48, 'Asztali hangszórópár', 'USB-tápellátás és 3,5 mm-es bemenet', 8990, 16),
    (49, 'Monitor hangprojektor', 'Csíptetős állvány, USB-tápellátás', 14990, 5),
    (50, 'USB mikrofon', 'Vese karakterisztika, asztali állvánnyal', 21990, 12),
    (51, 'Csíptetős mikrofon', 'USB-C csatlakozóval mobilhoz', 7990, 28),
    (52, 'Mikrofon gémkar', 'Asztali bilinccsel és kábelrendezővel', 8990, 8),
    (53, 'Mikrofon popszűrő', 'Rugalmas karral', 2990, 46),
    (54, 'USB audioadapter', 'Külön fejhallgató- és mikrofonaljzat', 2990, 25),
    (55, 'Jack elosztó', 'Egy 3,5 mm-es bemenet, két kimenet', 1490, 65),
    (56, 'Optikai audiokábel', 'Toslink kábel, 2 méter', 2490, 22),
    (57, 'HDMI képrögzítő', '1080p jel rögzítése USB-n keresztül', 15990, 7),
    (58, 'LED videólámpa', 'Három színhőmérséklet, állvánnyal', 8490, 15),
    (59, 'Kompakt kameratripod', 'Gömbfej telefontartóval', 5990, 17),
    (60, 'Kameralencse-tisztító készlet', 'Körtepumpa, ecset és kendő', 3490, 40),
    -- Smart home and networking.
    (61, 'Okos izzó E27', 'Állítható fehér fény és időzítés', 4490, 48),
    (62, 'Okos izzó E27 RGB', 'Színes fény és csoportvezérlés', 6490, 19),
    (63, 'Okos LED szalag 5 m', 'Vágható, ragasztós hátlappal', 11990, 14),
    (64, 'Okos LED szalag 10 m', 'Két tekercs, közös vezérlővel', 17990, 0),
    (65, 'Mozgásérzékelő', 'Elemes, vezeték nélküli kivitel', 7990, 22),
    (66, 'Ajtónyitás-érzékelő', 'Mágneses érzékelő ablakhoz és ajtóhoz', 5990, 37),
    (67, 'Vízszivárgás-érzékelő', 'Hangjelzéssel és telefonos értesítéssel', 9490, 9),
    (68, 'Hőmérséklet- és páramérő', 'LCD kijelző, Bluetooth kapcsolat', 6990, 16),
    (69, 'Okosotthon központ', 'Zigbee eszközök csatlakoztatásához', 17990, 11),
    (70, 'Vezeték nélküli okosgomb', 'Többféle művelethez programozható', 5490, 30),
    (71, 'Okos elosztó', 'Három külön kapcsolható aljzat', 13990, 8),
    (72, 'Beltéri Wi-Fi kamera', 'Éjjellátás és microSD rögzítés', 19990, 4),
    (73, 'Kültéri Wi-Fi kamera', 'IP66 ház és mozgásérzékelés', 29990, 6),
    (74, 'Videókapucsengő', 'Kétirányú hang, akkumulátoros kivitel', 34990, 2),
    (75, 'Wi-Fi 6 router', 'Kétsávos, négy gigabites LAN-port', 25990, 18),
    (76, 'Wi-Fi jelerősítő', 'Konnektorba dugható, WPS gombbal', 11990, 26),
    (77, 'Gigabites switch 5 port', 'Ventilátor nélküli fémház', 9990, 27),
    (78, 'Cat 6 hálózati kábel 5 m', 'Rugalmas köpeny, szürke', 2990, 59),
    (79, 'Cat 6 hálózati kábel 10 m', 'Rugalmas köpeny, fekete', 4490, 31),
    (80, 'Mesh Wi-Fi bővítő', 'Egy csomópont a meglévő hálózathoz', 19990, 7),
    -- Gaming, desk accessories and catalogue boundary cases.
    (81, 'Vezeték nélküli kontroller', 'Újratölthető, rezgő visszajelzéssel', 19990, 20),
    (82, 'Kontroller töltőállomás', 'Két kontrollerhez', 8490, 12),
    (83, 'Hall-effektusos kontroller', 'Mágneses analóg karok és hátsó gombok', 29990, 3),
    (84, 'Gamer headset', 'Levehető mikrofon és szövet fülpárnák', 21990, 17),
    (85, 'XL egérpad', '900 × 400 mm, varrott perem', 6490, 35),
    (86, 'RGB egérpad', 'USB-tápellátás, világító perem', 9490, 8),
    (87, 'Billentyűzet csuklótámasz', 'Memóriahabos, szövet borítással', 4990, 43),
    (88, 'Billentyűsapka készlet', 'PBT, 120 darab, magyar ékezetekkel', 12990, 4),
    (89, 'Billentyűkapcsoló készlet', '35 lineáris kapcsoló', 7990, 10),
    (90, 'Fejhallgató állvány', 'Alumínium oszlop és súlyozott talp', 7490, 15),
    (91, 'Kábelrendező tépőzár', 'Tíz újrahasználható pánt', 1490, 100),
    (92, 'Kábelrendező klipsz – 5 db', 'Öntapadós talp, sima felülethez', 1290, 71),
    (93, 'Sűrített levegős tisztító', 'Újratölthető készülék két fúvókával', 18990, 6),
    (94, 'Monitorlámpa', 'Fényerő- és színhőmérséklet-szabályzás', 14990, 11),
    (95, 'USB-C adapter – 90°', 'L alakú adapter szűk helyekhez', 2190.50, 37),
    (96, 'O''Ring csillapító készlet', 'Átlátszó gyűrűk mechanikus billentyűzethez', 1990.99, 52),
    (97, 'Szimulátor munkaállomás', 'Egyedi, felső árhatárt tesztelő bemutatótermék', 10000000, 1),
    (98, 'USB portvédő kupak', 'Nagy készletű, darabonként rendelhető tartozék', 99.90, 100000),
    (99, 'Ingyenes törlőkendő', 'Promóciós ajándék, külön is kosárba tehető', 0, 250),
    (100, 'Univerzális kábeljelölő', NULL, 590, 12);

-- A small bundled PNG, decoded into binary so the fixtures work offline.
SET @demo_product_png = FROM_BASE64(CONCAT(
    'iVBORw0KGgoAAAANSUhEUgAAAKAAAABkCAMAAAA2aMu9AAAArlBMVEXo7fjn7fjDzuGDmLhMaZU2V4dLaZXM1ea5xdrg5/S+zOObsNKMpMvH0+jk6vbh6PWrvNqTqc7j6fXD0Oaar9LV3u+gtNXm6/emudjn7Pfn7PihtdWsvdu8yuKxwt3Q2uy3xuDe5fOXrdDAzuWTqs/j6fazw97F0efl6vbK1enJ1Ona4vHN2OunutjR2+2tv9vU3e7X4PC5x+Hd5PLDz+bf5vTM1urT3e7X3/Dc5PIdixJMAAABz0lEQVRo3u3a6VLCMBSGYWgboO3HoogIiIgLirjv3v+NiSxDaVpUepKeGc77MwyZZ9oSOpMUCpIkSZIkSZIkSdIO',
    'VHRcT1FVcp0isa9Mp5vnlUl9FWLeTxXK62fApxTdNSxS39/FXSZ7Dh0jPqUcKqBrCOhSAUuGgB4V0JBPKQNAdrMJUICp+UGIMPDZAquYV2UKXPoShCyAPlb5mWczAAwiwIAjMIwAQ45ARMsbWEOd9xVsYG8/PsbpGWxODQe12CCjX3Frhjhsx4bZrIP1BeOokyLM+Z+k21teqONu7CMe/8X91aN2kn02euAgutyd8gMO19Zj9BO+6uuLpD1g+2wdiPMEHy4ucwOOEO9K900XyeucgGPo3eg+oNf+w2z0wAmSutV9wF3n19nogTUkd6/7gIccgI0UIB51HzCyDmwitSfdBzxbBrawoYnui7502QDWsbEX3',
    'Qe8WgSuXhFSeksarKbMZgDYx1a92wIOtvMBAzvA4bY+4MMGUHtF+E+fFoCjDL7ZEmQYOM7kA74MAycZfdMlyCwwsw8wC6RtZ4Bm9hKVKlEB2e/Vsd/tZL9fzH7Hnf+ZBf6nPmbnZuj2tT36czOSJEmSJEmSJEk72TceA2p+VjBa2wAAAABJRU5ErkJggg=='
));
INSERT INTO product_images (product_id, media_type, image_data)
    SELECT id, 'image/png', @demo_product_png FROM products WHERE id IN (12, 21, 33, 42, 69, 81);

-- Local demo credentials only: Admin123! for the admin, Customer123! for each user.
-- Each bcrypt hash has its own salt.
INSERT INTO users (id, name, email, password_hash, account_type) VALUES
    (1, 'Bemutató admin', 'admin@webshop.local', '$2b$10$6QD60JCFfxPg0AnMFrc1uO66mpxWbQKLTSNCAVN3gyzk0a3.wWK6G', 'ADMIN'),
    (2, 'Kovács Anna', 'anna.kovacs@example.com', '$2b$10$YsKgJ7p/MhHFbxnDB/QQZOKltC3yF2pi2Ej4D8W4MvDaJqKGc3QuC', 'USER'),
    (3, 'Nagy Béla', 'bela.nagy@example.com', '$2b$10$GSk9w5s..IFlNw0WNqLPGuhjFDFmZ.CleWmNO8UyVmrlq9AETGeHK', 'USER'),
    (4, 'Tóth Csenge', 'csenge.toth@example.com', '$2b$10$xZbXOK2n.rP/DrN7GzmKsOWqGeTAZlzk7zmFLdGTVzPv4/CmlPZSi', 'USER'),
    (5, 'Szabó Dániel', 'daniel.szabo@example.com', '$2b$10$C6pGNjYhz0W9GF7eHs260OO7WcsYOtZdGt7emC3ZbpkOIraoGNnbK', 'USER'),
    (6, 'Farkas Éva', 'eva.farkas@example.com', '$2b$10$8MjuDkDDSjup2LnEMPtUT.qSZnevjsFfTbKuIXByEXg1FIvILI5wy', 'USER'),
    (7, 'O''Connor Márk', 'mark.oconnor@example.com', '$2b$10$qwwNKf2cleXl1q9js56dY.n4jwARlD7nVedarhGUUPtQh/E7dw4Ze', 'USER'),
    (8, 'Őri Júlia', 'julia.ori@example.com', '$2b$10$bSUeIeHF.7/v.re.ZGmlN.dTTdi/2r1xoY5hXh1wNTpA.OWbcufNW', 'USER'),
    (9, 'Kovács Anna', 'anna.kovacs2@example.com', '$2b$10$yqtSUr7rim5ANPd8IG6lcuvdLvREEzg53EeSuoT/Ktj1l4jV.1.US', 'USER'),
    (10, 'Kiss Levente', 'levente.kiss@example.com', '$2b$10$tIHgTx8mW3.AQ/IG1qbDxeKZdkD6XOb/QXy7qulWXB8bShVQs.d/.', 'USER');

INSERT INTO baskets (id, user_id, progress, created_at, paid_at) VALUES
    (1, 2, 'STARTED', '2026-11-27 08:00:00', NULL),
    (2, 2, 'STARTED', '2026-12-01 09:00:00', NULL),
    (3, 2, 'PAID', '2026-09-10 14:30:00', '2026-09-10 14:37:00'),
    (4, 2, 'FULFILLED', '2026-10-24 10:00:00', '2026-10-24 10:15:00'),
    (5, 2, 'PAID', '2026-10-24 10:11:00', '2026-10-24 10:15:00'),
    (6, 3, 'STARTED', '2026-11-23 09:45:00', NULL),
    (7, 3, 'FULFILLED', '2026-01-03 15:20:00', '2026-01-03 16:00:00'),
    (8, 4, 'STARTED', '2026-12-01 10:10:00', NULL),
    (9, 5, 'STARTED', '2026-11-29 12:45:00', NULL),
    (10, 5, 'PAID', '2026-11-28 15:10:00', '2026-11-28 15:12:00'),
    (11, 6, 'FULFILLED', '2025-12-31 23:50:00', '2026-01-01 00:01:00'),
    (12, 6, 'FULFILLED', '2026-11-02 12:10:00', '2026-11-02 12:28:00'),
    (13, 7, 'PAID', '2026-11-20 07:45:00', '2026-11-20 08:03:00'),
    (14, 7, 'STARTED', '2026-12-02 10:00:00', NULL),
    (15, 8, 'FULFILLED', '2026-11-05 13:15:00', '2026-11-05 13:20:00'),
    (16, 9, 'PAID', '2026-11-26 08:15:00', '2026-11-26 08:27:00');

-- Open baskets do not have checkout price snapshots. Basket 1 is empty.
INSERT INTO basket_products (basket_id, product_id, quantity, unit_price) VALUES
    (2, 17, 1, NULL), -- exactly the last available unit
    (2, 19, 2, NULL),
    (6, 16, 1, NULL), -- product sold out after being added
    (8, 98, 100000, NULL), -- bulk quantity, exactly in stock
    (9, 17, 2, NULL), -- quantity now above live stock
    (14, 5, 1, NULL),
    (14, 21, 1, NULL),
    (14, 24, 3, NULL),
    (14, 34, 1, NULL),
    (14, 61, 4, NULL),
    (14, 78, 2, NULL),
    (14, 85, 1, NULL),
    (14, 91, 4, NULL),
    (14, 95, 2, NULL),
    (14, 99, 1, NULL);

-- Paid and fulfilled history: checkout prices are independent of today's catalogue.
INSERT INTO basket_products (basket_id, product_id, quantity, unit_price) VALUES
    (3, 12, 2, 4990), -- current catalogue price is higher
    (3, 99, 1, 0),
    (4, 33, 1, 14990),
    (4, 42, 2, 17990),
    (4, 95, 3, 2190.50),
    (5, 10, 1, 17990),
    (7, 16, 2, 13990), -- historical quantity remains valid with today's zero stock
    (7, 19, 1, 5990),
    (10, 99, 1, 0), -- order total is zero
    (11, 21, 1, 27990),
    (11, 78, 2, 2790),
    (12, 21, 1, 29990),
    (12, 96, 3, 1990.99),
    (13, 80, 2, 22990), -- current catalogue price is lower
    (15, 36, 1, 12990),
    (16, 97, 1, 10000000);

COMMIT;
