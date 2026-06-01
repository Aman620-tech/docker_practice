const { sequelize } = require('../../config/db');

// ── Monthly spending by category (THE crucial SQL query) ───────
const getByCategory = async (userId, year, month) => {
    const rows = await sequelize.query(
        `SELECT
       c.id           AS category_id,
       c.name         AS category_name,
       c.color        AS color,
       t.type         AS type,
       SUM(t.amount)  AS total,
       COUNT(t.id)    AS count
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = :userId
       AND EXTRACT(YEAR  FROM t.transaction_date) = :year
       AND EXTRACT(MONTH FROM t.transaction_date) = :month
     GROUP BY c.id, c.name, c.color, t.type
     ORDER BY total DESC`,
        {
            replacements: { userId, year, month },
            type: sequelize.QueryTypes.SELECT,
        }
    );

    // Split into income and expense buckets
    const income = rows.filter((r) => r.type === 'income');
    const expense = rows.filter((r) => r.type === 'expense');

    return { income, expense };
};

// ── Last 6 months bar chart data ───────────────────────────────
const getMonthlyTrend = async (userId) => {
    const rows = await sequelize.query(
        `SELECT
       EXTRACT(YEAR  FROM transaction_date) AS year,
       EXTRACT(MONTH FROM transaction_date) AS month,
       type,
       SUM(amount) AS total
     FROM transactions
     WHERE user_id = :userId
       AND transaction_date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '5 months'
     GROUP BY
       EXTRACT(YEAR  FROM transaction_date),
       EXTRACT(MONTH FROM transaction_date),
       type
     ORDER BY year ASC, month ASC`,
        {
            replacements: { userId },
            type: sequelize.QueryTypes.SELECT,
        }
    );

    // Build array of last 6 months merged { month, income, expense }
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const map = {};
    rows.forEach(({ year, month, type, total }) => {
        const key = `${year}-${month}`;
        if (!map[key]) {
            map[key] = {
                name: monthNames[parseInt(month) - 1],
                income: 0,
                expense: 0,
            };
        }
        map[key][type] = parseFloat(total);
    });

    return Object.values(map);
};

// ── Dashboard summary for current month ───────────────────────
const getMonthlySummary = async (userId) => {
    const rows = await sequelize.query(
        `SELECT
       type,
       SUM(amount)  AS total,
       COUNT(id)    AS count
     FROM transactions
     WHERE user_id = :userId
       AND EXTRACT(YEAR  FROM transaction_date) = EXTRACT(YEAR  FROM CURRENT_DATE)
       AND EXTRACT(MONTH FROM transaction_date) = EXTRACT(MONTH FROM CURRENT_DATE)
     GROUP BY type`,
        {
            replacements: { userId },
            type: sequelize.QueryTypes.SELECT,
        }
    );

    const summary = {
        income: { total: 0, count: 0 },
        expense: { total: 0, count: 0 },
    };

    rows.forEach(({ type, total, count }) => {
        summary[type] = {
            total: parseFloat(total),
            count: parseInt(count),
        };
    });

    summary.balance = summary.income.total - summary.expense.total;
    return summary;
};

// ── Recent transactions for dashboard ─────────────────────────
const getRecentTransactions = async (userId, limit = 5) => {
    const rows = await sequelize.query(
        `SELECT
       t.id,
       t.type,
       t.amount,
       t.description,
       t.transaction_date,
       c.name  AS category_name,
       c.color AS category_color
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = :userId
     ORDER BY t.transaction_date DESC, t.created_at DESC
     LIMIT :limit`,
        {
            replacements: { userId, limit },
            type: sequelize.QueryTypes.SELECT,
        }
    );
    return rows;
};

module.exports = {
    getByCategory,
    getMonthlyTrend,
    getMonthlySummary,
    getRecentTransactions,
};