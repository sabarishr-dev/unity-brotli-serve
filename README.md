# Unity Brotli Server

A high-performance Express.js server designed to serve Unity WebGL builds with Brotli compression support.

## Features

- 🚀 **Brotli Compression**: Maximum compression for Unity build files
- 📁 **Static File Serving**: Optimized for Unity WebGL builds
- 🔧 **Custom MIME Types**: Proper handling of Unity-specific file types
- 📊 **Performance Monitoring**: Built-in logging and health checks
- 🌐 **CORS Support**: Cross-origin resource sharing enabled
- 💾 **Smart Caching**: Optimized cache headers for different file types

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Place Your Unity Build

Copy your Unity WebGL build files into the `builds/` directory. The expected structure is:

```
builds/
├── index.html          # Main HTML file
├── Build/              # Unity build files
│   ├── Build.data
│   ├── Build.framework.js
│   ├── Build.loader.js
│   └── Build.wasm
└── TemplateData/       # Unity template data
    ├── favicon.ico
    ├── fullscreen.png
    └── progressLogo.Light.png
```

### 3. Start the Server

```bash
# Production
npm start

# Development (with auto-restart)
npm run dev
```

The server will start on port 3000 by default. You can change this by setting the `PORT` environment variable.

## Configuration

### Environment Variables

- `PORT`: Server port (default: 3000)

### Compression Settings

The server automatically enables:
- **Brotli**: Maximum compression (level 11)
- **Gzip**: Fallback compression (level 6)

### MIME Types

The server automatically sets appropriate MIME types for Unity files:
- `.unityweb` → `application/octet-stream`
- `.data` → `application/octet-stream`
- `.framework.js` → `application/javascript`
- `.loader.js` → `application/javascript`
- `.wasm` → `application/wasm`
- `.brotli` → `application/octet-stream` (with `br` encoding)

## API Endpoints

- `GET /` - Serves the Unity build or status page
- `GET /builds/*` - Serves static Unity build files
- `GET /health` - Server health check

## Unity Build Optimization

### Enable Brotli Compression in Unity

1. In Unity, go to **Edit > Project Settings > Player**
2. Under **Publishing Settings**, enable **Compression Format**
3. Set to **Brotli** for maximum compression

### Build Settings

- **Target Platform**: WebGL
- **Compression Format**: Brotli
- **Development Build**: Disabled (for production)

## Performance Tips

1. **Use Brotli Compression**: Unity supports Brotli natively for WebGL builds
2. **Optimize Asset Sizes**: Compress textures and audio files
3. **Enable Compression**: Ensure your web server supports Brotli
4. **Use CDN**: Consider using a CDN for global distribution

## Troubleshooting

### Common Issues

1. **Build Not Found**: Ensure Unity build files are in the `builds/` directory
2. **Compression Not Working**: Check that Unity build uses Brotli compression
3. **Port Already in Use**: Change the `PORT` environment variable

### Logs

The server uses Morgan for logging. Check the console output for:
- Request logs
- Error messages
- Compression statistics

## Development

### Adding Middleware

The server is structured to easily add new middleware:

```javascript
// Add custom middleware
app.use('/api', apiRouter);
app.use('/admin', adminRouter);
```

### Custom Routes

Add new routes before the error handling middleware:

```javascript
app.get('/custom', (req, res) => {
  res.json({ message: 'Custom endpoint' });
});
```

## License

MIT License - feel free to use this in your projects!
