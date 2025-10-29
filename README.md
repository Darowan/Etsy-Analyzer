# Digital Product Link Receipt Generator

This lightweight web app helps digital product sellers generate polished, branded PDF receipts that embed secure download links. It removes the need to design receipts manually in design tools—just fill in the essentials, choose delivery instructions, and export client-ready files in multiple formats.

## Features

- **Preset delivery instructions** for Canva, Notion, and Google Sheets templates, plus fully custom notes.
- **Secure link validation** that only accepts HTTPS download links.
- **Brand-ready preview** with selectable accent colors and instant updates.
- **Export suite** that saves the receipt as PDF, PNG, JPG, SVG, WebP, or the raw HTML markup.
- **Responsive, accessible UI** built with vanilla HTML, CSS Grid, and JavaScript.

## Getting Started

1. Open `index.html` in any modern browser.
2. Complete the composer form with client, product, and delivery details.
3. Choose a preset or enter your own instructions.
4. Use the export toolbar to download the receipt in your preferred format.

> Tip: For high-fidelity printing, use the PDF export option. The downloadable HTML includes semantic markup so you can further customise the template later.

## Tech Stack

- Vanilla HTML, CSS, and JavaScript
- [html-to-image](https://github.com/bubkoo/html-to-image) for raster/vector exports
- [jsPDF](https://github.com/parallax/jsPDF) for PDF generation

## Accessibility & Best Practices

- Keyboard-friendly controls and clear focus states
- High-contrast branding options and scalable typography
- Input sanitisation and URL validation for safer sharing

## License

MIT
