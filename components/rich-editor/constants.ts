// Constantes para textos en español
export const TEXTOS = {
  placeholder: "Escribe aquí tu contenido...",
  insertarImagen: "Insertar imagen",
  descripcionInsertarImagen: "Inserta una imagen desde URL o sube desde tu computadora",
  seleccionarImagen: "Por favor selecciona un archivo de imagen válido",
  url: "URL",
  subir: "Subir",
  ingresarURL: "Ingresa la URL de la imagen que deseas insertar",
  seleccionarArchivo: "Selecciona un archivo de imagen desde tu computadora",
  urlImagen: "Ingresa la URL de la imagen",
  urlCompleta: "Ingresa la URL completa (ej. https://ejemplo.com/imagen.jpg)",
  formatosSoportados: "Formatos soportados: JPG, PNG, GIF, SVG, WEBP",
  cancelar: "Cancelar",
  insertar: "Insertar",
  tamanoImagen: "Tamaño de la imagen",
  ancho: "Ancho",
  alto: "Alto",
  ajustarTamano: "Ajustar tamaño",
  tamanoOriginal: "Tamaño original",
  px: "px"
}

// Estilos CSS para hacer las imágenes redimensionables
export const imageResizeStyles = `
  .resizable-image-container {
    position: relative;
    display: inline-block;
  }

  .resizable-image-container img {
    display: block;
    max-width: 100%;
    height: auto;
  }

  .resizable-image-container .resize-handle {
    position: absolute;
    width: 10px;
    height: 10px;
    background: #0ea5e9;
    border: 1px solid #0ea5e9;
    border-radius: 50%;
    bottom: -5px;
    right: -5px;
    cursor: se-resize;
    z-index: 10;
  }

  .resizable-image-container:hover .resize-handle {
    opacity: 1;
  }
`