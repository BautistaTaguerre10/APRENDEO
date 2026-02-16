import html2pdf from 'html2pdf.js';

export async function exportHtmlToPdf(html: string, filename = 'documento.pdf') {
  // Crea un contenedor temporal oculto para renderizar solo el contenido editable principal
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  // Selecciona solo el div principal editable si existe
  const mainEditable = tempDiv.querySelector('.ProseMirror');
  const exportDiv = document.createElement('div');
  if (mainEditable) {
    exportDiv.appendChild(mainEditable.cloneNode(true));
  } else {
    exportDiv.innerHTML = html;
  }
  // Copia los estilos del editor al exportDiv
  const style = document.createElement('style');
  try {
    const cssText = await fetch('/components/rich-editor/styles.css').then(r => r.text());
    style.textContent = cssText;
  } catch {
    style.textContent = '';
  }
  exportDiv.prepend(style);
  exportDiv.style.position = 'static';
  exportDiv.style.left = '0';
  exportDiv.style.top = '0';
  exportDiv.style.width = '100%';
  exportDiv.style.minHeight = '100vh';
  exportDiv.style.background = '#fff';
  exportDiv.style.padding = '32px';
  exportDiv.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  exportDiv.style.fontSize = '1.1rem';
  exportDiv.style.color = '#1a202c';
  exportDiv.style.overflow = 'visible';
  exportDiv.className = 'rich-editor prose prose-sm sm:prose lg:prose-lg xl:prose-2xl';
  document.body.appendChild(exportDiv);

  try {
    await html2pdf()
      .set({
        margin: 0.5,
        filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, letterRendering: true },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
      })
      .from(exportDiv)
      .save();
  } finally {
    document.body.removeChild(exportDiv);
  }
}