# Aprendeo - Plataforma de Estudio Inteligente

Una aplicación web moderna para organizar y optimizar tu proceso de aprendizaje, con integración de IA y herramientas colaborativas.

## 🚀 Características

- **Zonas de Estudio**: Organiza tus proyectos de aprendizaje en zonas temáticas
- **Editor de Documentos**: Editor rico con auto-guardado y formato avanzado
- **Sistema de Pistas**: Guarda enlaces, notas, videos y respuestas de IA
- **Chat IA**: Asistente inteligente contextual a tus documentos
- **Autenticación Segura**: Sistema de login/registro con Supabase
- **Diseño Responsivo**: Optimizado para desktop y móvil

## 🛠️ Tecnologías

- **Frontend**: Next.js 15, React 19, TypeScript
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **UI**: Tailwind CSS, Radix UI, Lucide Icons
- **Autenticación**: Supabase Auth
- **Base de Datos**: PostgreSQL con Row Level Security

## 📦 Instalación

### 1. Clonar el repositorio
```bash
git clone <repository-url>
cd APRENDEO
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar Supabase

#### Crear proyecto en Supabase
1. Ve a [supabase.com](https://supabase.com)
2. Crea un nuevo proyecto
3. Anota tu Project URL y anon key

#### Configurar la base de datos

⚠️ **IMPORTANTE**: Si obtienes el error `relation "documents" does not exist`, sigue las instrucciones detalladas en:

📋 **[INSTRUCCIONES_SETUP.md](./supabase/INSTRUCCIONES_SETUP.md)**

**Resumen rápido**:
1. Ejecuta `supabase/schema.sql` en el SQL Editor de Supabase
2. Ejecuta `supabase/functions/semantic_search.sql` en el SQL Editor de Supabase

O ejecuta el siguiente SQL en el SQL Editor de Supabase:

```sql
-- Tabla users (gestionada por Supabase Auth)
CREATE TABLE users (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla zones (zonas de estudio)
CREATE TABLE zones (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla documents
CREATE TABLE documents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  zone_id UUID REFERENCES zones(id) NOT NULL,
  title TEXT NOT NULL,
  content JSONB DEFAULT '{}'::JSONB,
  shared BOOLEAN DEFAULT FALSE,
  public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla resources (pistas guardadas)
CREATE TABLE resources (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  document_id UUID REFERENCES documents(id) NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('link', 'video', 'note', 'ia_response')),
  title TEXT NOT NULL,
  content_or_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla chat_messages
CREATE TABLE chat_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  document_id UUID REFERENCES documents(id) NOT NULL,
  user_id UUID REFERENCES users(id) NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla embeddings (opcional)
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE embeddings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  document_id UUID REFERENCES documents(id) NOT NULL,
  text_chunk TEXT NOT NULL,
  embedding vector(1536),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Configurar Row Level Security (RLS)
```sql
-- Habilitar RLS en todas las tablas
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE embeddings ENABLE ROW LEVEL SECURITY;

-- Políticas para users
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Políticas para zones
CREATE POLICY "Users can view own zones" ON zones
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own zones" ON zones
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own zones" ON zones
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own zones" ON zones
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para documents
CREATE POLICY "Users can view documents in own zones" ON documents
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM zones 
      WHERE zones.id = documents.zone_id 
      AND zones.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert documents in own zones" ON documents
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM zones 
      WHERE zones.id = documents.zone_id 
      AND zones.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update documents in own zones" ON documents
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM zones 
      WHERE zones.id = documents.zone_id 
      AND zones.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete documents in own zones" ON documents
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM zones 
      WHERE zones.id = documents.zone_id 
      AND zones.user_id = auth.uid()
    )
  );

-- Políticas para resources
CREATE POLICY "Users can view resources in own documents" ON resources
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM documents 
      JOIN zones ON documents.zone_id = zones.id
      WHERE documents.id = resources.document_id 
      AND zones.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert resources in own documents" ON resources
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM documents 
      JOIN zones ON documents.zone_id = zones.id
      WHERE documents.id = resources.document_id 
      AND zones.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update resources in own documents" ON resources
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM documents 
      JOIN zones ON documents.zone_id = zones.id
      WHERE documents.id = resources.document_id 
      AND zones.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete resources in own documents" ON resources
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM documents 
      JOIN zones ON documents.zone_id = zones.id
      WHERE documents.id = resources.document_id 
      AND zones.user_id = auth.uid()
    )
  );

-- Políticas para chat_messages
CREATE POLICY "Users can view messages in own documents" ON chat_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM documents 
      JOIN zones ON documents.zone_id = zones.id
      WHERE documents.id = chat_messages.document_id 
      AND zones.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert messages in own documents" ON chat_messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM documents 
      JOIN zones ON documents.zone_id = zones.id
      WHERE documents.id = chat_messages.document_id 
      AND zones.user_id = auth.uid()
    )
  );
```

### 4. Configurar variables de entorno
Crea un archivo `.env.local` en la raíz del proyecto:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Nota**: Para obtener la `SUPABASE_SERVICE_ROLE_KEY`:
1. Ve a tu proyecto de Supabase
2. Settings > API
3. Copia la "service_role" key (¡mantén esta segura!)

### 5. Ejecutar el proyecto
```bash
npm run dev
```

El proyecto estará disponible en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
APRENDEO/
├── app/                    # App Router de Next.js
│   ├── api/               # API Routes
│   ├── dashboard/         # Dashboard principal
│   ├── document/          # Editor de documentos
│   ├── login/             # Página de autenticación
│   └── zone/              # Páginas de zonas
├── components/            # Componentes React
│   ├── ui/               # Componentes de UI base
│   └── ...               # Componentes específicos
├── contexts/             # Contextos de React
├── lib/                  # Utilidades y servicios
│   ├── services/         # Servicios de API
│   └── supabase.ts       # Cliente de Supabase
├── types/                # Tipos de TypeScript
└── middleware.ts         # Middleware de autenticación
```

## 🎯 Uso

### 1. Registro/Login
- Accede a `/login` para crear una cuenta o iniciar sesión
- Puedes usar email/password o autenticación con Google

### 2. Crear Zonas de Estudio
- En el dashboard, crea zonas para organizar tus proyectos
- Cada zona puede contener múltiples documentos

### 3. Crear Documentos
- Dentro de cada zona, crea documentos para tus apuntes
- Usa el editor rico para dar formato a tu contenido

### 4. Agregar Pistas
- En cada documento, usa el panel de pistas para guardar:
  - Enlaces útiles
  - Videos explicativos
  - Notas importantes
  - Respuestas de IA

### 5. Chat IA
- Usa el chat IA para hacer preguntas sobre tu documento
- Las respuestas se pueden guardar como pistas

## 🔧 Desarrollo

### Comandos disponibles
```bash
npm run dev          # Servidor de desarrollo
npm run build        # Construir para producción
npm run start        # Servidor de producción
npm run lint         # Linting
```

### Próximos Pasos Sugeridos

- [ ] Sistema de etiquetas para pistas
- [ ] Compartir documentos entre usuarios
- [ ] Exportar documentos a PDF/Word

- [ ] Notificaciones en tiempo real

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request.

---

**Aprendeo** - Transforma tu forma de aprender 🧠✨#   A P R E N D E O . 1 . 0 . 0  
 #   A P R E N D E O  
 