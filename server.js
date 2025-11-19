
const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8080;

// Enable CORS just in case
app.use(cors());

// Serve Static Assets (The React Build)
app.use(express.static(__dirname));

// SPA Catch-all Handler
// Any request that isn't a static file should return index.html
// so React Router can handle the client-side routing.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Web Server running on port ${PORT}`);
  console.log(`📂 Serving static files from ${__dirname}`);
});
