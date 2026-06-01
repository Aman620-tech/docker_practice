-- ─────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
-- CATEGORIES
-- user_id NULL = global/seed category
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    type        VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
    color       VARCHAR(7) NOT NULL DEFAULT '#6366f1',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
-- TRANSACTIONS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
    id               SERIAL PRIMARY KEY,
    user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id      INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    type             VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
    amount           NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    description      TEXT,
    transaction_date DATE NOT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_transactions_user_id
    ON transactions(user_id);

CREATE INDEX IF NOT EXISTS idx_transactions_date
    ON transactions(transaction_date);

CREATE INDEX IF NOT EXISTS idx_transactions_user_date
    ON transactions(user_id, transaction_date);

CREATE INDEX IF NOT EXISTS idx_transactions_category_id
    ON transactions(category_id);

CREATE INDEX IF NOT EXISTS idx_categories_user_id
    ON categories(user_id);

-- ─────────────────────────────────────────
-- SEED: Default Global Categories
-- ─────────────────────────────────────────
INSERT INTO categories (user_id, name, type, color) VALUES
    (NULL, 'Salary',       'income',  '#22c55e'),
    (NULL, 'Freelance',    'income',  '#10b981'),
    (NULL, 'Investment',   'income',  '#06b6d4'),
    (NULL, 'Other Income', 'income',  '#84cc16'),
    (NULL, 'Food',         'expense', '#f97316'),
    (NULL, 'Rent',         'expense', '#ef4444'),
    (NULL, 'Transport',    'expense', '#f59e0b'),
    (NULL, 'Healthcare',   'expense', '#ec4899'),
    (NULL, 'Shopping',     'expense', '#8b5cf6'),
    (NULL, 'Utilities',    'expense', '#64748b'),
    (NULL, 'Education',    'expense', '#0ea5e9'),
    (NULL, 'Entertainment','expense', '#a855f7')
ON CONFLICT DO NOTHING;