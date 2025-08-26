const express = require('express');
const compression = require('compression');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(morgan('combined'));

// Custom compression filter to exclude .br files
const shouldCompress = (req, res) => {
  // Don't compress Brotli files as Unity handles them directly
  if (req.url && req.url.endsWith('.br')) {
    return false;
  }
  return compression.filter(req, res);
};

app.use(compression({
  filter: shouldCompress,
  // Enable Brotli compression for other files
  brotli: {
    enabled: true,
    zlib: {
      level: 11, // Maximum compression
    },
  },
  // Also enable gzip as fallback
  gzip: {
    enabled: true,
    level: 6,
  },
}));

// Custom MIME types for Unity builds
const unityMimeTypes = {
  '.unityweb': 'application/octet-stream',
  '.data': 'application/octet-stream',
  '.framework.js': 'application/javascript',
  '.loader.js': 'application/javascript',
  '.wasm': 'application/wasm',
};

// Special handler for Brotli files to ensure proper headers (must come before static middleware)
app.get('*.br', (req, res, next) => {
  const filePath = path.join(__dirname, 'builds', req.path);
  
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    const stream = fs.createReadStream(filePath);
    
    // Determine the correct MIME type based on the original file extension
    let contentType = 'application/octet-stream';
    if (req.path.includes('.js.br')) {
      contentType = 'application/javascript';
    } else if (req.path.includes('.wasm.br')) {
      contentType = 'application/wasm';
    } else if (req.path.includes('.data.br')) {
      contentType = 'application/octet-stream';
    }
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Encoding', 'br'); // Tell browser this is brotli-compressed
    res.setHeader('Content-Length', stats.size);
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    
    stream.pipe(res);
  } else {
    next();
  }
});

// Serve static files from the builds directory at root path
app.use('/', express.static(path.join(__dirname, 'builds'), {
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath);
    
    // Set appropriate MIME types for Unity files
    if (unityMimeTypes[ext]) {
      res.setHeader('Content-Type', unityMimeTypes[ext]);
    }
    
    // Set cache headers for better performance
    if (ext === '.html') {
      res.setHeader('Cache-Control', 'no-cache');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year
    }
  }
}));

// Serve the main index.html for Unity WebGL builds
app.get('/', (req, res) => {
  const indexPath = path.join(__dirname, 'builds', 'index.html');
  
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Unity Brotli Server</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .container { max-width: 600px; margin: 0 auto; }
            .info { background: #f0f0f0; padding: 20px; border-radius: 5px; }
            .warning { background: #fff3cd; padding: 20px; border-radius: 5px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Unity Brotli Server</h1>
            <div class="info">
              <h3>Server Status: Running ✅</h3>
              <p>Port: ${PORT}</p>
              <p>Builds directory: /builds</p>
            </div>
            <div class="warning">
              <h3>No Unity build found</h3>
              <p>Please place your Unity WebGL build files in the <code>builds</code> directory.</p>
              <p>Expected structure:</p>
              <ul>
                <li><code>builds/index.html</code> - Main HTML file</li>
                <li><code>builds/Build/</code> - Unity build files</li>
                <li><code>builds/TemplateData/</code> - Unity template data</li>
              </ul>
            </div>
          </div>
        </body>
      </html>
    `);
  }
});



// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    port: PORT,
    buildsDirectory: path.join(__dirname, 'builds')
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.path} not found`
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Unity Brotli Server running on port ${PORT}`);
  console.log(`📁 Serving builds from: ${path.join(__dirname, 'builds')}`);
  console.log(`🌐 Access your Unity build at: http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
