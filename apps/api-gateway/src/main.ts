import express from 'express';
import cors from 'cors';
import proxy from 'express-http-proxy';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import initializeSiteConfig from './libs/initializeSiteConfig';

const app = express();

// The localhost fallbacks `nx serve` working on machine.
const serviceUrl = (envName: string, fallbackPort: number) =>
  process.env[envName] || `http://localhost:${fallbackPort}`;

const AUTH_SERVICE_URL = serviceUrl('AUTH_SERVICE_URL', 6001);
const PRODUCT_SERVICE_URL = serviceUrl('PRODUCT_SERVICE_URL', 6002);
const ORDER_SERVICE_URL = serviceUrl('ORDER_SERVICE_URL', 6004);
const ADMIN_SERVICE_URL = serviceUrl('ADMIN_SERVICE_URL', 6005);
const CHATTING_SERVICE_URL = serviceUrl('CHATTING_SERVICE_URL', 6006);
const SELLER_SERVICE_URL = serviceUrl('SELLER_SERVICE_URL', 6007);
const RECOMMENDATION_SERVICE_URL = serviceUrl('RECOMMENDATION_SERVICE_URL', 6009);

const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  'http://localhost:3000,http://localhost:3001,http://localhost:3002'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware
app.use(
  cors({
    origin: allowedOrigins,
    allowedHeaders: ['Authorization', 'Content-Type'],
    credentials: true,
  })
);

app.use(morgan('dev'));
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));
app.use(cookieParser());
app.set('trust proxy', 1);

const forwardCookies = (proxyReqOpts: any, srcReq: any) => {
  proxyReqOpts.headers = proxyReqOpts.headers || {};
  proxyReqOpts.headers['cookie'] = srcReq.headers['cookie'] || '';
  return proxyReqOpts;
};

// Routes
app.get('/gateway-health', (req, res) => {
  res.send({ message: 'Welcome to api-gateway!' });
});

app.use(
  '/product',
  proxy(PRODUCT_SERVICE_URL, {
    proxyReqPathResolver: (req) => req.originalUrl.replace('/product', ''),
    proxyReqOptDecorator: forwardCookies,
  })
);

app.use(
  '/order',
  proxy(ORDER_SERVICE_URL, {
    proxyReqPathResolver: (req) => req.originalUrl.replace('/order', ''),
    proxyReqOptDecorator: forwardCookies,
  })
);

app.use(
  '/admin',
  proxy(ADMIN_SERVICE_URL, {
    proxyReqPathResolver: (req) => req.originalUrl.replace('/admin', ''),
    proxyReqOptDecorator: forwardCookies,
  })
);

app.use('/chatting', proxy(CHATTING_SERVICE_URL));

app.use(
  '/seller',
  proxy(SELLER_SERVICE_URL, {
    proxyReqPathResolver: (req) => req.originalUrl.replace('/seller', ''),
    proxyReqOptDecorator: forwardCookies,
  })
);

app.use(
  '/recommendation',
  proxy(RECOMMENDATION_SERVICE_URL, {
    proxyReqPathResolver: (req) =>
      req.originalUrl.replace('/recommendation', ''),
    proxyReqOptDecorator: forwardCookies,
  })
);

app.use(
  '/',
  proxy(AUTH_SERVICE_URL, {
    proxyReqOptDecorator: forwardCookies,
  })
);


const port = process.env.PORT || 8080;

const server = app.listen(port, async () => {
  console.log(`Listening on port ${port}`);
  try {
    await initializeSiteConfig();
    console.log('Site config initialized successfully!');
  } catch (error) {
    console.log('Failed to initialize site config:', error);
  }
});

server.on('error', console.error);