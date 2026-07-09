export type ToolCategory = 
  | "JSON Tools"
  | "Text Tools"
  | "Encoding Tools"
  | "Generator Tools"
  | "API Tools"
  | "Security Tools"
  | "JavaScript Tools"
  | "CSS Tools"
  | "HTML Tools"
  | "SQL Tools"
  | "Regex Tools"
  | "Date Tools"
  | "Image Tools"
  | "Converters";

export interface Tool {
  name: string;
  slug: string;
  description: string;
  category: ToolCategory;
  icon: string;
  popular: boolean;
  content?: string;
}

export const tools: Tool[] = [
  // JSON Tools
  {
    name: "JSON Formatter",
    slug: "json-formatter",
    description: "Format, validate, and beautify your JSON data.",
    category: "JSON Tools",
    icon: "Braces",
    popular: true,
  },
  {
    name: "JSON Validator",
    slug: "json-validator",
    description: "Validate JSON data to ensure it is syntactically correct.",
    category: "JSON Tools",
    icon: "CheckCircle",
    popular: false,
  },
  {
    name: "JSON Minifier",
    slug: "json-minifier",
    description: "Minify JSON data by removing whitespace and comments.",
    category: "JSON Tools",
    icon: "Minimize",
    popular: false,
  },

  // Encoding Tools
  {
    name: "Base64 Encoder",
    slug: "base64-encoder",
    description: "Encode strings to Base64 format instantly.",
    category: "Encoding Tools",
    icon: "FileCode",
    popular: true,
  },
  {
    name: "Base64 Decoder",
    slug: "base64-decoder",
    description: "Decode Base64 strings back to text format.",
    category: "Encoding Tools",
    icon: "Unlock",
    popular: false,
  },
  {
    name: "URL Encoder",
    slug: "url-encoder",
    description: "Encode strings to be safely used in URLs.",
    category: "Encoding Tools",
    icon: "Link",
    popular: false,
  },
  {
    name: "URL Decoder",
    slug: "url-decoder",
    description: "Decode URL-encoded strings back to standard text.",
    category: "Encoding Tools",
    icon: "Link2Off",
    popular: false,
  },
  {
    name: "JWT Decoder",
    slug: "jwt-decoder",
    description: "Decode and inspect JSON Web Tokens (JWT).",
    category: "Encoding Tools",
    icon: "Key",
    popular: true,
  },

  // Generator Tools
  {
    name: "UUID Generator",
    slug: "uuid-generator",
    description: "Generate universally unique identifiers (UUID v4).",
    category: "Generator Tools",
    icon: "Fingerprint",
    popular: true,
  },
  {
    name: "Password Generator",
    slug: "password-generator",
    description: "Create secure, strong, and random passwords.",
    category: "Security Tools",
    icon: "KeySquare",
    popular: true,
  },
  {
    name: "Hash Generator",
    slug: "hash-generator",
    description: "Generate MD5, SHA-1, SHA-256 hashes from text.",
    category: "Security Tools",
    icon: "Hash",
    popular: false,
  },
  {
    name: "QR Code Generator",
    slug: "qr-code-generator",
    description: "Generate QR codes from URLs or text instantly.",
    category: "Generator Tools",
    icon: "QrCode",
    popular: true,
  },
  {
    name: "Lorem Ipsum Generator",
    slug: "lorem-ipsum-generator",
    description: "Generate dummy text for your layouts and mockups.",
    category: "Generator Tools",
    icon: "Type",
    popular: false,
  },
  {
    name: "Slug Generator",
    slug: "slug-generator",
    description: "Convert strings into URL-friendly slugs.",
    category: "Generator Tools",
    icon: "TextCursorInput",
    popular: false,
  },
  {
    name: "Random String Generator",
    slug: "random-string-generator",
    description: "Generate random strings of any length and character set.",
    category: "Generator Tools",
    icon: "Dices",
    popular: false,
  },

  // Text Tools
  {
    name: "Word Counter",
    slug: "word-counter",
    description: "Count words, characters, sentences, and paragraphs.",
    category: "Text Tools",
    icon: "Text",
    popular: false,
  },
  {
    name: "Case Converter",
    slug: "case-converter",
    description: "Convert text to uppercase, lowercase, camelCase, etc.",
    category: "Text Tools",
    icon: "CaseUpper",
    popular: false,
  },
  {
    name: "Markdown Preview",
    slug: "markdown-preview",
    description: "Write and preview Markdown in real-time.",
    category: "Text Tools",
    icon: "FileText",
    popular: true,
  },
  {
    name: "Diff Checker",
    slug: "diff-checker",
    description: "Compare two text files or snippets and find the differences.",
    category: "Text Tools",
    icon: "SplitSquareHorizontal",
    popular: false,
  },

  // Formatters & Advanced
  {
    name: "HTML Formatter",
    slug: "html-formatter",
    description: "Format and beautify HTML code.",
    category: "HTML Tools",
    icon: "Code",
    popular: false,
  },
  {
    name: "CSS Formatter",
    slug: "css-formatter",
    description: "Format and beautify CSS stylesheets.",
    category: "CSS Tools",
    icon: "Paintbrush",
    popular: false,
  },
  {
    name: "JavaScript Beautifier",
    slug: "javascript-beautifier",
    description: "Format and beautify JavaScript and TypeScript code.",
    category: "JavaScript Tools",
    icon: "FileJson",
    popular: true,
  },
  
  // Date & Colors
  {
    name: "Timestamp Converter",
    slug: "timestamp-converter",
    description: "Convert Unix timestamps to human-readable dates.",
    category: "Date Tools",
    icon: "Clock",
    popular: false,
  },
  {
    name: "Color Picker",
    slug: "color-picker",
    description: "Pick colors and convert between HEX, RGB, HSL.",
    category: "Image Tools",
    icon: "Palette",
    popular: false,
  },
  {
    name: "Gradient Generator",
    slug: "gradient-generator",
    description: "Create beautiful CSS gradients.",
    category: "CSS Tools",
    icon: "PaintBucket",
    popular: false,
  },
  {
    name: "Regex Tester",
    slug: "regex-tester",
    description: "Test and debug regular expressions with real-time matching.",
    category: "Regex Tools",
    icon: "Regex",
    popular: true,
  }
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
