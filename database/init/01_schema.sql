-- =============================================================================
-- BASIC SHOP SCHEMA - users, products and baskets.
--
-- No CREATE DATABASE / USE here: the MySQL image runs this file against the
-- database named in MYSQL_DATABASE (database/.env).
-- =============================================================================

-- The mysql client that runs init scripts defaults to latin1 - without this line
-- every accented character (a, o, u with accents) would be stored double-encoded.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS account_types (
    code VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,

    PRIMARY KEY (code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_hu_0900_ai_ci;

CREATE TABLE IF NOT EXISTS basket_progress (
    code VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,

    PRIMARY KEY (code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_hu_0900_ai_ci;

CREATE TABLE IF NOT EXISTS users (
    id             INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    name           VARCHAR(200)  NOT NULL,
    email          VARCHAR(254)  NOT NULL,
    password_hash  VARCHAR(255)  NOT NULL,
    account_type   VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'USER',

    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    CONSTRAINT fk_users_account_type FOREIGN KEY (account_type)
        REFERENCES account_types (code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_hu_0900_ai_ci;

CREATE TABLE IF NOT EXISTS auth_sessions (
    token_hash BINARY(32) NOT NULL,
    user_id    INT UNSIGNED NOT NULL,
    expires_at DATETIME NOT NULL,

    PRIMARY KEY (token_hash),
    KEY idx_sessions_expiry (expires_at),
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS products (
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

CREATE TABLE IF NOT EXISTS product_images (
    product_id  INT UNSIGNED NOT NULL,
    media_type  VARCHAR(16)  NOT NULL,
    image_data  MEDIUMBLOB   NOT NULL,

    PRIMARY KEY (product_id),
    CONSTRAINT fk_product_images_product FOREIGN KEY (product_id)
        REFERENCES products (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_hu_0900_ai_ci;

CREATE TABLE IF NOT EXISTS baskets (
    id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    user_id     INT UNSIGNED  NOT NULL,
    progress    VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'STARTED',
    created_at  DATETIME      NOT NULL DEFAULT (UTC_TIMESTAMP()),
    paid_at     DATETIME      NULL, -- UTC; set by checkout

    PRIMARY KEY (id),
    KEY idx_baskets_user_progress (user_id, progress),
    CONSTRAINT fk_baskets_user FOREIGN KEY (user_id)
        REFERENCES users (id),
    CONSTRAINT fk_baskets_progress FOREIGN KEY (progress)
        REFERENCES basket_progress (code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_hu_0900_ai_ci;

CREATE TABLE IF NOT EXISTS checkout_details (
    basket_id      INT UNSIGNED NOT NULL,
    full_name      VARCHAR(200) NOT NULL,
    email          VARCHAR(254) NOT NULL,
    phone          VARCHAR(32) NOT NULL,
    postal_code    CHAR(4) NOT NULL,
    city           VARCHAR(100) NOT NULL,
    address        VARCHAR(255) NOT NULL,
    note           VARCHAR(1000) NOT NULL,
    payment_method VARCHAR(8) NOT NULL,
    shipping_cost  DECIMAL(10,2) NOT NULL,
    total_amount   DECIMAL(18,2) NOT NULL,
    placed_at      DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),

    PRIMARY KEY (basket_id),
    CONSTRAINT fk_checkout_basket FOREIGN KEY (basket_id) REFERENCES baskets (id),
    CONSTRAINT chk_payment_method CHECK (payment_method IN ('card', 'cod'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_hu_0900_ai_ci;

CREATE TABLE IF NOT EXISTS basket_products (
    basket_id   INT UNSIGNED  NOT NULL,
    product_id  INT UNSIGNED  NOT NULL,
    quantity    INT UNSIGNED  NOT NULL,
    unit_price  DECIMAL(10,2) NULL, -- price agreed at checkout; NULL while shopping

    PRIMARY KEY (basket_id, product_id),
    CONSTRAINT fk_basket_products_basket FOREIGN KEY (basket_id)
        REFERENCES baskets (id),
    CONSTRAINT fk_basket_products_product FOREIGN KEY (product_id)
        REFERENCES products (id),
    CONSTRAINT chk_basket_products_quantity CHECK (quantity > 0),
    CONSTRAINT chk_basket_products_unit_price CHECK (unit_price >= 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_hu_0900_ai_ci;

-- Required lookup codes also have to exist when upgrading a products-only volume.
INSERT INTO account_types (code) VALUES ('ADMIN'), ('USER') AS incoming
    ON DUPLICATE KEY UPDATE code = incoming.code;

INSERT INTO basket_progress (code) VALUES ('STARTED'), ('PLACED'), ('PAID'), ('FULFILLED') AS incoming
    ON DUPLICATE KEY UPDATE code = incoming.code;
