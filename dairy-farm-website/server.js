const express = require('express');
const fs = require('fs').promises; // Use promises for async file operations
const path = require('path');
const app = express();

// Use environment variable for port (Render requirement)
const port = process.env.PORT || 3000;

// Middleware to parse JSON and URL-encoded form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Path to submissions.json
const submissionsFile = path.join(__dirname, 'submissions.json');

// Initialize submissions.json if it doesn't exist
async function initializeSubmissionsFile() {
  try {
    await fs.access(submissionsFile);
  } catch (error) {
    await fs.writeFile(submissionsFile, JSON.stringify([]));
  }
}

// Handle contact form submission
app.post('/submit-contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validate input
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    // Read existing submissions
    await initializeSubmissionsFile();
    const submissions = JSON.parse(await fs.readFile(submissionsFile));

    // Add new submission
    submissions.push({ name, email, message, timestamp: new Date().toISOString() });

    // Write back to file
    await fs.writeFile(submissionsFile, JSON.stringify(submissions, null, 2));

    res.json({ success: true, message: 'Thank you for your message!' });
  } catch (error) {
    console.error('Error handling form submission:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});