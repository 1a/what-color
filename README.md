<img width="3840" height="2160" alt="3" src="https://github.com/user-attachments/assets/9d074280-2fda-4cfc-a043-dacec1216081" />
<img width="1270" height="878" alt="what-color-demo" src="https://github.com/user-attachments/assets/46cc074d-6abf-4163-b583-bf56fd397dc4" />


# what-color

A CLI tool to find and count all CSS color declarations in your codebase and export them to CSV or HTML with beautiful color swatches.

## Features

- Detects multiple color formats:
  - Hex colors: `#fff`, `#ffffff`, `#fff0`, `#ffffff00`
  - RGB/RGBA: `rgb(255, 255, 255)`, `rgba(255, 255, 255, 0.5)`
  - HSL/HSLA: `hsl(120, 100%, 50%)`, `hsla(120, 100%, 50%, 0.5)`
  - Named CSS colors: `red`, `blue`, `lightblue`, etc.
- Filter by file extensions
- Respects `.gitignore` files
- Export formats:
  - **CSV**: Simple comma-separated values with occurrence counts
  - **HTML**: Beautiful visual report with color swatches displaying occurrence numbers
- Sorted by most frequently used colors
- Click-to-copy colors in HTML report

## Installation

```bash
npm install
```

## Usage

### Basic usage (search current directory, all files, CSV output)

```bash
node index.js
```

### Generate HTML report with color swatches

```bash
node index.js --html
```

### Search specific directory

```bash
node index.js --dir ./src
```

### Search specific file extensions

```bash
node index.js --ext .css,.scss,.js,.jsx,.html
```

### Specify output file and format

```bash
# CSV output
node index.js --output my-colors.csv

# HTML output
node index.js --output report.html --format html
```

### Combined options

```bash
node index.js --dir ./src --ext .css,.js --html
node index.js --dir ./src --ext .css,.scss --output colors.html
```

## Command Line Options

- `-d, --dir <path>` - Directory to search (default: current directory)
- `-e, --ext <extensions>` - Comma-separated file extensions to search (e.g., `.css,.js,.html`)
  - If not specified, searches all files
- `-o, --output <file>` - Output file (default: `colors.csv`)
- `-f, --format <format>` - Output format: `csv` or `html` (default: `csv`)
- `--html` - Shortcut to generate HTML report (sets output to `colors.html`)
- `-h, --help` - Show help message

## Output Formats

### CSV Format

The tool generates a CSV file with two columns:

```csv
Color,Occurrences
"#fff",15
"white",12
"rgba(0, 0, 0, 0.1)",8
...
```

### HTML Format

The HTML report features:
- Beautiful color swatches with occurrence numbers displayed inside
- **Interactive color details** - Click any color card to see all file locations and line numbers where that color appears
- Modal popup showing:
  - List of all files containing the color
  - Exact line numbers for each occurrence
  - Summary statistics (number of files and total occurrences)
  - Copy color button
- Responsive grid layout
- Summary statistics (unique colors and total occurrences)
- Automatic contrast adjustment for text (white text on dark colors, black on light colors)
- Mobile-friendly design
- Keyboard support (Escape key to close modal)

Colors are sorted by occurrence count (most used first) in both formats.

## .gitignore Support

The tool automatically reads and respects `.gitignore` files in the search directory. Any files or folders listed in `.gitignore` will be excluded from the search.

## Examples

### Find all colors in a React project (HTML report)

```bash
node index.js --dir ./src --ext .js,.jsx,.css,.scss --html
```

### Find colors only in stylesheets

```bash
node index.js --ext .css,.scss,.sass,.less --html
```

### Analyze an entire website directory

```bash
node index.js --dir ./public --ext .html,.css,.js --output website-colors.html
```

### Generate CSV for data processing

```bash
node index.js --dir ./src --output colors-data.csv
```

## License

MIT
