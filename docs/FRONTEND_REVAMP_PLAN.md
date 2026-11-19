# Frontend Revamp Architecture & Implementation Plan: "Renamr."

## Goal Description
Revamp the frontend application in `apps/web/` into a modern, minimalist, and interactive 3-page web application branded as **"Renamr."**. The application will feature:
1. **Landing Page (`/`)**: High-contrast, typographic aesthetic with an interactive Before/After renaming playground, feature highlights, and frictionless onboarding CTAs.
2. **Email & Password Authentication Page (`/auth`)**: Dedicated, non-Google authentication flow integrating directly with AWS Cognito UserPool (`ALLOW_USER_PASSWORD_AUTH`, `SignUp`, `ConfirmSignUp`) with a secondary Google OAuth option.
3. **User Dashboard (`/dashboard`)**: Full-featured authenticated workspace featuring active drag-and-drop uploads, real-time image status polling, multi-parameter search/filtering (by filename or Rekognition label), and single/bulk asset operations.

---

## User Review Required

> [!IMPORTANT]
> **Client-Side Routing Selection: Wouter vs React Router v6**
> We recommend **`wouter`** (~1.5 KB gzip) over `react-router-dom` (~18 KB gzip) for this project. `wouter` provides hook-based routing (`useRoute`, `useLocation`, `<Route>`, `<Switch>`), has native React 19 compatibility, zero external peer dependencies, and negligible bundle overhead. If you prefer standard `react-router-dom` v6/v7, please let us know.

> [!NOTE]
> **Cognito Direct Auth via Lightweight Fetch vs AWS SDK**
> To keep the client bundle fast and compact (<250 KB), we propose implementing Cognito email/password authentication using standard `fetch` calls to `https://cognito-idp.${region}.amazonaws.com/` (`X-Amz-Target: AWSCognitoIdentityProviderService.InitiateAuth / SignUp / ConfirmSignUp`). This avoids pulling in `@aws-sdk/client-cognito-identity-provider` (~1.2 MB uncompressed) into the frontend bundle.

> [!TIP]
> **Coolvetica Web Font Strategy**
> Since Coolvetica is a geometric display typeface, we will bundle local web font formats (`woff2` / `woff`) inside `apps/web/public/fonts/` with a robust fallback stack: `'Coolvetica', 'Helvetica Neue', 'Arial Black', sans-serif`.

---

## Brand Identity & Design System Specifications

### 1. Color Palette Tokens

The design language uses a high-contrast warm porcelain surface contrasted with deep burgundy wine crimson and charcoal typography:

| Token Name | Hex Value | Purpose | WCAG Contrast Ratio |
| :--- | :--- | :--- | :--- |
| `--color-accent-primary` | `#990011` | Primary brand accent, logos, active buttons, focus rings | **8.2:1** on Porcelain (AAA) |
| `--color-accent-hover` | `#7D000E` | Button hover and pressed states | **10.5:1** on Porcelain (AAA) |
| `--color-accent-subtle` | `rgba(153, 0, 17, 0.08)` | Accent pill backgrounds, active tabs, subtle highlights | — |
| `--color-bg-base` | `#FCF6F5` | Primary application surface (Warm Porcelain) | — |
| `--color-surface-card` | `#FFFFFF` | Elevated cards, dialog surfaces, input backgrounds | — |
| `--color-text-main` | `#1A1818` | Headlines, primary text, high-contrast labels | **17.3:1** on Porcelain (AAA) |
| `--color-text-muted` | `#6E6665` | Secondary descriptions, timestamps, metadata chips | **4.6:1** on Porcelain (AA) |
| `--color-border-subtle` | `#E8E1E0` | Subtle hairline dividers, card borders, input borders | — |
| `--color-border-hover` | `#C4B8B6` | Input hover and interactive focus boundaries | — |

### 2. Typography System

```css
/* Typography Scale */
--font-display: "Coolvetica", -apple-system, "Segoe UI", sans-serif;
--font-body: "Plus Jakarta Sans", "Inter", -apple-system, "Segoe UI", sans-serif;

/* Display Letter Spacing (-0.024em / tracking -24) */
--letter-spacing-display: -0.024em;
--letter-spacing-tight: -0.015em;
--letter-spacing-normal: 0em;

/* Scale */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 2rem;      /* 32px */
--text-4xl: 2.75rem;   /* 44px */
--text-hero: 3.75rem;  /* 60px */
```

### 3. Micro-Interactions & Elevation Tokens

- **Card Elevation**: Crisp 1px border (`#E8E1E0`) coupled with subtle ambient occlusion shadow:
  `box-shadow: 0 1px 3px rgba(26, 24, 24, 0.04), 0 6px 16px rgba(26, 24, 24, 0.02);`
- **Elevated Hover Elevation**:
  `box-shadow: 0 4px 12px rgba(153, 0, 17, 0.06), 0 12px 28px rgba(26, 24, 24, 0.05); transform: translateY(-2px);`
- **Transitions**: `cubic-bezier(0.16, 1, 0.3, 1)` (spring-like ease out for interactive widgets).

---

## Site Architecture & Route Map

```mermaid
flowchart TD
    Visitor([Public Visitor]) --> LandingRoute["/ (Landing Page)"]
    LandingRoute --> HeroDemo["Interactive Before/After Demo"]
    LandingRoute --> Playground["Simulated AI Rename Playground"]
    LandingRoute --> AuthCTA["CTA: Get Started Free / Sign In"]
    
    AuthCTA --> AuthRoute["/auth (Authentication Page)"]
    
    subgraph AuthModule["/auth Authentication Flows"]
        AuthRoute --> TabSignIn["Sign In Tab (Email + Password)"]
        AuthRoute --> TabSignUp["Sign Up Tab (Create Account)"]
        AuthRoute --> GoogleOAuth["Continue with Google (OAuth/PKCE)"]
        TabSignUp --> VerificationModal["6-Digit Verification Modal"]
        VerificationModal --> AutoLogin["Cognito Token Grant"]
    end
    
    GoogleOAuth --> CallbackRoute["/callback (OAuth Token Exchange)"]
    TabSignIn --> AuthenticatedSession[Session Stored in sessionStorage]
    AutoLogin --> AuthenticatedSession
    CallbackRoute --> AuthenticatedSession
    
    AuthenticatedSession --> DashboardRoute["/dashboard (Protected Dashboard)"]
    
    subgraph DashboardModule["/dashboard Features"]
        DashboardRoute --> HeaderShell["Header (Renamr. Logo, Profile, Logout)"]
        DashboardRoute --> UploadDropzone["Interactive File Dropzone"]
        DashboardRoute --> SearchFilterBar["Search & Label Filter Controls"]
        DashboardRoute --> ImageGallery["Image Cards Grid"]
        ImageGallery --> CardDetail["Confidence Tags & Rename Comparison"]
        ImageGallery --> Actions["Download & Delete Confirmation Dialog"]
    end
    
    DashboardRoute -.->|Sign Out| LandingRoute
    DashboardRoute -.->|Session Expired| AuthRoute
```

---

## Cognito Authentication Architecture

Cognito UserPoolClient (`image-renamer-web-${Stage}`) has `ALLOW_USER_PASSWORD_AUTH` and `ALLOW_REFRESH_TOKEN_AUTH` enabled with no client secret. We implement direct browser RPC calls:

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant AuthPage as /auth (Client)
    participant AuthContext as AuthContext
    participant Cognito as AWS Cognito IDP (ap-southeast-1)
    participant Dashboard as /dashboard

    alt Flow A: Email & Password Sign-In
        User->>AuthPage: Enter Email & Password, click "Sign In"
        AuthPage->>Cognito: InitiateAuth (USER_PASSWORD_AUTH)
        Cognito-->>AuthPage: Returns AuthenticationResult (id_token, refresh_token, access_token)
        AuthPage->>AuthContext: Store session & decode user claims
        AuthPage->>Dashboard: Redirect to /dashboard
    else Flow B: Account Registration & Verification
        User->>AuthPage: Enter Email & Password, click "Create Account"
        AuthPage->>Cognito: SignUp (username=email, password)
        Cognito-->>AuthPage: Returns UserConfirmed: false, CodeDeliveryDetails
        AuthPage->>AuthPage: Display Verification Code Modal
        User->>AuthPage: Enter 6-digit verification code
        AuthPage->>Cognito: ConfirmSignUp (username=email, code)
        Cognito-->>AuthPage: Returns 200 OK (User confirmed)
        AuthPage->>Cognito: Auto-login: InitiateAuth (USER_PASSWORD_AUTH)
        Cognito-->>AuthPage: Returns AuthenticationResult
        AuthPage->>Dashboard: Redirect to /dashboard
    else Flow C: Google OAuth Fallback
        User->>AuthPage: Click "Continue with Google"
        AuthPage->>Cognito: Redirect to /oauth2/authorize (PKCE + Google provider)
        Cognito-->>AuthPage: Redirect to /callback?code=...
        AuthPage->>Cognito: /oauth2/token exchange
        AuthPage->>Dashboard: Redirect to /dashboard
    end
```

---

## Page-by-Page Component Breakdown

### 1. Landing Page (`/`)
- **`LandingNav`**: Fixed/sticky top navigation bar with the stylized **Renamr.** logo (with crimson dot), navigation anchors (Playground, Features), and "Sign In" / "Launch App" button.
- **`HeroSection`**:
  - Typographic display headline in Coolvetica (`#990011` / `#1A1818`): *"Raw filenames into descriptive assets in seconds."*
  - Animated Before/After badge ticker: Interactive slider or auto-cycling visual comparing generic camera names (`IMG_8492.JPG`) with AI-generated semantic filenames (`golden-retriever-playing-fetch.jpg`).
- **`InteractivePlayground`**:
  - Browser-side demo dropzone where prospective users can drop any sample image without being logged in.
  - Automatically analyzes image dimensions/color histograms and runs client-side simulated Rekognition label tagging (`Dog 99%`, `Park 94%`, `Grass 89%`) with live auto-slug generation to instantly demonstrate the product value.
- **`FeatureGrid`**:
  - 4 high-contrast cards highlighting:
    1. *Cloud-Native Processing*: Zero local CPU lag, instant S3 presigned ingestion.
    2. *Amazon Rekognition Precision*: Computer-vision label detection with tunable confidence thresholds.
    3. *Zero Storage Bloat*: Direct presigned S3 delivery with temporary signed download URLs.
    4. *Multi-Tenant Security*: Cognito JWT verification, tenant-isolated DynamoDB partitions, and strict CORS.
- **`LandingFooter`**: Minimalist footer with copyright, GitHub link, and privacy/status links.

### 2. Email & Password Authentication Page (`/auth`)
- **`AuthShell`**: Split or centered clean card on warm porcelain surface (`#FCF6F5`).
- **`AuthCard`**:
  - Segmented control toggle: **"Sign In"** vs **"Create Account"**.
  - **Sign In Tab**:
    - Email address input with autofocus.
    - Password input with toggleable visibility eye icon.
    - "Forgot Password?" trigger (initiates Cognito `ForgotPassword` flow).
    - Primary CTA: Crimson "Sign In" button with loading spinner.
    - Separator divider: `"or continue with"`.
    - Secondary CTA: "Sign in with Google" button with official Google SVG mark.
  - **Sign Up Tab**:
    - Email address input.
    - Password input with real-time password strength indicators (8+ chars, uppercase, lowercase, number).
    - Primary CTA: Crimson "Create Account" button.
- **`VerificationModal`**:
  - Clean floating modal overlay with backdrop blur.
  - Prompt: *"Enter the 6-digit confirmation code sent to your email."*
  - Monospaced 6-digit PIN input with automatic focus advance.
  - "Resend Code" countdown timer (60s cooldown).
  - "Verify and Continue" button.

### 3. User Dashboard (`/dashboard`)
- **`DashboardHeader`**:
  - Renamr. brand logo (linking to `/dashboard`).
  - User identity badge: Displays signed-in email with subtle avatar initial.
  - Dark/Light mode toggle switch.
  - "Sign Out" button with confirmation tooltip.
- **`UploadZone`**:
  - Drag-and-drop boundary with dashed border that illuminates crimson on drag-over.
  - File picker button supporting multiple selections.
  - Live upload progress bar showing presigned S3 upload status.
- **`ControlBar`**:
  - Search & filter input: Real-time search by filename (original or generated) and by Rekognition label tags.
  - Status filter dropdown (`All`, `Completed`, `Processing`, `Pending`, `Failed`).
  - Refresh button with rotating icon during polling.
- **`ImageGallery`**:
  - Responsive grid: 1 column on mobile, 2 columns on tablet, 3-4 columns on wide screens.
  - **`ImageCard`**:
    - Image thumbnail preview with skeleton placeholder during lazy loading.
    - Status badge (`COMPLETED` in sage green, `PROCESSING` in amber, `FAILED` in crimson).
    - Filename display: Original camera name struck through or muted, with bold generated filename.
    - One-click copy icon next to generated filename with toast notification.
    - Confidence label chips (e.g., `Golden Retriever 99%`, `Outdoor 95%`).
    - Action bar: "Download" icon button (fetching signed URL) and "Delete" icon button.
- **`DeleteConfirmModal`**: Accessible dialog confirming deletion before calling API `DELETE /images/{imageId}`.

---

## Directory Structure Plan (`apps/web/src/`)

```text
apps/web/src/
├── assets/
│   └── fonts/
│       ├── Coolvetica-Regular.woff2
│       └── Coolvetica-Regular.woff
├── components/
│   ├── auth/
│   │   ├── AuthTabs.tsx              # Tab switcher (Sign In / Sign Up)
│   │   ├── LoginForm.tsx              # Email & Password sign-in form
│   │   ├── RegisterForm.tsx           # Account registration form
│   │   ├── VerificationModal.tsx      # Cognito 6-digit code confirmation
│   │   ├── GoogleButton.tsx           # Google OAuth sign-in button
│   │   └── PasswordInput.tsx          # Password field with show/hide toggle
│   ├── common/
│   │   ├── Banner.tsx                 # Alert/Error notification banner
│   │   ├── Button.tsx                 # Styled button with crimson/neutral variants
│   │   ├── Dialog.tsx                 # Accessible modal dialog primitive
│   │   ├── ErrorBoundary.tsx          # React error boundary
│   │   ├── Input.tsx                  # Standardized input with label and error state
│   │   ├── Skeleton.tsx               # Content skeleton placeholder
│   │   └── ThemeToggle.tsx            # Light/Dark mode switcher
│   ├── gallery/
│   │   ├── ControlBar.tsx             # Search input & status filter dropdown
│   │   ├── DeleteModal.tsx            # Confirmation modal for image deletion
│   │   ├── Dropzone.tsx               # Drag-and-drop file upload zone
│   │   ├── ImageCard.tsx              # Individual asset card with preview & tags
│   │   ├── ImageGrid.tsx              # Responsive grid container
│   │   └── StatusBadge.tsx            # Lifecycle state badge
│   ├── landing/
│   │   ├── BeforeAfterDemo.tsx        # Animated filename comparison showcase
│   │   ├── FeatureGrid.tsx            # 4-card core value propositions
│   │   ├── HeroSection.tsx            # Headline, subtext, and primary CTAs
│   │   ├── InteractivePlayground.tsx  # Interactive client-side test dropzone
│   │   ├── LandingFooter.tsx          # Minimalist footer
│   │   └── LandingNav.tsx             # Public navigation bar with Renamr. brand
│   └── layout/
│       ├── AppShell.tsx               # Common page shell wrapper
│       ├── DashboardHeader.tsx        # Top navigation for authenticated users
│       └── ProtectedRoute.tsx         # Route guard redirecting unauthenticated users
├── config/
│   └── env.ts                         # Validated environment configuration
├── contexts/
│   ├── AuthContext.tsx                # Expanded with email/password + verification methods
│   └── ThemeContext.tsx               # Theme state (porcelain/dark)
├── hooks/
│   ├── useAuth.ts                     # Auth hook consumer
│   ├── useImages.ts                   # Image listing, polling, and deletion
│   └── useUpload.ts                   # S3 presigned multipart upload hook
├── pages/
│   ├── AuthPage.tsx                   # /auth page route
│   ├── CallbackPage.tsx               # /callback route for OAuth token exchange
│   ├── DashboardPage.tsx              # /dashboard protected page route
│   └── LandingPage.tsx                # / public landing page route
├── services/
│   ├── apiClient.ts                   # Backend API Gateway HTTP client
│   ├── cognitoAuth.ts                 # Direct Cognito IDP fetch client (InitiateAuth, SignUp)
│   ├── images.ts                      # Image CRUD operations
│   └── mockRekognition.ts             # Client-side simulator for the landing playground
├── styles/
│   ├── fonts.css                      # @font-face declarations for Coolvetica & Plus Jakarta
│   ├── globals.css                    # Global resets and utility classes
│   └── tokens.css                     # Design tokens (colors, typography, shadows, easing)
├── types/
│   └── index.ts                       # Shared interfaces and type definitions
├── utils/
│   ├── crypto.ts                      # PKCE SHA-256 and random string generators
│   ├── formatters.ts                  # Date and byte formatters
│   ├── jwt.ts                         # JWT claims decoder and expiration checker
│   └── sanitize.ts                    # URL and HTML sanitization guards
├── App.tsx                            # Root router configuration (Wouter)
├── index.html                         # Favicons, fonts, meta tags, and CSP
└── main.tsx                           # Application entry point
```

---

## Phased Milestone Implementation Checklist

```markdown
- [ ] **Phase 1: Design Tokens, Typography & Font Assets**
  - [ ] Set up `apps/web/src/styles/tokens.css` with `#990011` crimson and `#FCF6F5` porcelain palette.
  - [ ] Configure `apps/web/src/styles/fonts.css` with Coolvetica font-face and fallback stack.
  - [ ] Add Google Fonts (`Plus Jakarta Sans`) link in `index.html`.
  - [ ] Verify WCAG AA/AAA contrast ratios across light and dark modes.

- [ ] **Phase 2: Routing Architecture & Page Shells**
  - [ ] Install lightweight router (`wouter`).
  - [ ] Create `ProtectedRoute.tsx` route guard.
  - [ ] Refactor `App.tsx` to mount routes for `/`, `/auth`, `/callback`, and `/dashboard`.
  - [ ] Create stub page components for `LandingPage`, `AuthPage`, and `DashboardPage`.

- [ ] **Phase 3: Cognito Direct Email/Password Auth Service**
  - [ ] Implement `cognitoAuth.ts` with `InitiateAuth`, `SignUp`, `ConfirmSignUp`, and error parsers.
  - [ ] Extend `AuthContext.tsx` with email/password methods and confirmation state.
  - [ ] Build `AuthPage.tsx` with tabbed Sign In / Create Account forms and `VerificationModal`.
  - [ ] Implement Google OAuth fallback button and preserve existing PKCE flow.
  - [ ] Author unit tests for `cognitoAuth.ts` and `AuthPage.tsx`.

- [ ] **Phase 4: Landing Page & Interactive AI Playground**
  - [ ] Build `LandingNav` with stylized "Renamr." branding.
  - [ ] Build `HeroSection` with animated Before/After filename comparison.
  - [ ] Build `InteractivePlayground` with client-side simulated Rekognition label tagging.
  - [ ] Build `FeatureGrid` with the 4 core value proposition cards.
  - [ ] Build `LandingFooter`.

- [ ] **Phase 5: Dashboard Revamp & Gallery Polish**
  - [ ] Build `ControlBar` with real-time filename & label search and status filters.
  - [ ] Enhance `ImageCard` with one-click copy, confidence label chips, and thumbnail skeletons.
  - [ ] Implement `DeleteModal` with accessible keyboard dialog controls.
  - [ ] Verify real-time polling updates across `PENDING` -> `PROCESSING` -> `COMPLETED`.

- [ ] **Phase 6: Full Verification, Testing & Build**
  - [ ] Update and expand Vitest test suites across components, routes, and services.
  - [ ] Run `npm run typecheck -w apps/web`.
  - [ ] Run `npm run test -w apps/web`.
  - [ ] Run `npm run build -w apps/web` to confirm clean production asset bundling.
```

---

## Verification Plan

### Automated Tests
1. **Typechecking**:
   ```bash
   npm run typecheck -w apps/web
   ```
2. **Unit & Component Tests**:
   ```bash
   npm run test -w apps/web
   ```
3. **Production Build**:
   ```bash
   npm run build -w apps/web
   ```
