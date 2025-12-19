#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const ignore = require('ignore');

// CSS color patterns
const COLOR_PATTERNS = {
  // Hex colors: #fff, #ffffff, #fff0, #ffffff00
  hex: /#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g,

  // RGB/RGBA: rgb(255, 255, 255), rgba(255, 255, 255, 0.5)
  rgb: /rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/gi,

  // HSL/HSLA: hsl(120, 100%, 50%), hsla(120, 100%, 50%, 0.5)
  hsl: /hsla?\s*\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*(?:,\s*([\d.]+)\s*)?\)/gi,

  // Named colors (common CSS color keywords)
  named: /\b(aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgrey|darkgreen|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|grey|green|greenyellow|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgrey|lightgreen|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen|transparent)\b/gi
};

// Normalize color representation for consistency
function normalizeColor(color) {
  return color.toLowerCase().trim();
}

// Extract all colors from file content
function extractColors(content) {
  const colors = [];

  // Extract hex colors
  let match;
  while ((match = COLOR_PATTERNS.hex.exec(content)) !== null) {
    colors.push(normalizeColor(match[0]));
  }

  // Extract RGB/RGBA colors
  COLOR_PATTERNS.rgb.lastIndex = 0;
  while ((match = COLOR_PATTERNS.rgb.exec(content)) !== null) {
    colors.push(normalizeColor(match[0]));
  }

  // Extract HSL/HSLA colors
  COLOR_PATTERNS.hsl.lastIndex = 0;
  while ((match = COLOR_PATTERNS.hsl.exec(content)) !== null) {
    colors.push(normalizeColor(match[0]));
  }

  // Extract named colors
  COLOR_PATTERNS.named.lastIndex = 0;
  while ((match = COLOR_PATTERNS.named.exec(content)) !== null) {
    colors.push(normalizeColor(match[0]));
  }

  return colors;
}

// Read .gitignore file and create ignore filter
function createIgnoreFilter(rootDir) {
  const ig = ignore();
  const gitignorePath = path.join(rootDir, '.gitignore');

  if (fs.existsSync(gitignorePath)) {
    const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
    ig.add(gitignoreContent);
  }

  // Always ignore .git folder
  ig.add('.git');

  return ig;
}

// Recursively find all files with specified extensions
function findFiles(dir, extensions, ignoreFilter, rootDir) {
  const files = [];

  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const relativePath = path.relative(rootDir, fullPath);

    // Check if path should be ignored
    if (ignoreFilter.ignores(relativePath)) {
      continue;
    }

    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      files.push(...findFiles(fullPath, extensions, ignoreFilter, rootDir));
    } else if (stat.isFile()) {
      const ext = path.extname(fullPath);
      if (extensions.length === 0 || extensions.includes(ext)) {
        files.push(fullPath);
      }
    }
  }

  return files;
}

// Extract colors with their line numbers
function extractColorsWithLines(content) {
  const lines = content.split('\n');
  const colorLocations = [];

  lines.forEach((line, index) => {
    const lineNumber = index + 1;

    // Extract hex colors
    let match;
    const hexPattern = /#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
    while ((match = hexPattern.exec(line)) !== null) {
      colorLocations.push({
        color: normalizeColor(match[0]),
        line: lineNumber
      });
    }

    // Extract RGB/RGBA colors
    const rgbPattern = /rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/gi;
    while ((match = rgbPattern.exec(line)) !== null) {
      colorLocations.push({
        color: normalizeColor(match[0]),
        line: lineNumber
      });
    }

    // Extract HSL/HSLA colors
    const hslPattern = /hsla?\s*\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*(?:,\s*([\d.]+)\s*)?\)/gi;
    while ((match = hslPattern.exec(line)) !== null) {
      colorLocations.push({
        color: normalizeColor(match[0]),
        line: lineNumber
      });
    }

    // Extract named colors
    const namedPattern = /\b(aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgrey|darkgreen|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|grey|green|greenyellow|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgrey|lightgreen|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen|transparent)\b/gi;
    while ((match = namedPattern.exec(line)) !== null) {
      colorLocations.push({
        color: normalizeColor(match[0]),
        line: lineNumber
      });
    }
  });

  return colorLocations;
}

// Count color occurrences and track locations
function countColors(files, rootDir) {
  const colorData = {};

  for (const file of files) {
    try {
      const content = fs.readFileSync(file, 'utf8');
      const colorLocations = extractColorsWithLines(content);
      const relativePath = path.relative(rootDir, file);

      for (const {color, line} of colorLocations) {
        if (!colorData[color]) {
          colorData[color] = {
            count: 0,
            locations: []
          };
        }
        colorData[color].count++;
        colorData[color].locations.push({
          file: relativePath,
          line: line
        });
      }
    } catch (err) {
      console.error(`Error reading file ${file}: ${err.message}`);
    }
  }

  return colorData;
}

// Export to CSV
function exportToCsv(colorData, outputFile) {
  const lines = ['Color,Occurrences'];

  // Sort by occurrence count (descending)
  const sortedColors = Object.entries(colorData)
    .sort((a, b) => b[1].count - a[1].count);

  for (const [color, data] of sortedColors) {
    lines.push(`"${color}",${data.count}`);
  }

  fs.writeFileSync(outputFile, lines.join('\n'), 'utf8');
}

// Calculate contrasting text color (black or white) for a given background
function getContrastColor(color) {
  // For named colors and other formats, just use a default
  if (!color.startsWith('#') && !color.startsWith('rgb')) {
    return '#000000';
  }

  let r, g, b;

  // Parse hex colors
  if (color.startsWith('#')) {
    let hex = color.slice(1);

    // Convert 3-digit hex to 6-digit
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }

    // Take only first 6 characters (ignore alpha)
    hex = hex.slice(0, 6);

    r = parseInt(hex.slice(0, 2), 16);
    g = parseInt(hex.slice(2, 4), 16);
    b = parseInt(hex.slice(4, 6), 16);
  }
  // Parse rgb/rgba colors
  else if (color.startsWith('rgb')) {
    const match = color.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    if (match) {
      r = parseInt(match[1]);
      g = parseInt(match[2]);
      b = parseInt(match[3]);
    } else {
      return '#000000';
    }
  } else {
    return '#000000';
  }

  // Calculate relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  // Return white for dark colors, black for light colors
  return luminance > 0.5 ? '#000000' : '#ffffff';
}

// Export to HTML with color swatches
function exportToHtml(colorData, outputFile) {
  // Sort by occurrence count (descending)
  const sortedColors = Object.entries(colorData)
    .sort((a, b) => b[1].count - a[1].count);

  const totalColors = sortedColors.length;
  const totalOccurrences = Object.values(colorData).reduce((a, b) => a + b.count, 0);

  // Prepare color data for JavaScript
  const colorLocationsData = {};
  for (const [color, data] of sortedColors) {
    colorLocationsData[color] = data.locations;
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Color Report - what-color</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      background: #f5f5f5;
      padding: 40px 20px;
      line-height: 1.6;
    }

    .container {
      max-width: 1400px;
      margin: 0 auto;
    }

    header {
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      margin-bottom: 30px;
    }

    h1 {
      font-size: 32px;
      color: #333;
      margin-bottom: 10px;
    }

    .stats {
      display: flex;
      gap: 30px;
      margin-top: 20px;
      font-size: 16px;
      color: #666;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 28px;
      font-weight: bold;
      color: #333;
    }

    .stat-label {
      font-size: 14px;
      color: #999;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .color-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }

    .color-card {
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s, box-shadow 0.2s;
      cursor: pointer;
    }

    .color-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .color-swatch {
      height: 150px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 36px;
      font-weight: bold;
      position: relative;
    }

    .color-info {
      padding: 15px;
      background: white;
    }

    .color-value {
      font-family: 'Monaco', 'Menlo', 'Courier New', monospace;
      font-size: 14px;
      color: #333;
      word-break: break-all;
      margin-bottom: 5px;
    }

    .color-count {
      font-size: 12px;
      color: #999;
    }

    .copy-notification {
      position: fixed;
      top: 20px;
      right: 20px;
      background: #333;
      color: white;
      padding: 12px 20px;
      border-radius: 4px;
      opacity: 0;
      transition: opacity 0.3s;
      pointer-events: none;
      z-index: 1000;
    }

    .copy-notification.show {
      opacity: 1;
    }

    .modal {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      z-index: 2000;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .modal.show {
      display: flex;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      max-width: 800px;
      max-height: 80vh;
      width: 100%;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      padding: 20px 30px;
      border-bottom: 1px solid #e0e0e0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .modal-title {
      display: flex;
      align-items: center;
      gap: 15px;
      font-size: 18px;
      font-weight: 600;
      flex: 1;
    }

    .modal-color-swatch {
      width: 40px;
      height: 40px;
      border-radius: 4px;
      border: 1px solid #ddd;
    }

    .modal-color-name {
      font-family: 'Monaco', 'Menlo', 'Courier New', monospace;
    }

    .copy-button {
      background: #0066cc;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
      transition: background 0.2s;
      margin-right: 10px;
    }

    .copy-button:hover {
      background: #0052a3;
    }

    .modal-close {
      background: none;
      border: none;
      font-size: 28px;
      color: #999;
      cursor: pointer;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: background 0.2s, color 0.2s;
    }

    .modal-close:hover {
      background: #f5f5f5;
      color: #333;
    }

    .modal-body {
      padding: 20px 30px;
      overflow-y: auto;
      flex: 1;
    }

    .location-list {
      list-style: none;
    }

    .location-item {
      padding: 12px;
      border-bottom: 1px solid #f0f0f0;
      transition: background 0.2s;
    }

    .location-item:last-child {
      border-bottom: none;
    }

    .location-item:hover {
      background: #f9f9f9;
    }

    .location-file {
      font-family: 'Monaco', 'Menlo', 'Courier New', monospace;
      font-size: 14px;
      color: #0066cc;
      margin-bottom: 4px;
    }

    .location-line {
      font-size: 12px;
      color: #666;
    }

    .locations-summary {
      margin-bottom: 20px;
      padding: 15px;
      background: #f5f5f5;
      border-radius: 4px;
      font-size: 14px;
      color: #666;
    }

    @media (max-width: 768px) {
      .color-grid {
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 15px;
      }

      .color-swatch {
        height: 120px;
        font-size: 28px;
      }

      .stats {
        flex-direction: column;
        gap: 15px;
      }

      .modal-content {
        max-height: 90vh;
      }

      .modal-header {
        padding: 15px 20px;
      }

      .modal-body {
        padding: 15px 20px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>Color Report</h1>
      <div class="stats">
        <div class="stat-item">
          <span class="stat-value">${totalColors}</span>
          <span class="stat-label">Unique Colors</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">${totalOccurrences}</span>
          <span class="stat-label">Total Occurrences</span>
        </div>
      </div>
    </header>

    <div class="color-grid">
${sortedColors.map(([color, data]) => {
  const textColor = getContrastColor(color);
  return `      <div class="color-card" onclick="showColorDetails('${color.replace(/'/g, "\\'")}')">
        <div class="color-swatch" style="background-color: ${color}; color: ${textColor};">
          ${data.count}
        </div>
        <div class="color-info">
          <div class="color-value">${color}</div>
          <div class="color-count">${data.count} occurrence${data.count !== 1 ? 's' : ''}</div>
        </div>
      </div>`;
}).join('\n')}
    </div>
  </div>

  <div class="modal" id="colorModal">
    <div class="modal-content">
      <div class="modal-header">
        <div class="modal-title">
          <div class="modal-color-swatch" id="modalColorSwatch"></div>
          <div>
            <div class="modal-color-name" id="modalColorName"></div>
          </div>
        </div>
        <div>
          <button class="copy-button" onclick="copyColorFromModal()">Copy Color</button>
          <button class="modal-close" onclick="closeModal()">&times;</button>
        </div>
      </div>
      <div class="modal-body">
        <div class="locations-summary" id="locationsSummary"></div>
        <ul class="location-list" id="locationsList"></ul>
      </div>
    </div>
  </div>

  <div class="copy-notification" id="copyNotification">
    Color copied to clipboard!
  </div>

  <script>
    const colorLocations = ${JSON.stringify(colorLocationsData)};
    let currentColor = null;

    function showColorDetails(color) {
      const modal = document.getElementById('colorModal');
      const colorSwatch = document.getElementById('modalColorSwatch');
      const colorName = document.getElementById('modalColorName');
      const locationsSummary = document.getElementById('locationsSummary');
      const locationsList = document.getElementById('locationsList');

      currentColor = color;
      const locations = colorLocations[color] || [];

      colorSwatch.style.backgroundColor = color;
      colorName.textContent = color;

      const uniqueFiles = [...new Set(locations.map(loc => loc.file))].length;
      locationsSummary.innerHTML = \`Found in <strong>\${uniqueFiles}</strong> file\${uniqueFiles !== 1 ? 's' : ''} with <strong>\${locations.length}</strong> total occurrence\${locations.length !== 1 ? 's' : ''}\`;

      locationsList.innerHTML = locations.map(loc =>
        \`<li class="location-item">
          <div class="location-file">\${loc.file}</div>
          <div class="location-line">Line \${loc.line}</div>
        </li>\`
      ).join('');

      modal.classList.add('show');
    }

    function closeModal() {
      const modal = document.getElementById('colorModal');
      modal.classList.remove('show');
    }

    // Close modal when clicking outside
    document.getElementById('colorModal').addEventListener('click', function(e) {
      if (e.target === this) {
        closeModal();
      }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        closeModal();
      }
    });

    function copyColorFromModal() {
      if (currentColor) {
        copyColor(currentColor);
      }
    }

    function copyColor(color) {
      navigator.clipboard.writeText(color).then(() => {
        const notification = document.getElementById('copyNotification');
        notification.classList.add('show');
        setTimeout(() => {
          notification.classList.remove('show');
        }, 2000);
      }).catch(err => {
        console.error('Failed to copy:', err);
      });
    }
  </script>
</body>
</html>`;

  fs.writeFileSync(outputFile, html, 'utf8');
}

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const config = {
    directory: '.',
    extensions: [],
    output: 'colors.csv',
    format: 'csv',
    help: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--help' || arg === '-h') {
      config.help = true;
    } else if (arg === '--dir' || arg === '-d') {
      config.directory = args[++i];
    } else if (arg === '--ext' || arg === '-e') {
      const exts = args[++i].split(',');
      config.extensions = exts.map(ext => ext.startsWith('.') ? ext : '.' + ext);
    } else if (arg === '--output' || arg === '-o') {
      config.output = args[++i];
    } else if (arg === '--format' || arg === '-f') {
      config.format = args[++i].toLowerCase();
    } else if (arg === '--html') {
      config.format = 'html';
      if (!args[i + 1] || args[i + 1].startsWith('-')) {
        config.output = 'colors.html';
      }
    }
  }

  // Auto-detect format from output file extension if not specified
  if (config.output.endsWith('.html') && config.format === 'csv') {
    config.format = 'html';
  } else if (config.output.endsWith('.csv') && config.format === 'html') {
    config.format = 'csv';
  }

  return config;
}

// Show help
function showHelp() {
  console.log(`
what-color - Find CSS colors in files and export to CSV or HTML

Usage:
  what-color [options]

Options:
  -d, --dir <path>          Directory to search (default: current directory)
  -e, --ext <extensions>    Comma-separated file extensions to search (e.g., .css,.js,.html)
                           If not specified, searches all files
  -o, --output <file>       Output file (default: colors.csv)
  -f, --format <format>     Output format: csv or html (default: csv)
  --html                   Shortcut for HTML output with color swatches (sets output to colors.html)
  -h, --help               Show this help message

Examples:
  what-color
  what-color --html
  what-color --dir ./src --ext .css,.scss,.js
  what-color -d ./public -e .html,.css -o results.html
  what-color --format html --output report.html

The tool respects .gitignore files in the search directory.
`);
}

// Main function
function main() {
  const config = parseArgs();

  if (config.help) {
    showHelp();
    return;
  }

  const rootDir = path.resolve(config.directory);

  if (!fs.existsSync(rootDir)) {
    console.error(`Error: Directory "${rootDir}" does not exist`);
    process.exit(1);
  }

  console.log('Searching for CSS colors...');
  console.log(`Directory: ${rootDir}`);
  console.log(`Extensions: ${config.extensions.length > 0 ? config.extensions.join(', ') : 'all files'}`);
  console.log(`Output: ${config.output} (${config.format})`);
  console.log();

  // Create ignore filter
  const ignoreFilter = createIgnoreFilter(rootDir);

  // Find files
  const files = findFiles(rootDir, config.extensions, ignoreFilter, rootDir);
  console.log(`Found ${files.length} files to scan`);

  // Count colors
  const colorData = countColors(files, rootDir);
  const totalColors = Object.keys(colorData).length;
  const totalOccurrences = Object.values(colorData).reduce((a, b) => a + b.count, 0);

  console.log(`Found ${totalColors} unique colors (${totalOccurrences} total occurrences)`);

  // Export based on format
  if (config.format === 'html') {
    exportToHtml(colorData, config.output);
  } else {
    exportToCsv(colorData, config.output);
  }

  console.log(`Results exported to ${config.output}`);
}

main();
