-- =============================================================================
-- SKELETON SCHEMA - one table that proves the whole chain works (DB -> API -> UI).
-- It will be replaced by the full schema described in database/README.md (section 4).
--
-- No CREATE DATABASE / USE here: the MySQL image runs this file against the
-- database named in MYSQL_DATABASE (database/.env).
-- =============================================================================

-- The mysql client that runs init scripts defaults to latin1 - without this line
-- every accented character (a, o, u with accents) would be stored double-encoded.
SET NAMES utf8mb4;

CREATE TABLE products (
    id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    name        VARCHAR(200)  NOT NULL,
    description TEXT          NULL,
    price       DECIMAL(10,2) NOT NULL,
    stock       INT UNSIGNED  NOT NULL DEFAULT 0,
    created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    CONSTRAINT chk_products_price CHECK (price >= 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_hu_0900_ai_ci;
