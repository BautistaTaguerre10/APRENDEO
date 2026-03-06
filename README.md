Aprendeo — Plataforma de Estudio Inteligente 🧠

Aprendeo es una aplicación web moderna diseñada para organizar, gestionar y optimizar el aprendizaje mediante herramientas colaborativas y asistencia de inteligencia artificial.

Permite estructurar proyectos de estudio, escribir documentos, guardar recursos útiles y utilizar un chat IA contextual para mejorar la comprensión del contenido.

🚀 Características

📚 Zonas de estudio
Organiza proyectos de aprendizaje en espacios temáticos.

📝 Editor de documentos
Editor avanzado con formato enriquecido y guardado automático.

🔎 Sistema de pistas
Guarda recursos como:

enlaces

videos

notas

respuestas generadas por IA.

🤖 Chat IA contextual
Asistente inteligente que responde en función del contenido del documento.

🔐 Autenticación segura
Sistema de login y registro usando Supabase Auth.

📱 Diseño responsivo
Interfaz optimizada para desktop y dispositivos móviles.

🛠️ Tecnologías
Frontend

Next.js 15

React 19

TypeScript

Backend

Supabase

PostgreSQL

Supabase Auth

Real-time subscriptions

UI / Estilos

Tailwind CSS

Radix UI

Lucide Icons

📦 Instalación
1. Clonar el repositorio
git clone https://github.com/tu-usuario/APRENDEO.git
cd APRENDEO
2. Instalar dependencias
npm install
3. Configurar Supabase

Crear un proyecto en
https://supabase.com

Obtener:

Project URL

anon key

service role key

Ejecutar el esquema de base de datos:

/supabase/schema.sql

en el SQL Editor de Supabase.

4. Variables de entorno

Crear el archivo:

.env.local
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

⚠️ La service role key es privada. Nunca la expongas en frontend.

5. Ejecutar el proyecto
npm run dev

Abrir en el navegador:

http://localhost:3000
📁 Estructura del Proyecto
APRENDEO
│
├── app
│   ├── api
│   ├── dashboard
│   ├── document
│   ├── login
│   └── zone
│
├── components
│   ├── ui
│   └── shared
│
├── contexts
├── lib
│   ├── services
│   └── supabase.ts
│
├── types
└── middleware.ts
🎯 Uso
1️⃣ Crear cuenta

Accede a:

/login

Puedes registrarte con:

email y contraseña

Google login

2️⃣ Crear zonas de estudio

Las zonas permiten agrupar proyectos o materias.

Ejemplo:

Matemática

Programación

Historia

3️⃣ Crear documentos

Dentro de cada zona puedes crear documentos de estudio con el editor.

4️⃣ Guardar pistas

Las pistas permiten almacenar información útil:

links

videos

notas

respuestas del asistente IA

5️⃣ Usar el Chat IA

El chat permite:

hacer preguntas sobre el documento

obtener explicaciones

guardar respuestas como pistas
