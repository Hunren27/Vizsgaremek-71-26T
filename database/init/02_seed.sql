-- =============================================================================
-- SKELETON SEED DATA - a few products so the UI is not empty after the first start.
-- =============================================================================

SET NAMES utf8mb4;
-- Timestamps are stored in UTC, exactly like the backend stores them
SET time_zone = '+00:00';

INSERT INTO products (name, description, price, stock) VALUES
    ('Vezeték nélküli fejhallgató', 'Bluetooth 5.3, 30 óra üzemidő', 24990, 14),
    ('USB-C kábel 1 m',             'Gyorstöltésre alkalmas, fonott borítás', 2490, 3),
    ('Okos konnektor',              'Wi-Fi-s, alkalmazásból vezérelhető', 6990, 0),
    ('Gamer egér',                  'Állítható DPI, RGB világítás', 12990, 25);
