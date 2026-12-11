// Normalize file extensions for CommonJS consumers.
const path = require('node:path');

function extensionOf(filename) {
  return path.extname(filename).toLowerCase();
}

module.exports = { extensionOf };
