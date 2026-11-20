<div align="center">
  <img src="https://github.com/user-attachments/assets/87c9433b-424b-4b12-9b23-22bb5d2c9815" width="220" alt="Renamr. Logo" />
  
  # Renamr.: Serverless AI Image Renaming & Computer-Vision Pipeline
  **Developer:** Kian Edgar V. Abustan
</div>

> **Note to Readers:** Renamr. is a cloud-native application built 100% natively on Amazon Web Services (AWS) using the AWS Serverless Application Model (AWS SAM). This README provides the technical documentation, architectural overview, and design principles behind the project.

---

## 📌 Project Overview

Whenever photos are captured on smartphones, DSLRs, or screen-recording tools, they are assigned arbitrary, uninformative filenames such as `IMG_9482.jpg`, `DSC_0021.png`, or `Screenshot_20261118.png`. For content creators, digital marketers, and creative teams, organizing and locating these assets manually is tedious and time-consuming.

**Renamr.** solves this problem by using cloud computer vision to automatically transform raw camera files into clean, descriptive filenames (e.g., `golden-retriever-playing-fetch.jpg`). 

Built completely serverless on AWS, Renamr. eliminates fixed hosting costs, handles unpredictable upload traffic gracefully, and uploads images directly to storage without routing heavy binaries through application servers.

---

## ⚙️ How It Works: The Event-Driven Pipeline

The application operates through a decoupled, two-part cloud workflow:

* **Direct-to-S3 Ingest Pipeline:**
  1. A user logs in securely using Amazon Cognito (email/password with verification code, or Google OAuth).
  2. When selecting an image, the browser requests an upload authorization via `POST /upload-url`.
  3. An AWS Lambda function generates a unique identifier (`ULID`), logs an initial `PENDING` record in Amazon DynamoDB, and returns an S3 Pre-Signed Upload URL.
  4. The client uploads the image directly to the Amazon S3 Input Bucket. Bypassing application servers eliminates bandwidth costs, memory spikes, and proxy bottlenecks.

* **Asynchronous Computer-Vision Pipeline:**
  1. Once the file lands in S3, an automated event notification sends a message to an Amazon SQS queue. Using a queue buffers sudden upload spikes so compute resources are never overwhelmed.
  2. An Image Processor Lambda function consumes the message from the queue and acquires an atomic lock in DynamoDB to guarantee idempotent, single-execution processing.
  3. **Magic Byte Verification:** The function inspects the first 16 bytes of the file to verify it is genuinely a valid JPEG or PNG binary, rejecting spoofed or malicious uploads.
  4. **AI Detection & Smart Naming:** The Lambda calls Amazon Rekognition (`DetectLabels`) to identify subjects, scenes, and actions. A custom leaf-node filtering algorithm prunes broad parent categories (e.g., suppressing "Animal" if "Golden Retriever" is present), selects the top confidence tags (>=80%), and formats them into a standardized kebab-case filename.
  5. **Storage Promotion & Finalization:** The renamed asset is moved to the permanent S3 Output Bucket, the raw upload in the Input Bucket is permanently deleted, and DynamoDB is updated to `COMPLETED`. The user can instantly preview and download the renamed asset from their dashboard.

---

## 🛠️ Technology Stack & Infrastructure

Renamr. pairs an event-driven AWS cloud backend with a responsive, modern web interface.

### Backend Infrastructure (Amazon Web Services)
* **Compute & Queuing:** 
  * **AWS Lambda (Node.js 22 on ARM64 Graviton):** Runs backend logic on demand, executing in milliseconds with zero idle costs.
  * **Amazon SQS & Dead Letter Queue (DLQ):** Buffers ingestion workloads and provides automatic retries, safely archiving unprocessable jobs after 3 attempts.
* **Computer Vision & Machine Learning:** 
  * **Amazon Rekognition:** Detects objects, animals, landscapes, and actions with high-confidence probabilistic scoring.
* **Storage & Database:** 
  * **Amazon S3:** Uses an *Input Bucket* (with a 1-day automatic expiration lifecycle for abandoned uploads) and an *Output Bucket* (with AES-256 server-side encryption and TLS-only enforcement).
  * **Amazon DynamoDB:** A single-table NoSQL database tracking image records, processing states (`PENDING` → `PROCESSING` → `COMPLETED` / `FAILED`), and label metadata under pay-per-request pricing.
* **Authentication, API, & Security:** 
  * **Amazon Cognito User Pools:** Handles user authentication, email verification codes, and Google OAuth federation with PKCE security.
  * **Amazon API Gateway (HTTP API v2):** Routes client requests, enforces rate throttling (20 burst, 10 req/s), and validates Cognito JWT access tokens.
  * **AWS IAM:** Enforces least-privilege execution roles across all Lambda functions with resource-level ARN boundaries.
* **Infrastructure as Code & Observability:** 
  * **AWS SAM / CloudFormation:** The entire cloud architecture is versioned and deployed declaratively via `template.yaml`.
  * **Amazon CloudWatch & AWS Budgets:** Captures structured JSON logs via AWS Lambda Powertools and triggers automated spending alerts if projected costs exceed set thresholds.

### Frontend Web Application
* **Framework & Build:** React 18, TypeScript, and Vite for fast builds and type-safe UI logic.
* **Design System & Aesthetics:** A minimalist dark obsidian interface inspired by high-end Web3/fintech design, featuring frosted glass components (`backdrop-blur`), subtle cursor depth tracking, and Coolvetica display typography.
* **Interactive Live Scanner Demo:** A landing page demonstration utilizing real photography, animated laser scanning overlays, and interactive label toggling.
* **Strict Iconography Standards:** **Zero informal emojis** across all components, utilizing sharp, professional vector icons from `lucide-react`.

---

## 📈 Business Model & Operational Efficiency

The architecture was engineered to maximize gross margins and eliminate traditional infrastructure overhead:

* **Zero Fixed Costs ($0.00 Idle Overhead):** Because all services are serverless and bill strictly per request, the platform costs nothing when users are not actively processing images.
* **Low Unit Economics:** Processing **10,000 images** in a month costs approximately **$13.84** in total AWS infrastructure costs (~$10.00 for Rekognition, with compute, database, and storage making up the remainder).
  $$\text{Unit Cost} \approx \mathbf{\$0.00138 \text{ per processed image}}$$
* **Direct-to-S3 Bandwidth Savings:** Bypassing API Gateway for raw image payloads saves significant data transfer fees ($0.09/GB) and keeps Lambda execution times short (~150ms).
* **Healthy SaaS Margins:** Charging $9.99/month for a Pro tier (2,500 images) incurs only ~$3.50 in direct AWS costs, yielding an estimated **65%+ gross profit margin**.
