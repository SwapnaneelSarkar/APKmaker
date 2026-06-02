# APKMaker Monorepo 🚀

APKMaker is a next-generation, AI-driven Android application compiler. It bridges natural language prompting with native mobile execution by transforming a simple application description into a production-grade, release-signed Flutter APK—completely bypassing local Gradle, Android SDK, and Dart configuration steps for end users.

> **GitHub Description (under 350 chars):**
> *APKMaker: Transform natural language prompts into production-grade Android APKs. Powered by Groq LLMs & Flutter, it dynamically clarifies app specifications, generates clean Dart layouts, and compiles high-performance native binaries on the fly—completely bypassing local setup. Scaffolds, treeshakes, and builds release-signed APKs in seconds.*

---

## 🏗️ Repository Architecture

The project is managed as an NPM workspace monorepo:

```
apkmaker/
├── apps/
│   ├── web/          # Next.js 15 Frontend Web Dashboard (Port 3000)
│   └── server/       # Nest.js Backend Service & Compiler Engine (Port 3005)
└── packages/
    └── shared/       # Common TypeScript definitions & schemas (shared spec protocol)
```

---

## 🌟 Feature Highlights

1. **AI-Driven Clarification Engine**: Built on the **Groq Llama-3.3-70b** completion endpoint. Instead of standard hardcoded questionnaires, the system dynamically analyzes prompts for missing criteria and queries the user with tailored multi-choice questions before generating specifications.
2. **Dynamic UI Layout Compiler**: Maps synthesized specifications (`AppSpec` JSON) to standard rounded Material 3 layouts inside a custom-built Flutter compiler using `base_main.dart.hbs`.
3. **Synchronous/Asynchronous Build Pipelines**: 
   - **BullMQ + Redis Mode**: Scales builds asynchronously via server task queues when Redis is active.
   - **Dynamic Synchronous Fallback**: Statically checks local port `6379` at startup. If Redis is unavailable, it gracefully defaults to an in-memory queue that processes compilation synchronously without throwing exceptions or blocking NestJS modules.
4. **Authentic Release Compilations**: Triggers `flutter build apk --release` with native icon tree-shaking, package dependency downloads, and Supabase file uploads.

---

## 🚀 Prerequisites & Configuration

### 1. Requirements
Ensure your host machine has:
- **Node.js** (v18+)
- **Flutter SDK** (fully configured and globally added to your environment `PATH`)
- **Android SDK & Command Line Tools** (with accepted licenses: run `yes | flutter doctor --android-licenses` to verify)

### 2. Environment Setup
Create a `.env` file under `apps/server/.env` and configure:

```env
# Server Port
PORT=3005

# PostgreSQL Connection
DATABASE_URL="postgresql://username:password@localhost:5432/apkmaker"

# Supabase Credentials (for hosting compiled APK binary artifacts)
SUPABASE_URL="https://your-project-id.supabase.co"
SUPABASE_KEY="your-anon-or-service-role-key"

# Groq Cloud API Key (Completions client)
GROQ_API_KEY="gsk_bPAi..."

# Redis Credentials (Optional - system auto-bypasses if offline)
REDIS_HOST="localhost"
REDIS_PORT=6379
```

Create a `.env.local` file under `apps/web/.env.local` to point to the backend:
```env
NEXT_PUBLIC_API_URL="http://127.0.0.1:3005"
```

---

## 💻 Development & Build Scripts

Start both Next.js and Nest.js servers concurrently from the root directory:
```bash
npm run dev
```

### Individual Workspace Commands

- **Build everything**:
  ```bash
  npm run build
  ```
- **Build Backend Server only**:
  ```bash
  npm run build -w apps/server
  ```
- **Build Web Client only**:
  ```bash
  npm run build -w apps/web
  ```

---

## ⚙️ Compilation Process Under the Hood

When a user submits a prompt:
1. **Clarification Flow**: Groq identifies ambiguous variables (e.g., app name, color theme, navigation structure, tabs).
2. **AppSpec Synthesis**: The server merges prompt context with answered options, crafting an `AppSpec` structure.
3. **Flutter Bootstrapping**: The builder copies templates, configures `pubspec.yaml` with Google Fonts/HTTP modules, and builds `main.dart` with custom layouts.
4. **Binary Compilation**: Native Gradle tasks build the release-mode APK, reducing file size through tree-shaking and optimization.
5. **Artifact Publishing**: The signed APK is stored in Supabase storage and a signed download URL is served to the web dashboard.
# APKmaker
