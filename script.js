const form = document.getElementById('receipt-form');
const receipt = document.getElementById('receipt');
const receiptLink = document.getElementById('receipt-link');
const instructionList = document.querySelector('.instruction-list');
const instructionPreset = document.getElementById('instruction-preset');
const customInstructions = document.getElementById('custom-instructions');
const resetBtn = document.getElementById('reset-btn');
const yearEl = document.getElementById('year');
const accentRadios = Array.from(document.querySelectorAll("input[name='accent']"));

const presets = {
  canva: [
    'Click the download button below to open your Canva template link.',
    'Ensure you are logged into your Canva account before proceeding.',
    'Select "Use template" to duplicate it to your Canva dashboard.',
  ],
  notion: [
    'Hit the download button to open the Notion template in your browser.',
    'Click "Duplicate" in the top-right corner to copy it to your workspace.',
    'Rename the duplicated template to fit your workflow.',
  ],
  sheets: [
    'Open the Google Sheets file via the download button below.',
    'Choose File → Make a copy to store it in your Google Drive.',
    'Share the copied sheet with collaborators if needed.',
  ],
};

const bindMap = {
  'client-name': document.querySelector('[data-bind="client"]'),
  'product-name': document.querySelector('[data-bind="product"]'),
  'delivery-email': document.querySelector('[data-bind="email"]'),
};

const sanitizeText = (value) => {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/[\u00A0\s]+/g, ' ').trim();
};

const sanitizeUrl = (value) => {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch (error) {
    return null;
  }
};

const renderInstructions = (items) => {
  instructionList.innerHTML = '';
  items.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    instructionList.appendChild(li);
  });
};

const updateInstructions = () => {
  const presetValue = instructionPreset.value;
  const customValue = sanitizeText(customInstructions.value);

  if (presetValue !== 'custom' && !customValue) {
    renderInstructions(presets[presetValue]);
    return;
  }

  if (customValue) {
    renderInstructions(customValue.split(/\n+/).map((line) => sanitizeText(line)).filter(Boolean));
    return;
  }

  renderInstructions([
    'Click the download button below to open your files.',
    'Follow the on-screen prompts to copy or save your template.',
    'Reply to this email if you need assistance.',
  ]);
};

const updateAccent = () => {
  const selected = accentRadios.find((radio) => radio.checked);
  if (selected) {
    receipt.setAttribute('data-accent', selected.value);
  }
};

const updatePreview = () => {
  Object.entries(bindMap).forEach(([fieldId, targetEl]) => {
    const input = document.getElementById(fieldId);
    if (!input || !targetEl) return;
    const cleaned = sanitizeText(input.value);

    if (!cleaned) {
      if (fieldId === 'client-name') {
        targetEl.textContent = 'Hello Creative Partner,';
      } else if (fieldId === 'product-name') {
        targetEl.textContent = 'Minimalist Canva Template';
      } else if (fieldId === 'delivery-email') {
        targetEl.textContent = 'Delivery to: you@example.com';
      }
      return;
    }

    if (fieldId === 'client-name') {
      targetEl.textContent = `Hello ${cleaned},`;
    } else if (fieldId === 'delivery-email') {
      targetEl.textContent = `Delivery to: ${cleaned}`;
    } else {
      targetEl.textContent = cleaned;
    }
  });

  updateInstructions();
  updateAccent();

  const url = sanitizeUrl(document.getElementById('link-url').value);
  if (url) {
    receiptLink.href = url;
    receiptLink.setAttribute('aria-label', 'Download digital product link');
  } else {
    receiptLink.href = '#';
    receiptLink.setAttribute('aria-label', 'Download link unavailable');
  }
};

const handleReset = () => {
  form.reset();
  customInstructions.value = '';
  instructionPreset.value = 'canva';
  updatePreview();
};

const exportAsPdf = async () => {
  const { jsPDF } = window.jspdf;
  const dataUrl = await htmlToImage.toPng(receipt, { cacheBust: true, pixelRatio: 2 });
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  const image = new Image();

  image.src = dataUrl;
  await new Promise((resolve) => {
    image.onload = resolve;
    image.onerror = resolve;
  });

  const ratio = Math.min(maxWidth / image.width, (pageHeight - margin * 2) / image.height);
  const renderWidth = image.width * ratio;
  const renderHeight = image.height * ratio;

  pdf.addImage(image, 'PNG', (pageWidth - renderWidth) / 2, margin, renderWidth, renderHeight);
  pdf.save(createFilename('receipt', 'pdf'));
};

const downloadDataUrl = (dataUrl, filename) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const createFilename = (prefix, extension) => {
  const productName = sanitizeText(document.getElementById('product-name').value || 'digital-product')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'digital-product';
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `${prefix}-${productName}-${timestamp}.${extension}`;
};

const exportAsImage = async (type) => {
  if (type === 'svg') {
    const dataUrl = await htmlToImage.toSvg(receipt);
    downloadDataUrl(dataUrl, createFilename('receipt', 'svg'));
    return;
  }

  if (type === 'png') {
    const dataUrl = await htmlToImage.toPng(receipt, { pixelRatio: 2 });
    downloadDataUrl(dataUrl, createFilename('receipt', 'png'));
    return;
  }

  if (type === 'jpg') {
    const dataUrl = await htmlToImage.toJpeg(receipt, { quality: 0.92, pixelRatio: 2 });
    downloadDataUrl(dataUrl, createFilename('receipt', 'jpg'));
    return;
  }

  if (type === 'webp') {
    const pngDataUrl = await htmlToImage.toPng(receipt, { pixelRatio: 2 });
    const image = new Image();
    image.src = pngDataUrl;

    await new Promise((resolve) => {
      image.onload = resolve;
      image.onerror = resolve;
    });

    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const webpDataUrl = canvas.toDataURL('image/webp', 0.92);
    downloadDataUrl(webpDataUrl, createFilename('receipt', 'webp'));
  }
};

const exportHtml = () => {
  const serializer = new XMLSerializer();
  const receiptClone = receipt.cloneNode(true);
  const htmlContent = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8" />\n<title>Digital Product Receipt</title>\n<link rel="stylesheet" href="styles.css" />\n</head>\n<body>\n${serializer.serializeToString(receiptClone)}\n</body>\n</html>`;
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  downloadDataUrl(url, createFilename('receipt', 'html'));
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};

const handleExport = async (event) => {
  const target = event.target.closest('button[data-export]');
  if (!target) return;

  const type = target.getAttribute('data-export');

  try {
    if (type === 'pdf') {
      await exportAsPdf();
    } else if (type === 'html') {
      exportHtml();
    } else {
      await exportAsImage(type);
    }
  } catch (error) {
    console.error('Export failed', error);
    target.setAttribute('aria-live', 'assertive');
    target.textContent = 'Export failed – retry';
    setTimeout(() => {
      target.removeAttribute('aria-live');
      target.textContent = target.dataset.export === 'pdf' ? 'Export as PDF' : `Export ${type.toUpperCase()}`;
    }, 2500);
  }
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updatePreview();
});

resetBtn.addEventListener('click', handleReset);

instructionPreset.addEventListener('change', () => {
  if (instructionPreset.value !== 'custom') {
    customInstructions.value = '';
  }
  updateInstructions();
});

customInstructions.addEventListener('input', () => {
  if (sanitizeText(customInstructions.value)) {
    instructionPreset.value = 'custom';
  }
  updateInstructions();
});

accentRadios.forEach((radio) => radio.addEventListener('change', updateAccent));

document.querySelector('.export-toolbar').addEventListener('click', handleExport);

yearEl.textContent = new Date().getFullYear();

updatePreview();
