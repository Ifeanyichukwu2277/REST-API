// Load environment variables from config/.env
require('dotenv').config({ path: './config/.env' });

// Import express and mongoose
const express = require('express');
const mongoose = require('mongoose');

// Import the User model
const User = require('./models/User');

// Create the express app
const app = express();

// Middleware — allows express to read JSON from request body
app.use(express.json());


// CONNECT TO MONGODB

mongoose.connect(process.env.MONGO_URI);

// Log success or error
mongoose.connection.on('connected', () => {
  console.log('✅ Connected to MongoDB successfully!');
});

mongoose.connection.on('error', (err) => {
  console.log('❌ MongoDB connection error:', err);
});



// ROUTES

//  GET /users 
// Returns ALL users from the database
app.get('/users', async (req, res) => {
  try {
    // Find all users — empty {} means no filter
    const users = await User.find({});
    res.status(200).json(users);
  } catch (err) {
    // If something goes wrong, return a 500 error
    res.status(500).json({ message: 'Error fetching users', error: err.message });
  }
});


// POST /users
// Adds a NEW user to the database
app.post('/users', async (req, res) => {
  try {
    // Create a new user using data sent in the request body
    const newUser = new User({
      name: req.body.name,
      email: req.body.email,
      age: req.body.age,
    });

    // Save the new user to the database
    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (err) {
    res.status(500).json({ message: 'Error creating user', error: err.message });
  }
});


//  PUT /users/:id 
// Edits an EXISTING user by their ID
app.put('/users/:id', async (req, res) => {
  try {
    // Find the user by ID and update with data from request body
    // { new: true } returns the updated document instead of the old one
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,   // the ID from the URL e.g. /users/64abc123
      req.body,        // the new data from the request body
      { new: true }    // return the updated document
    );

    // If no user was found with that ID
    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: 'Error updating user', error: err.message });
  }
});


//  DELETE /users/:id
// Removes a user by their ID
app.delete('/users/:id', async (req, res) => {
  try {
    // Find the user by ID and delete them
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    // If no user was found with that ID
    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'User deleted successfully', user: deletedUser });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting user', error: err.message });
  }
});



// START THE SERVER

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});