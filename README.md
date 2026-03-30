# Enterprise AI Content Platform

The **Enterprise AI Content Platform** is a production-ready, enterprise-grade SaaS application designed to generate highly compliant, platform-specific social media content. It leverages a multi-agent AI framework to intelligently draft content while strictly adhering to uploaded brand guidelines via a precise Retrieval-Augmented Generation (RAG) pipeline.

## 🚀 Key Features

*   **Cost-Optimized Hybrid AI Architecture**: 
    *   **Local Embedding (Zero Cost)**: We natively integrate `Xenova/all-MiniLM-L6-v2` via Transformers.js to perform document parsing, vectorization, and embedding generation entirely on local hardware. By keeping embedding offline, you achieve massive cost savings by never paying cloud providers for bulk semantic token processing!
    *   **Cloud Intelligence (Gemini)**: The heavy-lifting intelligence is routed exclusively to Google's highly efficient `gemini-2.5-flash`, keeping LLM API consumption strictly limited to reasoning logic rather than bulk knowledge chunking.
*   **Multi-Agent AI Workflow**: Built with `LangGraph`, orchestrating three specialized agents:
    *   **Researcher**: Dynamically queries the Pinecone vector database to pull down relevant brand guidelines and compliance rules.
    *   **Drafter**: Generates platform-specific content (LinkedIn, Twitter, Facebook, etc.) mimicking required enterprise tones.
    *   **Reviewer**: Acts as a strict automated guardrail, cross-referencing drafted text against retrieved rules to ensure zero compliance breaches.
*   **Human-in-the-Loop Reprompting**: Empowers human editors via a live dashboard to dynamically reject and recursively reprompt AI drafts with granular feedback natively injected back into the LangGraph loop.
*   **Vector Knowledge Base**: Secure semantic document ingestion via Pinecone Serverless.

---

## 🛠️ Technology Stack

### **Frontend Infrastructure**
*   **React 19 & Vite**: Ultra-fast component rendering and hot-module replacement.
*   **Tailwind CSS v4**: Utility-first premium glassmorphic styling.
*   **React Router DOM**: Seamless client-side routing.
*   **Lucide React**: Clean, modern iconography.

### **Backend Infrastructure**
*   **Node.js & Express.js (ES Modules)**: High-performance routing and API endpoints.
*   **LangChain & LangGraph**: Agentic workflow orchestration and cyclic graph routing.
*   **Google Gemini API**: Advanced LLM reasoning (`@langchain/google-genai`).
*   **Pinecone DB**: Serverless vector database for ultra-low latency semantic similarity search.
*   **Transformers.js**: Native local hardware execution of HuggingFace models (`Xenova`).
*   **SQLite3**: Persistent, zero-config relational storage for draft tracking and human feedback logging.

---

## 📁 Project Architecture

```text
EnterpriseContentGen/
├── frontend/             # Single-Page React Application
│   ├── src/              # UI components, Reprompt Dashboards, API hooks
│   └── package.json      
└── server/               # Node.js Server & Agent Brain
    ├── agents/           # LangChain Model Definitions (Researcher, Drafter, Reviewer)
    ├── controllers/      # Graph invocation & DB Express controllers
    ├── db/               # SQLite history logs
    ├── graph/            # Stateful LangGraph orchestration (Edges & Reducers)
    ├── rag/              # Local PDF processing and Transformer.js Vectorization
    ├── routes/           # REST endpoints
    ├── services/         # Pinecone SDK initializations
    └── server.js         # Entry node
```

---

## ⚙️ Getting Started

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18+ Required)
*   [Pinecone Account](https://www.pinecone.io/) (Free Serverless Index)
*   [Google AI Studio API Key](https://aistudio.google.com/)

### Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd EnterpriseContentGen
   ```

2. **Configure Environment Variables:**
   Create a `.env` file in the `./server/` directory:
   ```env
   # Google Gemini API
   GEMINI_API_KEY=your_gemini_api_key_here

   # Pinecone Vector DB
   PINECONE_API_KEY=your_pinecone_api_key_here
   PINECONE_INDEX_NAME=your_index_name  # e.g., 'enterprise-rag'

   # System
   PORT=3000
   NODE_ENV=development
   DB_PATH=./db/sqlite.db
   ```

3. **Boot the AI Backend:**
   Installs LangChain, Pinecone, and Transformers.js.
   ```bash
   cd server
   npm install
   node server.js
   ```

4. **Boot the React Frontend:**
   *Open a separate terminal instance.*
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. **Initialize:** 
   Navigate to `http://localhost:5173`. Upload your brand PDFs via the Document Manager to trigger the local `Xenova` embedding pipeline before generating content!

---

## 📖 The Enterprise Workflow

1. **Local Ingestion Pipeline**: You upload brand PDFs to the frontend. Node.js chunks the text, downloads the Xenova model locally to perform zero-cost matrix embeddings, and silently upserts the payloads to Pinecone.
2. **Context Trigger**: You request a "LinkedIn Announcement" in an "Authoritative" tone via the Generator UI.
3. **Agent Delegation**: 
   - *Researcher* queries Pinecone for matching brand context.
   - *Drafter* pulls the topic and context to write the post using Gemini 2.5 Flash.
   - *Reviewer* takes the drafted post, aggressively grades it against the retrieved rules, and passes or fails it.
4. **Human Review**: The surviving draft lands in the `Review Dashboard`. A human editor can finalize it or provide written feedback and click **Reject & Reprompt**, immediately triggering a recursive AI correction loop.

## 📄 License
ISC
