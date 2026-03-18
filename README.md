# Codebase to String 📄➡️💬

![hero](hero.png)

A feature-rich Chrome extension that converts your entire codebase into a clean, LLM-optimized string. Perfect for feeding large chunks of context to ChatGPT, Claude, and other AI models without the hassle of manual copy-pasting.

## 🚀 Key Features

-   **📁 Multi-Source Upload**: Drag and drop a folder directly, or upload a `.zip` archive.
-   **✂️ Token Optimization**: 
    -   Automatically **strips comments** (supports JS, TS, Python, C++, etc.).
    -   Removes redundant **blank lines**.
    -   Calculates **estimated tokens** to help you stay within model limits.
-   **🧩 Smart Chunking**: Automatically splits large codebases into multiple parts based on your preferred **token budget**.
-   **🛡️ Security First**: Detects and **warns about sensitive data** (API keys, secrets, passwords) before you export.
-   **📑 Organized Output**: 
    -   Generates a **Table of Contents** with internal links.
    -   Supports **Markdown, XML, and Plain Text** formats.
    -   Customizable file headers.
-   **⚙️ Flexible Filtering**: Exclude specific directories (`node_modules`, `.git`, etc.) or only include certain file extensions.
-   **🌓 Modern UI**: Sleek, responsive design with **Dark and Light mode** support.

## 🛠️ Installation

Since this is a developer tool not yet on the store, you can load it as an unpacked extension:

1.  **Clone the repository** (optional, or just download the files):
    ```bash
    git clone https://github.com/yourusername/codebase-to-string.git
    ```
2.  Open Chrome and navigate to `chrome://extensions/`.
3.  Enable **Developer mode** (toggle in the top right corner).
4.  Click **Load unpacked** and select the folder where you saved this project.
5.  Pin the extension to your toolbar for easy access!

## 📖 How to Use

1.  **Open the Extension**: Click the "Codebase to String" icon in your Chrome toolbar.
2.  **Upload Your Files**: Drag a folder or ZIP file into the upload zone, or use the selection buttons.
3.  **Configure Settings**: 
    -   Adjust **File Extensions** to filter specific languages.
    -   Set a **Token Budget** if you're dealing with a large codebase.
    -   Toggle **LLM Optimizations** like comment stripping or ToC.
4.  **Copy or Download**: 
    -   Use the **Copy** button to grab the formatted string.
    -   If the output is split into parts, use the navigation arrows to copy each chunk.
    -   Download the entire output as a `.md` file for later use.

## 🧰 Technologies Used

-   **HTML5/CSS3**: Vanilla styles with custom CSS variables for theming.
-   **JavaScript (ES6+)**: Core logic for file processing and formatting.
-   **JSZip**: Library for handling `.zip` file decompression.
-   **Chrome Extension API (V3)**: Modern extension manifest and permissions.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

*Made with ❤️ for AI-assisted development.*
