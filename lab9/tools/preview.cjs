const { createServer } = require('http-server');

const server = createServer({ root: 'dist/acoustic-watch/browser', cache: -1 });
server.listen(8080, '127.0.0.1', () => console.log('http://127.0.0.1:8080/'));
