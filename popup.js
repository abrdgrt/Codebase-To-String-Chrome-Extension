/**
 * Codebase to String - Core Logic
 * Converts codebase files to LLM-ready formatted text
 */

// State
let currentOutput = '';
let outputChunks = [];
let currentChunkIndex = 0;
let processedFiles = [];

// DOM Elements
const elements = {
  themeToggle: null,
  zipInput: null,
  folderInput: null,
  uploadZone: null,
  processingOverlay: null,
  outputSection: null,
  outputContent: null,
  warningsContainer: null,
  warningsList: null,
  splitNav: null,
  splitInfo: null,
  prevChunk: null,
  nextChunk: null,
  toast: null,
  // Stats
  fileCount: null,
  charCount: null,
  wordCount: null,
  tokenCount: null,
  // Settings
  extensions: null,
  excludeDirs: null,
  tokenBudget: null,
  outputFormat: null,
  stripComments: null,
  removeBlankLines: null,
  includeToC: null,
  includeMeta: null,
  warnSensitive: null,
  topPrompt: null,
  // Buttons
  copyBtn: null,
  downloadBtn: null,
  clearBtn: null
};

// Patterns for sensitive data detection
const sensitivePatterns = [
  { pattern: /(?:api[_-]?key|apikey)\s*[:=]\s*['"][^'"]+['"]/gi, type: 'API Key' },
  { pattern: /(?:password|passwd|pwd)\s*[:=]\s*['"][^'"]+['"]/gi, type: 'Password' },
  { pattern: /(?:secret|token)\s*[:=]\s*['"][^'"]+['"]/gi, type: 'Secret/Token' },
  { pattern: /-----BEGIN (?:RSA |DSA |EC )?PRIVATE KEY-----/g, type: 'Private Key' },
  { pattern: /(?:aws_access_key_id|aws_secret_access_key)\s*[:=]\s*['"][^'"]+['"]/gi, type: 'AWS Credentials' },
  { pattern: /ghp_[a-zA-Z0-9]{36}/g, type: 'GitHub Token' },
  { pattern: /sk-[a-zA-Z0-9]{48}/g, type: 'OpenAI API Key' }
];

// Initialize
document.addEventListener('DOMContentLoaded', init);

function init() {
  cacheElements();
  loadSettings();
  setupEventListeners();
  loadTheme();
}

function cacheElements() {
  Object.keys(elements).forEach(key => {
    elements[key] = document.getElementById(key) || document.querySelector(`.${key}`);
  });
  
  // Re-assign specific elements
  elements.themeToggle = document.getElementById('themeToggle');
  elements.zipInput = document.getElementById('zipInput');
  elements.folderInput = document.getElementById('folderInput');
  elements.uploadZone = document.getElementById('uploadZone');
  elements.processingOverlay = document.getElementById('processingOverlay');
  elements.outputSection = document.getElementById('outputSection');
  elements.outputContent = document.getElementById('outputContent');
  elements.warningsContainer = document.getElementById('warningsContainer');
  elements.warningsList = document.getElementById('warningsList');
  elements.splitNav = document.getElementById('splitNav');
  elements.splitInfo = document.getElementById('splitInfo');
  elements.prevChunk = document.getElementById('prevChunk');
  elements.nextChunk = document.getElementById('nextChunk');
  elements.toast = document.getElementById('toast');
  
  elements.fileCount = document.getElementById('fileCount');
  elements.charCount = document.getElementById('charCount');
  elements.wordCount = document.getElementById('wordCount');
  elements.tokenCount = document.getElementById('tokenCount');
  
  elements.extensions = document.getElementById('extensions');
  elements.excludeDirs = document.getElementById('excludeDirs');
  elements.tokenBudget = document.getElementById('tokenBudget');
  elements.outputFormat = document.getElementById('outputFormat');
  elements.stripComments = document.getElementById('stripComments');
  elements.removeBlankLines = document.getElementById('removeBlankLines');
  elements.includeToC = document.getElementById('includeToC');
  elements.includeMeta = document.getElementById('includeMeta');
  elements.warnSensitive = document.getElementById('warnSensitive');
  elements.topPrompt = document.getElementById('topPrompt');
  
  elements.copyBtn = document.getElementById('copyBtn');
  elements.downloadBtn = document.getElementById('downloadBtn');
  elements.clearBtn = document.getElementById('clearBtn');
}

function setupEventListeners() {
  // Theme toggle
  elements.themeToggle.addEventListener('click', toggleTheme);
  
  // File inputs
  elements.zipInput.addEventListener('change', handleZipUpload);
  elements.folderInput.addEventListener('change', handleFolderUpload);
  
  // Drag and drop
  elements.uploadZone.addEventListener('dragover', handleDragOver);
  elements.uploadZone.addEventListener('dragleave', handleDragLeave);
  elements.uploadZone.addEventListener('drop', handleDrop);
  
  // Action buttons
  elements.copyBtn.addEventListener('click', copyToClipboard);
  elements.downloadBtn.addEventListener('click', downloadOutput);
  elements.clearBtn.addEventListener('click', clearOutput);
  
  // Split navigation
  elements.prevChunk.addEventListener('click', () => navigateChunks(-1));
  elements.nextChunk.addEventListener('click', () => navigateChunks(1));
  
  // Settings change handlers
  const settingElements = [
    'extensions', 'excludeDirs', 'tokenBudget', 'outputFormat',
    'stripComments', 'removeBlankLines', 'includeToC', 'includeMeta',
    'warnSensitive', 'topPrompt'
  ];
  
  settingElements.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', saveSettings);
    }
  });
}

// Theme Management
function loadTheme() {
  const theme = localStorage.getItem('codebase-theme') || 'light';
  document.documentElement.setAttribute('data-theme', theme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('codebase-theme', newTheme);
}

// Settings Management
function loadSettings() {
  const settings = JSON.parse(localStorage.getItem('codebase-settings') || '{}');
  
  if (settings.extensions) elements.extensions.value = settings.extensions;
  if (settings.excludeDirs) elements.excludeDirs.value = settings.excludeDirs;
  if (settings.tokenBudget) elements.tokenBudget.value = settings.tokenBudget;
  if (settings.outputFormat) elements.outputFormat.value = settings.outputFormat;
  if (settings.stripComments !== undefined) elements.stripComments.checked = settings.stripComments;
  if (settings.removeBlankLines !== undefined) elements.removeBlankLines.checked = settings.removeBlankLines;
  if (settings.includeToC !== undefined) elements.includeToC.checked = settings.includeToC;
  if (settings.includeMeta !== undefined) elements.includeMeta.checked = settings.includeMeta;
  if (settings.warnSensitive !== undefined) elements.warnSensitive.checked = settings.warnSensitive;
  if (settings.topPrompt) elements.topPrompt.value = settings.topPrompt;
}

function saveSettings() {
  const settings = {
    extensions: elements.extensions.value,
    excludeDirs: elements.excludeDirs.value,
    tokenBudget: elements.tokenBudget.value,
    outputFormat: elements.outputFormat.value,
    stripComments: elements.stripComments.checked,
    removeBlankLines: elements.removeBlankLines.checked,
    includeToC: elements.includeToC.checked,
    includeMeta: elements.includeMeta.checked,
    warnSensitive: elements.warnSensitive.checked,
    topPrompt: elements.topPrompt.value
  };
  
  localStorage.setItem('codebase-settings', JSON.stringify(settings));
}

function getSettings() {
  return {
    extensions: elements.extensions.value.split(',').map(e => e.trim()).filter(e => e),
    excludeDirs: elements.excludeDirs.value.split(',').map(d => d.trim()).filter(d => d),
    tokenBudget: parseInt(elements.tokenBudget.value) || 0,
    outputFormat: elements.outputFormat.value,
    stripComments: elements.stripComments.checked,
    removeBlankLines: elements.removeBlankLines.checked,
    includeToC: elements.includeToC.checked,
    includeMeta: elements.includeMeta.checked,
    warnSensitive: elements.warnSensitive.checked,
    topPrompt: elements.topPrompt.value || 'File:'
  };
}

// Drag and Drop
function handleDragOver(e) {
  e.preventDefault();
  elements.uploadZone.classList.add('drag-over');
}

function handleDragLeave(e) {
  e.preventDefault();
  elements.uploadZone.classList.remove('drag-over');
}

async function handleDrop(e) {
  e.preventDefault();
  elements.uploadZone.classList.remove('drag-over');
  
  const items = e.dataTransfer.items;
  const files = [];
  
  // Check for ZIP file first
  for (const item of items) {
    if (item.kind === 'file') {
      const file = item.getAsFile();
      if (file.name.endsWith('.zip')) {
        await processZipFile(file);
        return;
      }
    }
  }
  
  // Handle folder/files via DataTransferItem API
  for (const item of items) {
    if (item.kind === 'file') {
      const entry = item.webkitGetAsEntry();
      if (entry) {
        await traverseFileTree(entry, '', files);
      }
    }
  }
  
  if (files.length > 0) {
    await processFiles(files);
  }
}

async function traverseFileTree(entry, path, files) {
  if (entry.isFile) {
    const file = await new Promise((resolve) => entry.file(resolve));
    files.push({
      file,
      path: path + entry.name
    });
  } else if (entry.isDirectory) {
    const reader = entry.createReader();
    const entries = await new Promise((resolve) => {
      reader.readEntries(resolve);
    });
    
    for (const childEntry of entries) {
      await traverseFileTree(childEntry, path + entry.name + '/', files);
    }
  }
}

// File Handling
async function handleZipUpload(e) {
  const file = e.target.files[0];
  if (file) {
    await processZipFile(file);
  }
}

async function handleFolderUpload(e) {
  const files = Array.from(e.target.files).map(file => ({
    file,
    path: file.webkitRelativePath
  }));
  
  if (files.length > 0) {
    await processFiles(files);
  }
}

async function processZipFile(file) {
  showProcessing(true);
  
  try {
    const zip = await JSZip.loadAsync(file);
    const files = [];
    
    for (const [path, zipEntry] of Object.entries(zip.files)) {
      if (!zipEntry.dir) {
        const content = await zipEntry.async('string');
        files.push({
          path,
          content,
          size: content.length
        });
      }
    }
    
    await processFilesContent(files);
  } catch (error) {
    showToast('Error processing ZIP file: ' + error.message, 'error');
  } finally {
    showProcessing(false);
  }
}

async function processFiles(fileEntries) {
  showProcessing(true);
  
  try {
    const files = [];
    
    for (const entry of fileEntries) {
      try {
        const content = await readFileAsText(entry.file);
        files.push({
          path: entry.path,
          content,
          size: content.length
        });
      } catch (error) {
        // Skip binary files
        console.warn('Skipping file:', entry.path, error);
      }
    }
    
    await processFilesContent(files);
  } catch (error) {
    showToast('Error processing files: ' + error.message, 'error');
  } finally {
    showProcessing(false);
  }
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

// Core Processing
async function processFilesContent(files) {
  const settings = getSettings();
  const warnings = [];
  processedFiles = [];
  
  // Filter files based on settings
  const filteredFiles = files.filter(file => {
    const path = file.path;
    const ext = '.' + path.split('.').pop();
    const dirParts = path.split('/');
    
    // Check exclude directories
    for (const dir of settings.excludeDirs) {
      if (dirParts.some(part => part === dir)) {
        return false;
      }
    }
    
    // Check extensions
    if (settings.extensions.length > 0) {
      if (!settings.extensions.some(e => ext.toLowerCase() === e.toLowerCase())) {
        return false;
      }
    }
    
    // Skip common binary files
    const binaryExts = ['.png', '.jpg', '.jpeg', '.gif', '.ico', '.woff', '.woff2', '.ttf', '.eot', '.pdf', '.mp3', '.mp4', '.webm', '.zip', '.tar', '.gz'];
    if (binaryExts.includes(ext.toLowerCase())) {
      return false;
    }
    
    return true;
  });
  
  // Check for sensitive data
  if (settings.warnSensitive) {
    for (const file of filteredFiles) {
      for (const { pattern, type } of sensitivePatterns) {
        if (pattern.test(file.content)) {
          warnings.push(`${type} found in ${file.path}`);
        }
      }
    }
  }
  
  // Process content
  let output = '';
  let tableOfContents = '';
  
  for (const file of filteredFiles) {
    let content = file.content;
    
    // Apply optimizations
    if (settings.stripComments) {
      content = stripComments(content, file.path);
    }
    
    if (settings.removeBlankLines) {
      content = content.replace(/\n\s*\n\s*\n/g, '\n\n');
    }
    
    // Build table of contents entry
    const anchor = file.path.toLowerCase().replace(/[^\w]+/g, '-');
    tableOfContents += `- [${file.path}](#${anchor})\n`;
    
    // Format based on output format
    const formattedContent = formatFileContent(file.path, content, settings);
    output += formattedContent;
    
    processedFiles.push({
      path: file.path,
      size: content.length
    });
  }
  
  // Add table of contents
  if (settings.includeToC && tableOfContents) {
    output = '# Table of Contents\n\n' + tableOfContents + '\n---\n\n' + output;
  }
  
  // Display warnings
  displayWarnings(warnings);
  
  // Handle token budget splitting
  const tokenBudget = settings.tokenBudget;
  if (tokenBudget > 0) {
    outputChunks = splitByTokens(output, tokenBudget);
    currentChunkIndex = 0;
    currentOutput = outputChunks[0];
    
    if (outputChunks.length > 1) {
      elements.splitNav.hidden = false;
      updateSplitNav();
    } else {
      elements.splitNav.hidden = true;
    }
  } else {
    outputChunks = [output];
    currentChunkIndex = 0;
    currentOutput = output;
    elements.splitNav.hidden = true;
  }
  
  // Update UI
  displayOutput(currentOutput);
  updateStats(filteredFiles.length, currentOutput);
  elements.outputSection.hidden = false;
}

function formatFileContent(path, content, settings) {
  const ext = path.split('.').pop();
  const header = `${settings.topPrompt} ${path}`;
  
  switch (settings.outputFormat) {
    case 'xml':
      return `<file path="${path}">\n${content}\n</file>\n\n`;
    
    case 'plain':
      return `=== ${header} ===\n\n${content}\n\n`;
    
    case 'markdown':
    default:
      const anchor = path.toLowerCase().replace(/[^\w]+/g, '-');
      let result = `## ${path} {#${anchor}}\n\n`;
      result += '```' + ext + '\n' + content + '\n```\n\n';
      return result;
  }
}

function stripComments(content, path) {
  const ext = path.split('.').pop().toLowerCase();
  
  // JavaScript, TypeScript, Java, C, C++, etc.
  if (['js', 'ts', 'jsx', 'tsx', 'java', 'c', 'cpp', 'h', 'cs', 'go', 'swift', 'kt'].includes(ext)) {
    // Remove single-line comments
    content = content.replace(/\/\/[^\n]*/g, '');
    // Remove multi-line comments
    content = content.replace(/\/\*[\s\S]*?\*\//g, '');
  }
  
  // Python, Ruby, Shell
  if (['py', 'rb', 'sh', 'bash', 'yaml', 'yml'].includes(ext)) {
    // Remove single-line comments (but not shebang)
    content = content.replace(/(?<!^)#[^\n]*/gm, '');
    // Remove docstrings
    content = content.replace(/"""[\s\S]*?"""/g, '');
    content = content.replace(/'''[\s\S]*?'''/g, '');
  }
  
  // HTML
  if (['html', 'htm', 'xml', 'svg'].includes(ext)) {
    content = content.replace(/<!--[\s\S]*?-->/g, '');
  }
  
  // CSS
  if (['css', 'scss', 'less'].includes(ext)) {
    content = content.replace(/\/\*[\s\S]*?\*\//g, '');
  }
  
  return content;
}

function estimateTokens(text) {
  // GPT-like tokenization approximation: ~4 characters per token
  return Math.ceil(text.length / 4);
}

function splitByTokens(text, maxTokens) {
  const chunks = [];
  const lines = text.split('\n');
  let currentChunk = '';
  let currentTokens = 0;
  
  for (const line of lines) {
    const lineTokens = estimateTokens(line + '\n');
    
    if (currentTokens + lineTokens > maxTokens && currentChunk) {
      chunks.push(currentChunk);
      currentChunk = '';
      currentTokens = 0;
    }
    
    currentChunk += line + '\n';
    currentTokens += lineTokens;
  }
  
  if (currentChunk) {
    chunks.push(currentChunk);
  }
  
  return chunks;
}

// UI Updates
function displayOutput(output) {
  elements.outputContent.textContent = output;
}

function displayWarnings(warnings) {
  if (warnings.length === 0) {
    elements.warningsContainer.hidden = true;
    return;
  }
  
  elements.warningsList.innerHTML = warnings.map(w => `<li>${w}</li>`).join('');
  elements.warningsContainer.hidden = false;
}

function updateStats(fileCount, output) {
  const chars = output.length;
  const words = output.trim().split(/\s+/).filter(w => w).length;
  const tokens = estimateTokens(output);
  
  elements.fileCount.textContent = formatNumber(fileCount);
  elements.charCount.textContent = formatNumber(chars);
  elements.wordCount.textContent = formatNumber(words);
  elements.tokenCount.textContent = formatNumber(tokens);
}

function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

function showProcessing(show) {
  elements.uploadZone.classList.toggle('processing', show);
}

function updateSplitNav() {
  elements.splitInfo.textContent = `Part ${currentChunkIndex + 1} of ${outputChunks.length}`;
  elements.prevChunk.disabled = currentChunkIndex === 0;
  elements.nextChunk.disabled = currentChunkIndex === outputChunks.length - 1;
}

function navigateChunks(delta) {
  currentChunkIndex += delta;
  currentOutput = outputChunks[currentChunkIndex];
  displayOutput(currentOutput);
  updateStats(processedFiles.length, currentOutput);
  updateSplitNav();
}

// Actions
async function copyToClipboard() {
  try {
    await navigator.clipboard.writeText(currentOutput);
    showToast('Copied to clipboard!', 'success');
  } catch (error) {
    showToast('Failed to copy', 'error');
  }
}

function downloadOutput() {
  const blob = new Blob([currentOutput], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  
  let filename = 'codebase-output';
  if (outputChunks.length > 1) {
    filename += `-part${currentChunkIndex + 1}`;
  }
  filename += '.md';
  
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  
  showToast('Downloaded ' + filename, 'success');
}

function clearOutput() {
  currentOutput = '';
  outputChunks = [];
  currentChunkIndex = 0;
  processedFiles = [];
  
  elements.outputSection.hidden = true;
  elements.warningsContainer.hidden = true;
  elements.splitNav.hidden = true;
  
  elements.fileCount.textContent = '0';
  elements.charCount.textContent = '0';
  elements.wordCount.textContent = '0';
  elements.tokenCount.textContent = '0';
  
  elements.zipInput.value = '';
  elements.folderInput.value = '';
  
  showToast('Cleared', 'success');
}

function showToast(message, type = '') {
  elements.toast.textContent = message;
  elements.toast.className = 'toast show' + (type ? ' ' + type : '');
  
  setTimeout(() => {
    elements.toast.className = 'toast';
  }, 3000);
}
