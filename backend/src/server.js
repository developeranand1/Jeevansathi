const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 6000;

// Start HTTP server immediately
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Connect to MongoDB asynchronously
connectDB().then(() => {
  console.log('Database sync complete');
}).catch((err) => {
  console.error('Failed to connect to database:', err.message);
});
