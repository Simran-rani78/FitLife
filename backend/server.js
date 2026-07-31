const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { limiter } = require('./middleware/rateLimit');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

dotenv.config();

const userRoutes = require('./routes/userRoutes');
const nutritionRoutes = require('./routes/nutritionRoutes');
const workoutRoutes = require('./routes/workoutRoutes');
const progressRoutes = require('./routes/progressRoutes');

const { searchPhotos, getRandomPhoto } = require('./utils/apiUnsplash');

const app = express();

connectDB();

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin ||
        origin.startsWith('http://localhost:') ||
        origin.endsWith('.vercel.app') ||
        origin.endsWith('.onrender.com') ||
        (process.env.CLIENT_URL && origin === process.env.CLIENT_URL)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS: ' + origin));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "blob:", "https://images.unsplash.com", "https://plus.unsplash.com", "https://*.unsplash.com"],
      connectSrc: ["'self'", "http://localhost:*", "https://*.edamam.com", "https://api.api-ninjas.com", "https://api.unsplash.com"],
    }
  }
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(limiter);

app.use('/api/v1/users', userRoutes);
app.use('/api/v1/nutrition', nutritionRoutes);
app.use('/api/v1/workouts', workoutRoutes);
app.use('/api/v1/progress', progressRoutes);

app.get('/api/v1/images/search', async (req, res, next) => {
  try {
    const { query = 'fitness', count = 6 } = req.query;
    const photos = await searchPhotos(query, parseInt(count));
    res.json({ success: true, data: photos });
  } catch (error) {
    next(error);
  }
});

app.get('/api/v1/images/random', async (req, res, next) => {
  try {
    const { query = 'fitness gym' } = req.query;
    const photo = await getRandomPhoto(query);
    res.json({ success: true, data: photo });
  } catch (error) {
    next(error);
  }
});

app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, message: 'FitLife API is running', timestamp: new Date().toISOString() });
});

app.use(notFound);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 FitLife API running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});
