require('./instrument');

const Sentry = require('@sentry/node');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const express = require('express');
const swaggerUi = require('swagger-ui-express');

const v1 = require('./apiVersions/v1');

const {
  refreshTokenMiddleware,
  finalResponseMiddleware,
  errorMiddleware,
  ddosProtectionMiddleware,
  setPlatformMiddleware,
} = require('./middleware');
const maintenanceMiddleware = require('./middleware/maintenanceMiddleware');

const loadSwaggerDocs = require('./swagger');
const {corsOrigins} = require('./utils');

const app = express();

app.use(express.json());

app.use(cookieParser());
app.use(bodyParser.urlencoded({extended: true}));
app.use(cors({origin: corsOrigins, credentials: true}));

app.use(maintenanceMiddleware);
app.use((req, res, next) => {
  req.extra = req.extra || {};
  req.extra.flags = req.extra.flags || {};
  req.extra.entities = req.extra.entities || {};
  next();
});

// set platform early so routes and downstream middleware can use it
app.use(setPlatformMiddleware);

app.use(ddosProtectionMiddleware);
v1.prepareV1Routes({app});

const swagger = loadSwaggerDocs();
app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(swagger));

app.get('/awake', (req, res) => {
  res.json();
});

app.get("/debug-sentry", function mainHandler(req, res) {
  throw new Error("My first Sentry error!");
});

// All other GET requests not handled before will return simple HTML
app.use((req, res, next) => {
  if (req?.extra?.appResponse) return next();
  res.status(200).setHeader('Content-Type', 'text/html');
  res.end('<html><body><h1>This is an Express Server</h1></body></html>');
});

app.use(refreshTokenMiddleware);

// sentry error handler after all other routes and middlewares but before other error handlers
Sentry.setupExpressErrorHandler(app);

app.use(finalResponseMiddleware);
app.use(errorMiddleware);

module.exports = app;
