const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

const authRoutes = require("./routes/authRoutes");
const resumeRoutes = require("./routes/resumeRoutes");



app.use(cors());
app.use(express.json());
app.get('/', (req, res) => {
  res.send('Server is running');
});

app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);

const dns = require('dns');

dns.setServers(['1.1.1.1', '1.0.0.1']);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((error) => console.error('Error connecting to MongoDB:', error));

const PORT = parseInt(process.env.PORT, 10) || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});