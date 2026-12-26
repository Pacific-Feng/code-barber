module.exports = {
    apps: [{
        name: 'shopfront',
        script: 'server.js',
        cwd: '/var/www/shopfront',
        instances: 2,
        env_production: { NODE_ENV: 'production', PORT: 8080 },
    }],
};
