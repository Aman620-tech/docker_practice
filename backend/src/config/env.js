const required = [
    'POSTGRES_DB',
    'POSTGRES_USER',
    'POSTGRES_PASSWORD',
    'POSTGRES_HOST',
    'POSTGRES_PORT',
    'JWT_SECRET',
];

const validateEnv = () => {
    const missing = required.filter((key) => !process.env[key]);
    if (missing.length > 0) {
        throw new Error(`Missing required env variables: ${missing.join(', ')}`);
    }
};

module.exports = { validateEnv };