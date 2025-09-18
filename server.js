// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
 
const PORT = process.env.PORT || 5000;

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log("MongoDB connection error: ", err));

// Food Schema
const foodSchema = new mongoose.Schema({
  name: String,
  calories: Number,
  date: { type: Date, default: Date.now }
});

const Food = mongoose.model('Food', foodSchema);

// Routes
// Add a new food item
app.post('/add', async (req, res) => {
  const { name, calories } = req.body;
  try {
    const newFood = new Food({ name, calories });
    await newFood.save();
    res.json({ message: 'Food added successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Error adding food', error });
  }
});

// Get food records for a specific date
// app.get('/day/:date', async (req, res) => {
//   const { date } = req.params;
//   try {
//     const records = await Food.find({ date: new Date(date) });
//     const totalCalories = records.reduce((sum, record) => sum + record.calories, 0);
//     res.json({ records, totalCalories });
//   } catch (error) {
//     res.status(500).json({ message: 'Error fetching records', error });
//   }
// });


app.get('/day/:date', async (req, res) => {
  try {
    const selectedDate = new Date(req.params.date); // e.g. "2025-09-18"

    const start = new Date(selectedDate.setHours(0, 0, 0, 0));
    const end = new Date(selectedDate.setHours(23, 59, 59, 999));

    const records = await Food.find({
      date: {
        $gte: start,
        $lte: end
      }
    });

    const totalCalories = records.reduce((total, item) => total + item.calories, 0);

    res.json({ records, totalCalories });
  } catch (error) {
    console.error("Error in /day/:date route:", error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete food entry by ID

app.delete('/food/:id', async (req, res) => {
  try {
    await Food.findByIdAndDelete(req.params.id);
    res.json({ message: 'Food entry deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete food entry' });
  }
});

// Update food entry by ID
app.put('/food/:id', async (req, res) => {
  try {
    const { name, calories } = req.body;
    const updatedFood = await Food.findByIdAndUpdate(
      req.params.id,
      { name, calories },
      { new: true }
    );
    res.json(updatedFood);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update food entry' });
  }
});


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
