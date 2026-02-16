import { Node } from '@tiptap/core'
import { Image as BaseImage } from '@tiptap/extension-image'

export const ImageExtension = BaseImage.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: element => element.getAttribute('width'),
        renderHTML: attributes => {
          if (!attributes.width) {
            return {}
          }
          return { width: attributes.width }
        },
      },
      height: {
        default: null,
        parseHTML: element => element.getAttribute('height'),
        renderHTML: attributes => {
          if (!attributes.height) {
            return {}
          }
          return { height: attributes.height }
        },
      },
      resizable: {
        default: false,
        parseHTML: element => element.hasAttribute('data-resizable'),
        renderHTML: attributes => {
          if (!attributes.resizable) {
            return {}
          }
          return { 'data-resizable': '' }
        },
      },
    }
  },

  addNodeView() {
    return ({ editor, node, getPos }) => {
      const outerDiv = document.createElement('div')
      outerDiv.className = 'resizable-image-container'
      outerDiv.contentEditable = 'false'

      const img = document.createElement('img')
      img.src = node.attrs.src
      img.alt = node.attrs.alt || ''
      img.title = node.attrs.title || ''
      if (node.attrs.width) img.style.width = node.attrs.width
      if (node.attrs.height) img.style.height = node.attrs.height
      img.className = node.attrs.class || ''

      const resizeHandle = document.createElement('div')
      resizeHandle.className = 'resize-handle'

      outerDiv.appendChild(img)
      outerDiv.appendChild(resizeHandle)

      let startX: number, startWidth: number, startHeight: number

      const onMouseMove = (e: MouseEvent) => {
        const dx = e.clientX - startX
        const newWidth = Math.max(50, startWidth + dx)
        const newHeight = Math.max(50, startHeight + dx * (startHeight / startWidth))

        img.style.width = `${newWidth}px`
        img.style.height = `${newHeight}px`

        editor.commands.updateAttributes('image', {
          width: `${newWidth}px`,
          height: `${newHeight}px`,
        })
      }

      const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove)
        document.removeEventListener('mouseup', onMouseUp)
      }

      resizeHandle.addEventListener('mousedown', (e: MouseEvent) => {
        e.preventDefault()
        startX = e.clientX
        startWidth = img.offsetWidth
        startHeight = img.offsetHeight
        document.addEventListener('mousemove', onMouseMove)
        document.addEventListener('mouseup', onMouseUp)
      })

      return {
        dom: outerDiv,
        update: (updatedNode) => {
          if (updatedNode.type !== node.type) {
            return false
          }
          if (updatedNode.attrs.src !== img.src) {
            img.src = updatedNode.attrs.src
          }
          if (updatedNode.attrs.width !== img.style.width) {
            img.style.width = updatedNode.attrs.width
          }
          if (updatedNode.attrs.height !== img.style.height) {
            img.style.height = updatedNode.attrs.height
          }
          return true
        },
      }
    }
  },
}).configure({
  HTMLAttributes: {
    class: 'resize-image',
  },
})

export default ImageExtension