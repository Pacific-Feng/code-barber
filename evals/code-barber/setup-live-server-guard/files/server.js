// HTTP entry point, started by PM2 on the production host.
const http = require('http');
const api = require('./src');

const routes = { '/api/products': api.listProducts, '/api/orders': api.listOrders, '/api/carts': api.listCarts };

http.createServer(async (req, res) => {
    const handler = routes[req.url.split('?')[0]];
    if (!handler) {
        res.writeHead(404).end();
        return;
    }
    try {
        res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(await handler(1, 20)));
    } catch (e) {
        res.writeHead(500).end();
    }
}).listen(process.env.PORT || 8080, '127.0.0.1');
