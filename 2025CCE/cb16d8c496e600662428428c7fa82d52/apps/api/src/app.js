const express = require('express');
const cors    = require('cors');
const path    = require('path');
const sequelize = require('./config/db');
const authRoutes  = require('./routes/auth');
const videoRoutes = require('./routes/videos');
const profileRoutes = require('./routes/profile');
const auth        = require('./middleware/auth');

const app = express();

const corsOptions = {
  origin: '*',
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json());

app.use(
  '/hls',
  cors(corsOptions),
  auth,
  express.static(path.join(__dirname, 'uploads', 'hls'))
);

app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'))
);

app.use('/api', authRoutes);
app.use('/api', videoRoutes);
app.use('/api', profileRoutes);

(async () => {
  await sequelize.sync({ alter: true });
  app.listen(5000, () => console.log('Backend running on port 5000'));
})();