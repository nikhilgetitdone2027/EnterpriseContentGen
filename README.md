# Enterprise AI Content Platform

Enterprise AI Content Platform is a production-ready, enterprise-grade SaaS application designed to generate platform-specific social media content. It leverages a multi-agent AI architecture and adheres strictly to your brand guidelines and compliance rules via a Retrieval-Augmented Generation (RAG) pipeline.

## 🚀 Features

- **Multi-Agent AI Workflow**: Built with LangGraph, utilizing specialized agents:
  - **Researcher**: Gathers context and analyzes brand guidelines.
  - **Drafter**: Generates platform-specific content strings.
  - **Reviewer**: Ensures content aligns with compliance and brand voice.
- **Knowledge Base Integration (RAG)**: Upload PDFs and documents that are ingested into a Pinecone vector database to guide the AI's content generation.
- **Human-in-the-Loop Feedback**: Review, edit, and approve content to ensure a continuous learning pipeline.
- **Modern Tech Stack**: React and Tailwind CSS on the frontend, built atop a scalable Node.js/Express backend.

## 🛠️ Technology Stack

**Frontend**
- React 19
- Vite
- Tailwind CSS v4
- React Router DOM
- Lucide React (Icons)

**Backend**
- Node.js & Express.js
- LangChain / LangGraph
- Google Gemini API (LLM)
- Pinecone (Vector Database)
- SQLite3
- PDF-parse & Multer (Document processing)

## 📁 Project Structure

```text
EnterpriseContentGen/
├── frontend/             # React / Vite application
│   ├── src/              # UI components, pages, and API hooks
│   ├── package.json      # Frontend dependencies
│   └── ...
└── server/               # Node.js Express server
    ├── agents/           # LangGraph agent definitions (Researcher, Drafter, Reviewer)
    ├── controllers/      # Route controllers
    ├── db/               # SQLite database setup
    ├── graph/            # LangGraph workflow orchestration
    ├── rag/              # RAG logic (Pinecone integration)
    ├── routes/           # API routes
    ├── services/         # Core business logic
    ├── uploads/          # Temporary file storage for document parsing
    ├── utils/            # Helper functions
    ├── server.js         # Entry node
    └── package.json      # Backend dependencies
```

## ⚙️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [Pinecone Account](https://www.pinecone.io/)
- [Google Gemini API Key](https://ai.google.dev/)

### Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd EnterpriseContentGen
   ```

2. **Environment Variables:**
   Create a `.env` file in the `server` directory and configure the following variables:
   ```env
   PORT=3000
   NODE_ENV=development

   # Google Gemini API
   GEMINI_API_KEY=your_gemini_api_key_here

   # Pinecone Vector DB
   PINECONE_API_KEY=your_pinecone_api_key_here
   PINECONE_INDEX_NAME=text

   # Database
   DB_PATH=./src/db/sqlite.db
   ```

3. **Install Backend Dependencies & Run Server:**
   ```bash
   cd server
   npm install
   node server.js
   ```

4. **Install Frontend Dependencies & Run App:**
   Open a new terminal.
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. **Access the Application:**
   Navigate to `http://localhost:5173` in your browser.

## 📖 How It Works

1. **Knowledge Base Setup**: Upload your brand guidelines, tone-of-voice documents, and compliance rules.
2. **Vectorization**: The backend chunks the documents using LangChain text splitters, converting text to embeddings stored securely in Pinecone.
3. **Execution**: Submit a prompt for social media content via the dashboard.
4. **Agentic Orchestration**: The LangGraph orchestrator directs the Researcher Agent to pull context from Pinecone, the Drafter Agent to create a first pass, and the Reviewer Agent to verify against constraints.
5. **Approval Workflow**: Users can finalize, provide feedback, or approve the drafted content on the frontend.

## 📄 License
ISC
