# DocuChat AI

A full-stack Retrieval-Augmented Generation (RAG) web application that lets users upload PDF documents, index their content into semantic vector embeddings, and have grounded Q&A conversations with their documents.

**Live Demo:** [https://ai-pdf-chatbot-xi.vercel.app/](https://ai-pdf-chatbot-xi.vercel.app/)

## Architecture

```mermaid
flowchart LR
    Client["React 19 + Vite\n(Vercel)"] -->|"JWT + REST / Multipart"| API["Express 5 API\nCORS + Auth + Multer"]

    subgraph Ingest["1. PDF Ingestion (/api/upload)"]
        Parse["pdf-parse\nValidate & Extract"] --> Chunk["LangChain Splitter\n500 chars / 50 overlap"] --> Embed["bge-small-en-v1.5\nChunk Embeddings"]
    end

    subgraph RAG["2. RAG Chat (/api/chat)"]
        QEmbed["bge-small-en-v1.5\nQuery Embedding"] --> Search["Hybrid Search (topK=8)\nPinecone + Cosine Fallback"] --> LLM["Llama-3.1-8B-Instruct\nGrounded Answer"]
    end

    subgraph Store["3. Storage & Services"]
        Pinecone[("Pinecone\nVector Index")]
        LocalDB[("Local JSON Store\nusers, docs & vectors")]
        AuthMail["bcryptjs + JWT\nResend Reset Email"]
    end

    API --> Parse
    API --> QEmbed
    API <--> AuthMail
    Embed --> Pinecone
    Embed -->|"Mirror"| LocalDB
    Search <--> Pinecone
    Search <-->|"Fallback"| LocalDB
    AuthMail <--> LocalDB
```

## Features

- **User Authentication & Password Reset**: Sign up, log in, JWT-protected sessions (`/api/auth/me`), and email-based password reset via Resend.
- **PDF Ingestion Pipeline**: Validates `%PDF-` magic bytes and 10 MB file size limit, extracts text with `pdf-parse`, and splits text into overlapping chunks (`chunkSize: 500`, `chunkOverlap: 50`) using `@langchain/textsplitters`.
- **Semantic Embeddings & Hybrid Vector Storage**: Generates document and query embeddings with `BAAI/bge-small-en-v1.5` via Hugging Face Inference and stores/queries vectors in Pinecone with an automatic local JSON vector fallback (`localVectorService`) for continuity.
- **Grounded RAG Chat**: Answers questions strictly from retrieved document chunks using `meta-llama/Llama-3.1-8B-Instruct` via `@huggingface/inference`.
- **Document Workspace**: Upload PDFs, switch between uploaded documents in the sidebar, copy AI responses, and delete documents along with their stored vectors.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Framer Motion, React Router DOM, Axios, React Hot Toast
- **Backend**: Node.js, Express 5, Multer, `pdf-parse`, `bcryptjs`, `jsonwebtoken`, Resend
- **AI & Retrieval**: `@huggingface/inference`, `@langchain/community`, `@langchain/textsplitters`, `@pinecone-database/pinecone`

## Project Structure

```text
.
├── client/                 # React + Vite frontend
│   ├── public/             # Static assets & favicon
│   └── src/
│       ├── api/            # Axios client & auth interceptors
│       ├── components/     # UI components (ChatBox, Sidebar, UploadBox, BrandLogo, etc.)
│       ├── hooks/          # Auth context provider (useAuth)
│       └── pages/          # Login, Signup, Forgot/Reset Password, Upload, Chat pages
└── server/                 # Express REST API & RAG pipeline
    ├── controllers/        # Auth, chat, document, and upload handlers
    ├── middlewares/        # JWT auth, error handling, and PDF upload validation
    ├── routes/             # /api/auth, /api/chat, /api/documents, /api/upload
    ├── services/           # PDF parsing, embeddings, Pinecone/local vector store, LLM
    └── utils/              # Recursive character text chunking
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A [Hugging Face](https://huggingface.co/) API key (`HUGGINGFACEHUB_API_KEY`)
- Optional: A [Pinecone](https://www.pinecone.io/) index (`PINECONE_API_KEY`, `PINECONE_INDEX_NAME`) — falls back to local vector storage if unavailable
- Optional: A [Resend](https://resend.com/) API key (`RESEND_API_KEY`, `EMAIL_FROM`) for password reset emails

### 1. Clone the Repository

```bash
git clone https://github.com/sumitkumarkgit2425/docuchat-ai.git
cd docuchat-ai
```

### 2. Configure and Start the Backend

```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` with your credentials:

```env
PORT=5000
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_ORIGIN=http://localhost:5173
HUGGINGFACEHUB_API_KEY=your_huggingface_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=your_pinecone_index_name
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=DocuChat AI <no-reply@your-domain.example>
FRONTEND_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

### 3. Configure and Start the Frontend

```bash
cd ../client
npm install
cp .env.example .env
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://127.0.0.1:5000` by default.

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `POST` | `/api/auth/forgot-password` | Public | Request a password reset email |
| `POST` | `/api/auth/reset-password` | Public | Reset password with token |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `POST` | `/api/upload` | Bearer JWT | Upload, chunk, embed, and index a PDF |
| `GET` | `/api/documents` | Bearer JWT | List user's uploaded PDFs |
| `DELETE` | `/api/documents/:documentId` | Bearer JWT | Delete a PDF and its vectors |
| `POST` | `/api/chat` | Bearer JWT | Ask a question against an uploaded PDF |

## License

This project is licensed under the [MIT License](LICENSE).

## Author

**sumitkumarkgit2425** — [sumitkk005@gmail.com](mailto:sumitkk005@gmail.com)
