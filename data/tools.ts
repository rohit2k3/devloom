export type ToolCategory =
  | "JSON Tools"
  | "Text Tools"
  | "Encoding Tools"
  | "Generator Tools"
  | "Security Tools"
  | "JavaScript Tools"
  | "CSS Tools"
  | "HTML Tools"
  | "Regex Tools"
  | "Date Tools"
  | "Image Tools"
  | "Video Tools"
  | "Database Tools"
  | "Web & Networking"
  | "Code Generators"
  | "PDF Tools";

export interface Tool {
  name: string;
  slug: string;
  description: string;
  category: ToolCategory;
  icon: string;
  popular: boolean;
  keyword?: string[]
}

export const tools: Tool[] = [
  // Video Tools
  { name: "Website Showcase Studio", slug: "website-showcase-studio", description: "Turn website screenshots into cinematic videos with seven templates, laptop, browser, monitor, and tablet frames, animated typing, and synchronized audio.", category: "Video Tools", icon: "Clapperboard", popular: true, keyword: ["website showcase", "website video", "website animator", "screen recording", "laptop showcase", "browser mockup", "video templates", "tablet mockup", "monitor mockup"] },

  // JSON Tools
  { name: "JSON Formatter", slug: "json-formatter", description: "Format, validate, and beautify your JSON data instantly. Supports nested objects, arrays, and provides clear syntax highlighting.", category: "JSON Tools", icon: "Braces", popular: true },
  { name: "JSON Validator", slug: "json-validator", description: "Validate JSON data to ensure it is syntactically correct. Instantly highlights errors and shows exactly where your JSON is malformed.", category: "JSON Tools", icon: "CheckCircle", popular: false },
  { name: "JSON Minifier", slug: "json-minifier", description: "Minify JSON data by removing whitespace, newlines, and comments to reduce payload size for APIs and storage.", category: "JSON Tools", icon: "Minimize", popular: false },
  { name: "JSON Diff", slug: "json-diff", description: "Compare two JSON objects side-by-side with full syntax highlighting.", category: "JSON Tools", icon: "SplitSquareHorizontal", popular: true },

  // Web & Networking
  { name: "API Tester", slug: "api-tester", description: "A postman-like HTTP client to test REST APIs, send requests, and inspect responses.", category: "Web & Networking", icon: "Network", popular: false },

  // Encoding Tools
  { name: "Base64 Encoder", slug: "base64-encoder", description: "Encode any string or text to Base64 format instantly. Useful for encoding images, credentials, and binary data for APIs.", category: "Encoding Tools", icon: "FileCode", popular: true },
  { name: "Base64 Decoder", slug: "base64-decoder", description: "Decode Base64 encoded strings back to plain readable text. Supports standard and URL-safe Base64 encoding variants.", category: "Encoding Tools", icon: "Unlock", popular: false },
  { name: "URL Encoder", slug: "url-encoder", description: "Encode strings to be safely used in URLs by escaping special characters. Essential for building query parameters and REST API calls.", category: "Encoding Tools", icon: "Link", popular: false },
  { name: "URL Decoder", slug: "url-decoder", description: "Decode URL-encoded strings (percent-encoded) back to human-readable text. Great for debugging query parameters and API requests.", category: "Encoding Tools", icon: "Link2Off", popular: false },
  { name: "JWT Decoder", slug: "jwt-decoder", description: "Decode and inspect JSON Web Tokens (JWT) — view header, payload, and verify the expiry without any server-side code.", category: "Encoding Tools", icon: "Key", popular: true },

  // Generator Tools
  { name: "UUID Generator", slug: "uuid-generator", description: "Generate universally unique identifiers (UUID v4).", category: "Generator Tools", icon: "Fingerprint", popular: true },
  { name: "QR Code Generator", slug: "qr-code-generator", description: "Generate QR codes from URLs or text with custom colors and sizes.", category: "Generator Tools", icon: "QrCode", popular: true },
  { name: "Lorem Ipsum Generator", slug: "lorem-ipsum-generator", description: "Generate dummy text for your layouts and mockups.", category: "Generator Tools", icon: "Type", popular: false },
  { name: "Slug Generator", slug: "slug-generator", description: "Convert strings into URL-friendly slugs.", category: "Generator Tools", icon: "TextCursorInput", popular: false },
  { name: "Random String Generator", slug: "random-string-generator", description: "Generate random strings of any length and character set.", category: "Generator Tools", icon: "Dices", popular: false },

  // Security Tools
  { name: "Password Generator", slug: "password-generator", description: "Create secure, strong, and random passwords with customizable length and character sets including symbols, numbers, and mixed case.", category: "Security Tools", icon: "KeySquare", popular: true },
  { name: "Hash Generator", slug: "hash-generator", description: "Generate cryptographic hashes — SHA-1, SHA-256, SHA-384, SHA-512 — from any input text. Runs entirely in your browser.", category: "Security Tools", icon: "Hash", popular: false },

  // Text Tools
  { name: "Word Counter", slug: "word-counter", description: "Count words, characters, sentences, and paragraphs in your text. Useful for essays, blog posts, and content with word limits.", category: "Text Tools", icon: "Text", popular: false },
  { name: "Case Converter", slug: "case-converter", description: "Convert text between uppercase, lowercase, camelCase, snake_case, PascalCase, and more with a single click.", category: "Text Tools", icon: "CaseUpper", popular: false },
  { name: "Markdown Preview", slug: "markdown-preview", description: "Write and preview Markdown in real-time with a live rendered side-by-side view. Supports GitHub-flavored Markdown.", category: "Text Tools", icon: "FileText", popular: true },
  { name: "Diff Checker", slug: "diff-checker", description: "Compare two text snippets and highlight line-by-line differences. Great for reviewing code changes, config files, and document revisions.", category: "Text Tools", icon: "SplitSquareHorizontal", popular: false },
  { name: "Text to Binary", slug: "text-to-binary", description: "Convert any text string into binary code (0s and 1s). Shows the binary representation of every character in your input.", category: "Text Tools", icon: "Binary", popular: false },
  { name: "Binary to Text", slug: "binary-to-text", description: "Convert binary code (0s and 1s) back into readable ASCII text. Supports space-separated and continuous binary strings.", category: "Text Tools", icon: "FileDigit", popular: false },

  // Web / URL Tools
  { name: "URL Parser", slug: "url-parser", description: "Parse URLs to extract protocol, domain, port, and query parameters.", category: "Text Tools", icon: "Globe", popular: false },

  // HTML Tools
  { name: "HTML Formatter", slug: "html-formatter", description: "Format, beautify, and minify HTML code.", category: "HTML Tools", icon: "Code", popular: false },
  { name: "HTML Preview", slug: "html-preview", description: "Write HTML and see a live rendered preview side by side.", category: "HTML Tools", icon: "MonitorPlay", popular: true },
  { name: "HTML Escaper", slug: "html-escaper", description: "Escape and unescape HTML entities like &lt; &gt; &amp;.", category: "HTML Tools", icon: "ShieldCheck", popular: false },
  { name: "Color Palette", slug: "html-color-palette", description: "Browse color scheme presets and copy CSS variables.", category: "HTML Tools", icon: "Palette", popular: false },

  // CSS Tools
  { name: "CSS Formatter", slug: "css-formatter", description: "Format, beautify, and minify CSS stylesheets.", category: "CSS Tools", icon: "Paintbrush", popular: false },
  { name: "Gradient Generator", slug: "gradient-generator", description: "Create beautiful linear, radial, and conic CSS gradients.", category: "CSS Tools", icon: "PaintBucket", popular: true },

  // JavaScript Tools
  { name: "JavaScript Beautifier", slug: "javascript-beautifier", description: "Format and beautify JavaScript and TypeScript code.", category: "JavaScript Tools", icon: "FileJson", popular: true },

  // Regex Tools
  { name: "Regex Tester", slug: "regex-tester", description: "Test and debug regular expressions with real-time matching.", category: "Regex Tools", icon: "Regex", popular: true },

  // Date Tools
  { name: "Timestamp Converter", slug: "timestamp-converter", description: "Convert Unix timestamps to human-readable dates and vice versa.", category: "Date Tools", icon: "Clock", popular: false },

  // Image / Color Tools
  { name: "Device Mockup Generator", slug: "device-mockup-generator", description: "Wrap your screenshots and app designs in beautiful device frames like iPhones, MacBooks, and more.", category: "Image Tools", icon: "MonitorSmartphone", popular: true },
  { name: "Color Picker", slug: "color-picker", description: "Pick colors and convert between HEX, RGB, and HSL.", category: "Image Tools", icon: "Pipette", popular: false },
  { name: "Image Compressor", slug: "image-compressor", description: "Compress JPEG, PNG, WebP, GIF & AVIF images with custom quality, target file size (KB), and live before/after visual comparison.", category: "Image Tools", icon: "Minimize2", popular: true, keyword: ["image compressor", "compress image online", "reduce image size", "compress photo", "jpeg compressor", "png compressor", "webp compressor"] },
  { name: "Image Optimizer", slug: "image-optimizer", description: "Optimize image files for the web with WebP conversion, EXIF metadata stripping, and preset web profiles for fast site load speed.", category: "Image Tools", icon: "Sparkles", popular: true, keyword: ["image optimizer", "optimize image for web", "strip exif data", "webp optimizer", "photo optimizer"] },
  { name: "Image Resizer", slug: "image-resizer", description: "Resize image resolution by exact pixels, percentage ratio, or standard social media presets with aspect ratio lock.", category: "Image Tools", icon: "Scaling", popular: true, keyword: ["image resizer", "change image resolution", "resize photo by pixels", "image dimension changer", "resize image by percentage"] },
  { name: "Animated ASCII Portrait", slug: "animated-ascii-portrait", description: "Turn any photo into a living, breathing ASCII portrait that blinks, follows your cursor, sways in the wind, and exports to PNG or shareable link.", category: "Image Tools", icon: "ScanFace", popular: true, keyword: ["ascii portrait", "animated ascii art", "photo to ascii", "ascii generator", "living ascii portrait", "image to ascii"] },

  // Database Tools
  { name: "MongoDB Schema Generator", slug: "mongodb-schema-generator", description: "Generate Mongoose schemas from JSON objects.", category: "Database Tools", icon: "Database", popular: true },
  { name: "Prisma Schema Generator", slug: "prisma-schema-generator", description: "Generate Prisma schemas for PostgreSQL/MySQL from JSON objects.", category: "Database Tools", icon: "DatabaseZap", popular: true },
  { name: "SQL Table Generator", slug: "sql-schema-generator", description: "Generate standard SQL CREATE TABLE statements from JSON objects.", category: "Database Tools", icon: "TableProperties", popular: true },
  { name: "SQL Diff", slug: "sql-diff", description: "Compare two SQL queries or schemas side-by-side with full syntax highlighting.", category: "Database Tools", icon: "SplitSquareHorizontal", popular: false },

  // Code Generators
  {
    name: "JSON to Dart Model", slug: "json-to-dart-model", description: "Generate Flutter/Dart models with fromJson and toJson from JSON.", category: "Code Generators", icon: "Code2", popular: true, keyword: [
      "dart code generator from json",
      "dart json example",
      "dart json codable",
      "dart fromjson example",
      "dart json convert",
      "dart jsonencoder",
      "ai code generator dart",
      "dart create json object",
      "dart code generation tutorial",
      "dart code generation",
      "generate dart class from json",
      "code generation dart",
      "dart decode json string",
      "dart json decoder",
      "dart json encoder",
      "dart json encode pretty",
      "dart json format",
      "g dart files",
      "generate dart from json",
      "dart json serializable generic",
      "dart code gen",
      "json dart flutter",
      "dart code generator ai",
      "dart json library",
      "dart code to json converter",
      "dart json decode",
      "dart encode json",
      "dart decode json to object",
      "dart json object",
      "dart code to json",
      "qr code generator for json",
      "dart json query",
      "qr code json",
      "dart json serialization",
      "dart from json to object",
      "dart fromjson tojson",
      "dart json to class",
      "dart json decode unexpected character",
      "dart decode json",
      "dart decode json array",
      "dart dynamic json",
      "dart convert jsondecode",
      "code generator from json schema",
      "dart json schema",
      "dart json decode encode"
    ]
  },

  // PDF Tools
  { name: "Merge PDF", slug: "pdf/merge", description: "Combine multiple PDF files into one easily. Fast, secure, and free online PDF combiner.", category: "PDF Tools", icon: "FilePlus", popular: true },
  { name: "Split PDF", slug: "pdf/split", description: "Split PDF files into individual pages or extract specific page ranges.", category: "PDF Tools", icon: "SplitSquareHorizontal", popular: false },
  { name: "Compress PDF", slug: "pdf/compress", description: "Reduce the file size of your PDF documents while maintaining quality.", category: "PDF Tools", icon: "Minimize", popular: false },
  { name: "Edit PDF", slug: "pdf/edit", description: "Add text, signatures, drawings, highlights, and images to any PDF page and download the edited file.", category: "PDF Tools", icon: "FileEdit", popular: true },
  { name: "PDF to Word", slug: "pdf-to-word", description: "Convert PDF files to editable Word documents (DOCX).", category: "PDF Tools", icon: "FileText", popular: true },
  { name: "Word to PDF", slug: "word-to-pdf", description: "Convert Word documents (DOCX, DOC) to PDF format.", category: "PDF Tools", icon: "FileText", popular: true },
  { name: "PDF to JPG", slug: "pdf-to-jpg", description: "Extract images from PDF files or convert each page to a JPG image.", category: "PDF Tools", icon: "Image", popular: false },
  { name: "JPG to PDF", slug: "jpg-to-pdf", description: "Convert JPG, PNG, and other images to PDF.", category: "PDF Tools", icon: "FileImage", popular: false },
  { name: "PDF to Excel", slug: "pdf-to-excel", description: "Convert PDF data and tables to Excel spreadsheets (XLSX).", category: "PDF Tools", icon: "Table", popular: false },
  { name: "Excel to PDF", slug: "excel-to-pdf", description: "Convert Excel spreadsheets (XLSX, XLS) to PDF.", category: "PDF Tools", icon: "TableProperties", popular: false },
  { name: "PDF to PowerPoint", slug: "pdf-to-powerpoint", description: "Convert PDF presentations to editable PowerPoint (PPTX) format.", category: "PDF Tools", icon: "Presentation", popular: false },
  { name: "PowerPoint to PDF", slug: "powerpoint-to-pdf", description: "Convert PowerPoint presentations (PPTX, PPT) to PDF format.", category: "PDF Tools", icon: "Presentation", popular: false },
];

export const getToolBySlug = (slug: string): Tool | undefined => {
  return tools.find((tool) => tool.slug === slug);
};

export const getToolsByCategory = (category: ToolCategory): Tool[] => {
  return tools.filter((tool) => tool.category === category);
};

export const getPopularTools = (): Tool[] => {
  return tools.filter((tool) => tool.popular);
};

export const categories: ToolCategory[] = Array.from(new Set(tools.map(tool => tool.category)));

export const getCategorySlug = (category: string): string => {
  // Convert "Web & Networking" -> "web-and-networking"
  return category.toLowerCase().replace(/ & /g, '-and-').replace(/\s+/g, '-');
};
