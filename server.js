/**
 * cPanel Node.js Application entry point.
 * Listens on process.env.PORT supplied by the hosting environment.
 */
require('dotenv').config();
require('./server/dist/index.js');
