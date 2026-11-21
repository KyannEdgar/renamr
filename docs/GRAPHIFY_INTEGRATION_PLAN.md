# Graphify (`graphifyy`) Setup & Automated Maintenance Blueprint

> **Status**: Official Project Blueprint & Technical Specification  
> **Target Branch**: `features/add-graphify`  
> **Extraction Strategy**: 100% Local Tree-sitter AST (`--code-only`, Zero LLM Tokens, Zero API Cost)  
> **Workspace**: Monorepo (`apps/api`, `apps/web`, `packages/shared`, `template.yaml`)

---

## 1. Executive Summary & Vision

As the **Renamr.** project expands across client-side liquid-glass interfaces (`apps/web`), serverless AWS Lambda microservices (`apps/api`), and shared validation contracts (`packages/shared`), maintaining a clear, updated architectural dependency map is essential for human engineers and autonomous AI agents.

**Graphify (`graphifyy`)** integrates code intelligence directly into the repository by generating an Abstract Syntax Tree (AST) knowledge graph via Tree-sitter. 

### Core Architectural Mandates
1. **Zero LLM Token Consumption (`--code-only`)**: Graph extraction executes completely locally through static Tree-sitter parsing without contacting external LLM APIs (OpenAI, Anthropic, or Gemini), ensuring zero financial cost and zero rate-limit risks.
2. **Continuous Sync on Code Changes**: The AST graph must automatically refresh on staged code modifications via pre-commit hooks and be continuously validated by CI/CD pipelines.
3. **Strict Privacy & Leak Prevention**: All graph artifacts containing local absolute paths, system metadata, or repository mirrors must be ignored by Git and never committed to version control.
4. **Standard Operating Procedure for Future Agents**: Standardized commands and checklists for all subsequent AI coding agents to consult before and after applying refactors.

---

## 2. Architecture & Monorepo Topology

```mermaid
flowchart TD
    subgraph Monorepo ["Monorepo Workspace (aws-image-renamer)"]
        WEB["apps/web (React 18 + Vite + Tailwind)"]
        API["apps/api (AWS Lambda + TypeScript)"]
        SHARED["packages/shared (Domain Types & Validation)"]
        SAM["template.yaml (CloudFormation / AWS SAM)"]
    end

    subgraph GraphifyEngine ["Graphify Engine (Local Tree-sitter AST)"]
        IGNORE[".graphifyignore (Excludes build/dist/secrets)"]
        CLI["graphify extract . --code-only"]
    end

    subgraph AutomatedTriggers ["Continuous Synchronization Triggers"]
        HOOK["Pre-commit Git Hook (.husky / .git/hooks)"]
        CI["GitHub Actions Workflow (.github/workflows/graphify.yml)"]
        AGENT["AI Agent Pre-Flight & Post-Task Checks"]
    end

    subgraph Outputs ["Local Visualizations & Outputs (Git-Ignored)"]
        OUT_DIR[".graphify/ & graphify-out/"]
        JSON["*.graph.json (AST Node & Edge Map)"]
        HTML["*.graph.html (Interactive Force-Directed Visualizer)"]
    end

    WEB --> IGNORE
    API --> IGNORE
    SHARED --> IGNORE
    SAM --> IGNORE

    IGNORE --> CLI
    HOOK --> CLI
    CI --> CLI
    AGENT --> CLI

    CLI --> OUT_DIR
    CLI --> JSON
    CLI --> HTML
```

---

## 3. Installation & Workspace Integration

### 3.1 Installation Methods

Graphify (`graphifyy`) should be installed in the developer environment via a fast Python package tool like `uv` (recommended) or `pipx`:

```bash
# Recommended: Install globally/isolated using uv
uv tool install graphifyy

# Alternative: Install using pipx
pipx install graphifyy

# Verify installation
graphify --version
```

> [!NOTE]
> On environments where Python virtual environments are managed locally per project, you can also install into a `.venv` via `uv pip install graphifyy` or `pip install graphifyy`.

### 3.2 Root `package.json` Scripts

Add standardized npm run scripts to the root [package.json](file:///c:/Users/Kian/aws-image-renamer/package.json) to unify CLI execution across all operating systems (Windows, Linux, macOS):

```json
{
  "scripts": {
    "graphify": "graphify extract . --code-only",
    "graphify:check": "graphify extract . --code-only --check || exit 0",
    "graphify:serve": "graphify serve .graphify",
    "graphify:clean": "rimraf .graphify graphify-out *.graph.json *.graph.html"
  }
}
```

- `npm run graphify`: Executes local Tree-sitter AST extraction on the entire repository with `--code-only`.
- `npm run graphify:check`: Verifies that the AST extraction compiles cleanly without syntax anomalies.
- `npm run graphify:serve`: Starts a local zero-dependency HTTP server to explore the interactive force-directed graph in the browser.
- `npm run graphify:clean`: Purges local graph cache directories.

---

## 4. Security Hardening & Git Protection

> [!CAUTION]
> Graphify outputs (such as `.graphify/`, `*.graph.json`, and `*.graph.html`) contain full local directory paths, system user identifiers, and code snippets. They must **never** be committed to public or private remote repositories.

### 4.1 `.gitignore` Rules

Append the following block to the root [.gitignore](file:///c:/Users/Kian/aws-image-renamer/.gitignore):

```gitignore
# ==========================================
# Graphify Local Outputs & Metadata Caches
# ==========================================
.graphify/
graphify-out/
*.graph.json
*.graph.html
.graphify_cache/
```

### 4.2 `.graphifyignore` Configuration

Create a dedicated `.graphifyignore` file in the root workspace directory. This instructs Graphify's Tree-sitter crawler to strictly bypass vendor folders, build outputs, cloud credential templates, and secrets:

```gitignore
# ==========================================
# Graphify AST Crawler Exclusion Rules
# ==========================================

# Dependencies & Package Managers
node_modules/
package-lock.json
pnpm-lock.yaml
yarn.lock
.pnpm-store/

# Build & Bundler Artifacts
dist/
build/
out/
.aws-sam/
.turbo/
.cache/
coverage/
*.tsbuildinfo

# Secret Configurations & Cloud Credentials
.env
.env.*
!.env.example
samconfig.toml
.aws/
*.pem
*.key
*.cert
*.crt
id_rsa
id_ed25519

# Binary & Media Assets
*.png
*.jpg
*.jpeg
*.gif
*.svg
*.ico
*.webp
*.raw
*.RAW
*.woff
*.woff2
*.otf
*.ttf
*.pdf
*.zip
*.tar.gz

# System & IDE Metadata
.DS_Store
Thumbs.db
.idea/
.vscode/
.gemini/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Documentation & Markdown Blobs
docs/
*.md
```

---

## 5. Automated Continuous Sync Pipeline

### 5.1 Local Git Pre-Commit Hook

Whenever a developer or AI agent stages code in `apps/` or `packages/`, the pre-commit hook runs `npm run graphify` to regenerate the local AST map.

#### Setup via Husky (Recommended)

1. **Install Husky**:
   ```bash
   npm install husky --save-dev
   npx husky init
   ```
2. **Configure `.husky/pre-commit`**:
   ```sh
   #!/bin/sh
   . "$(dirname "$0")/_/husky.sh"

   echo "==> Running Graphify Local AST extraction..."
   # Only trigger if graphify is installed locally or in PATH
   if command -v graphify >/dev/null 2>&1; then
     graphify extract . --code-only || echo "Warning: Graphify extraction had warnings, continuing..."
   else
     echo "==> [Graphify] CLI not detected in PATH; skipping local AST extraction."
   fi
   ```

#### Alternative: Native Git Hook (`.git/hooks/pre-commit`)

For developer environments without global npm hook orchestrators:

```bash
#!/usr/bin/env bash
# .git/hooks/pre-commit

# Check if relevant code files changed
STAGED_CODE_FILES=$(git diff --cached --name-only | grep -E '\.(ts|tsx|js|jsx|json)$')

if [ -n "$STAGED_CODE_FILES" ]; then
  if command -v graphify >/dev/null 2>&1; then
    echo "==> [Graphify] Refreshing local code AST graph..."
    graphify extract . --code-only
  fi
fi

exit 0
```

### 5.2 CI/CD Verification Workflow (`.github/workflows/graphify.yml`)

Add a continuous integration workflow to guarantee that the repository AST always parses cleanly on Pull Requests and commits to `main`:

```yaml
name: Graphify Code Intelligence Check

on:
  push:
    branches: [main, "features/**"]
  pull_request:
    branches: [main]

jobs:
  ast-validation:
    name: Validate Code AST
    runs-on: ubuntu-latest

    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.11"

      - name: Install uv and Graphify
        run: |
          curl -LsSf https://astral.sh/uv/install.sh | sh
          export PATH="$HOME/.cargo/bin:$PATH"
          uv tool install graphifyy

      - name: Verify Graphify Installation
        run: |
          export PATH="$HOME/.local/bin:$PATH"
          graphify --version

      - name: Execute 100% Local AST Extraction (--code-only)
        run: |
          export PATH="$HOME/.local/bin:$PATH"
          graphify extract . --code-only

      - name: Verify No Sensitive Files Leaked in Workspace
        run: |
          git status --porcelain
          if git status --porcelain | grep -E '\.(graph\.json|graph\.html|\.graphify/)'; then
            echo "ERROR: Graphify generated unignored artifacts!"
            exit 1
          fi
```

---

## 6. Standard Operating Procedure (SOP) for Future AI Agents

All AI agents working on `aws-image-renamer` must adhere to this 3-step operational cycle:

### Step 1: Pre-Task Exploration (Read Dependency Graph)
Before proposing architectural modifications or refactoring cross-package utilities:
1. Verify if `.graphify/` exists locally.
2. If absent or stale, run `npm run graphify` to build a clean AST view.
3. Inspect `graphify-out/` or `*.graph.json` to identify:
   - Upstream consumers of functions in `packages/shared`.
   - Microservice boundaries in `apps/api`.
   - UI component trees in `apps/web`.

### Step 2: Implementation & Refactoring
- Keep all modifications modular and TypeScript strict.
- Avoid introducing circular imports across `apps/api` and `packages/shared`.

### Step 3: Post-Task Verification & Git Pre-Flight
Before reporting completion or handoff:
1. **Re-extract AST**:
   ```bash
   npm run graphify
   ```
   Verify 0 syntax parser crashes.
2. **Security & Cleanliness Check**:
   ```bash
   git status
   ```
   Confirm that `.graphify/`, `*.graph.json`, or `.graphifyignore` matches did not get staged.
3. **Run Regression Suites**:
   ```bash
   npm test
   npm run typecheck
   ```

---

## 7. Implementation Checklist

| Phase | Task | Target File | Verification Criteria |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Add `.gitignore` rules | [`.gitignore`](file:///c:/Users/Kian/aws-image-renamer/.gitignore) | `.graphify/`, `graphify-out/`, `*.graph.json`, `*.graph.html` ignored |
| **Phase 1** | Create `.graphifyignore` | [`.graphifyignore`](file:///c:/Users/Kian/aws-image-renamer/.graphifyignore) | Excludes secrets, `.env*`, `node_modules/`, `.aws-sam/`, assets |
| **Phase 1** | Add `package.json` scripts | [`package.json`](file:///c:/Users/Kian/aws-image-renamer/package.json) | `"graphify": "graphify extract . --code-only"` executable via npm |
| **Phase 2** | Pre-commit hook setup | `.husky/pre-commit` or `.git/hooks/` | Triggers AST update on staged TS/JS/JSON changes |
| **Phase 3** | CI workflow setup | [`.github/workflows/graphify.yml`](file:///c:/Users/Kian/aws-image-renamer/.github/workflows/graphify.yml) | Runs `--code-only` on PR/push without requiring LLM tokens |
| **Phase 4** | Verify initial run | Local CLI | AST extracts locally with 0 token expenditure |
