import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatBotResponse(text: string): string {
  // First, linkify URLs
  let processedText = linkify(text);

  const lines = processedText.split('\n');
  let html = '';
  let inBulletedList = false;
  let inOrderedList = false;

  const closeLists = () => {
    if (inBulletedList) {
      html += '</ul>';
      inBulletedList = false;
    }
    if (inOrderedList) {
      html += '</ol>';
      inOrderedList = false;
    }
  }

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (trimmedLine.length === 0) {
      closeLists();
      continue;
    }

    // Markdown-style headings
    if (/^###\s+/.test(trimmedLine)) {
      closeLists();
      const content = trimmedLine.replace(/^###\s+/, '');
      html += `<h3 class="text-base font-semibold mt-3 mb-1">${inlineBold(content)}</h3>`;
      continue;
    }
    if (/^##\s+/.test(trimmedLine)) {
      closeLists();
      const content = trimmedLine.replace(/^##\s+/, '');
      html += `<h2 class="text-lg font-semibold mt-4 mb-2">${inlineBold(content)}</h2>`;
      continue;
    }
    if (/^#\s+/.test(trimmedLine)) {
      closeLists();
      const content = trimmedLine.replace(/^#\s+/, '');
      html += `<h1 class="text-xl font-bold mt-5 mb-3">${inlineBold(content)}</h1>`;
      continue;
    }

    // Ordered list items: "1. item"
    if (/^\d+\.\s+/.test(trimmedLine)) {
      if (!inOrderedList) {
        closeLists();
        html += '<ol class="list-decimal pl-5 mt-2">';
        inOrderedList = true;
      }
      const itemContent = trimmedLine.replace(/^\d+\.\s+/, '');
      html += `<li class="mb-1">${inlineBold(itemContent)}</li>`;
      continue;
    }

    // Bulleted list items: "- item"
    if (trimmedLine.startsWith('- ')) {
      if (!inBulletedList) {
        closeLists();
        html += '<ul class="list-disc pl-5 mt-2">';
        inBulletedList = true;
      }
      let itemContent = trimmedLine.slice(2);
      itemContent = inlineBold(itemContent);
      html += `<li class="mb-1">${itemContent}</li>`;
      continue;
    }

    // Lines wrapped entirely in **bold** treated as section titles
    if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**') && !trimmedLine.slice(2, -2).includes('**')) {
      closeLists();
      html += `<h3 class="text-md font-semibold mt-3 mb-1">${trimmedLine.slice(2, -2)}</h3>`;
      continue;
    }

    // Default paragraph
    closeLists();
    const processedLine = inlineBold(trimmedLine);
    html += `<p>${processedLine}</p>`;
  }

  closeLists();
  return html;
}

function inlineBold(s: string) {
  return s.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

export function linkify(text: string) {
  const urlRegex = /https?:\/\/[^\s]+/g;
  return text.replace(urlRegex, (url) => {
    let cleanUrl = url;
    let prefix = '';
    let suffix = '';

    // Handle trailing punctuation that is not part of the URL
    while (cleanUrl.length > 0 && '.,;!?'.includes(cleanUrl[cleanUrl.length - 1])) {
      suffix = cleanUrl[cleanUrl.length - 1] + suffix;
      cleanUrl = cleanUrl.slice(0, -1);
    }
    
    // Handle trailing parentheses that are not part of the URL
    while (cleanUrl.endsWith(')')) {
      const openParens = (cleanUrl.match(/\(/g) || []).length;
      const closeParens = (cleanUrl.match(/\)/g) || []).length;
      if (closeParens > openParens) {
        suffix = ')' + suffix;
        cleanUrl = cleanUrl.slice(0, -1);
      } else {
        break;
      }
    }

    // Handle URLs wrapped in parentheses, e.g. (https://example.com)
    if (cleanUrl.startsWith('(') && cleanUrl.endsWith(')')) {
      const core = cleanUrl.slice(1, -1);
      // Ensure parentheses within the core URL are balanced
      if ((core.match(/\(/g) || []).length === (core.match(/\)/g) || []).length) {
        cleanUrl = core;
        // The wrapping parentheses are discarded
      }
    } else if (cleanUrl.startsWith('(')) {
        // Handle just an opening parenthesis that is not part of the URL
        const openParens = (cleanUrl.match(/\(/g) || []).length;
        const closeParens = (cleanUrl.match(/\)/g) || []).length;
        if (openParens > closeParens) {
            prefix = '(';
            cleanUrl = cleanUrl.slice(1);
        }
    }

    return `${prefix}<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer">${cleanUrl}</a>${suffix}`;
  });
}
