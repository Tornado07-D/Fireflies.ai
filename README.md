<div align="center">
  <img src="https://fireflies.ai/images/logo.svg" alt="Fireflies.ai Logo" width="150"/>
  <h1>🌟 Fireflies.ai Clone 🌟</h1>
  <p><strong>A production-grade, full-stack recreation of the Fireflies.ai AI-powered Meeting Assistant</strong></p>

  [![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
  [![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python)](https://python.org)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
  [![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-D71F00?style=for-the-badge&logo=sqlalchemy)](https://www.sqlalchemy.org/)
</div>

<br/>

## 🚀 Overview

Welcome to the **Fireflies Clone**, an advanced full-stack web application designed to meticulously replicate the powerful features, aesthetic appeal, and intuitive user experience of Fireflies.ai. 

This project is a masterclass in modern web architecture, demonstrating how to build a scalable, AI-ready application that processes, analyzes, and presents complex meeting data seamlessly.

Whether it's interactive transcripts synced with media playback or AI-generated executive summaries, this application has it all, bundled in a beautifully crafted, responsive UI.

## ✨ Key Features

- 🎙️ **Interactive Smart Transcript:** A real-time, auto-scrolling transcript that highlights active segments precisely synced with the media player. Click anywhere in the text to jump to that moment in the audio!
- 🤖 **AI-Powered Insights Dashboard:** View automatically generated executive summaries, structured topic outlines, and intelligent action items.
- ⚡ **Dynamic Action Items:** View, toggle, and manage your to-dos generated directly from the meeting content. Changes are persisted optimistically for a blazing-fast UX.
- 🎵 **Custom Media Player:** A bespoke audio/video player tailored for meeting review with playback speed controls, volume adjustments, and a visual progress timeline.
- 🔍 **Global Search & Filtering:** Instantly find past meetings by title, participant, or date.
- 🎨 **Premium SaaS Aesthetics:** Pixel-perfect implementation of a modern SaaS dashboard using Tailwind CSS, featuring subtle micro-animations, glassmorphism, and a meticulously crafted dark/light mode adaptable layout.

## 🛠️ Technology Stack

This project leverages the bleeding edge of web development technologies to ensure maximum performance, developer experience, and scalability.

### Frontend 💻
*   **[Next.js (App Router)](https://nextjs.org/):** React framework for Server-Side Rendering (SSR), optimized routing, and SEO.
*   **[TypeScript](https://www.typescriptlang.org/):** Strictly typed codebase for zero-runtime errors.
*   **[Tailwind CSS](https://tailwindcss.com/):** Utility-first CSS framework for rapid, responsive, and highly customizable UI design.
*   **[CSS Modules](https://github.com/css-modules/css-modules):** Used alongside Tailwind for component-scoped, collision-free styling in complex interactive elements.
*   **[Lucide React](https://lucide.dev/):** Beautiful, consistent iconography.
*   **[Axios](https://axios-http.com/):** Robust HTTP client for API communication.

### Backend ⚙️
*   **[Python 3.10+](https://www.python.org/):** The lingua franca of AI and modern backend development.
*   **[FastAPI](https://fastapi.tiangolo.com/):** High-performance, highly scalable Python web framework based on standard Python type hints.
*   **[SQLAlchemy](https://www.sqlalchemy.org/):** The Python SQL toolkit and Object Relational Mapper that gives application developers the full power and flexibility of SQL.
*   **[Pydantic](https://docs.pydantic.dev/latest/):** Data validation and settings management using Python type annotations.
*   **[SQLite](https://www.sqlite.org/index.html):** Lightweight, disk-based database for zero-config rapid development and persistence.

## 🏗️ System Architecture

The application is strictly divided into two decoupled services communicating via a RESTful JSON API.

```mermaid
graph LR
    A[Client Browser] <-->|HTTP/REST| B(FastAPI Backend)
    B <-->|SQLAlchemy| C[(SQLite DB)]
    
    subgraph Frontend [Next.js App Router]
        D[Pages]
        E[UI Components]
        F[API Services Layer]
        D --> E
        D --> F
    end
    
    subgraph Backend [FastAPI Application]
        G[Router / Endpoints]
        H[Pydantic Schemas]
        I[CRUD Operations]
        J[SQLAlchemy Models]
        G --> H
        G --> I
        I --> J
    end
```

## 📂 Project Structure

```text
fireflies-clone/
├── backend/                  # FastAPI Application
│   ├── main.py               # API routes and application factory
│   ├── models.py             # Database table definitions
│   ├── schemas.py            # Pydantic data validation models
│   ├── crud.py               # Database interaction logic
│   ├── database.py           # DB connection setup
│   ├── seed.py               # Script to generate realistic mock data
│   └── requirements.txt      # Python dependencies
└── frontend/                 # Next.js Application
    ├── src/
    │   ├── app/              # Next.js routing (pages & layouts)
    │   ├── components/       # Reusable UI components (Transcript, Player)
    │   ├── services/         # Axios API clients
    │   └── types/            # TypeScript interfaces
    ├── tailwind.config.ts    # Tailwind configuration
    └── package.json          # Node dependencies
```

## 🗄️ Database Schema & Relationships

The database was meticulously designed using **SQLAlchemy** to ensure data integrity and to allow the seamless retrieval of complex meeting information in a single query. We chose a relational schema because a single meeting acts as the root entity for multiple structured data types (transcripts, action items, participants), which are best represented as one-to-many relationships.

### Design Decisions:
1. **UUIDs for Primary Keys**: Instead of auto-incrementing integers, we used UUIDs (`String`) for all primary keys. This prevents ID enumeration attacks, makes URL routing more secure (e.g., `/meeting/[uuid]`), and avoids ID collisions if we ever migrate to a distributed database or sync offline data.
2. **Cascade Deletes**: All child relationships (`participants`, `action_items`, etc.) are configured with `cascade="all, delete-orphan"`. This means if a user deletes a `Meeting`, the database automatically cleans up all associated transcripts and action items, preventing orphaned records and saving storage space.
3. **One-to-Many Architecture**: The schema is centralized around the `meetings` table. This allows the frontend to fetch a comprehensive `MeetingDetail` view (including transcript segments and action items) effortlessly.

### Entity-Relationship Diagram

```mermaid
erDiagram
    MEETINGS {
        string id PK "UUID"
        string title
        datetime date
        int duration "In seconds"
        text summary
        boolean is_favorite
        datetime created_at
        datetime updated_at
    }

    PARTICIPANTS {
        string id PK "UUID"
        string meeting_id FK
        string name
    }

    TRANSCRIPT_SEGMENTS {
        string id PK "UUID"
        string meeting_id FK
        string speaker
        text text
        int timestamp_seconds
        string timestamp_label "e.g., 04:15"
    }

    ACTION_ITEMS {
        string id PK "UUID"
        string meeting_id FK
        string title
        boolean completed
    }

    TOPICS {
        string id PK "UUID"
        string meeting_id FK
        string title
        int start_timestamp
    }

    MEETINGS ||--o{ PARTICIPANTS : "has many"
    MEETINGS ||--o{ TRANSCRIPT_SEGMENTS : "has many"
    MEETINGS ||--o{ ACTION_ITEMS : "has many"
    MEETINGS ||--o{ TOPICS : "has many"
```

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

*   [Node.js](https://nodejs.org/en/) (v18 or higher)
*   [Python](https://www.python.org/downloads/) (3.10 or higher)
*   Git

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/fireflies-clone.git
cd fireflies-clone
```

### 2. Backend Setup (FastAPI)

Open a new terminal window:

```bash
cd backend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Seed the database with realistic sample meetings
python seed.py

# Start the development server
uvicorn main:app --reload
```
The API will be running at `http://localhost:8000`. 
*Pro-tip: Visit `http://localhost:8000/docs` to see the automatically generated interactive Swagger API documentation!*

### 3. Frontend Setup (Next.js)

Open another terminal window:

```bash
cd frontend

# Install dependencies
npm install

# Start the Next.js development server
npm run dev
```
The UI will be accessible at `http://localhost:3000`.

## 🧠 Future Roadmap

While this clone is highly functional, here are some exciting features planned for future releases:
- [ ] **Real Audio Transcription:** Integration with Whisper API or Deepgram to actually process uploaded MP3/MP4 files into transcripts.
- [ ] **LLM Integration:** Connecting the backend to OpenAI/Anthropic to dynamically generate the Executive Summary and extract Action Items from raw transcripts.
- [ ] **WebSockets:** Real-time collaborative editing of notes and action items.
- [ ] **PostgreSQL Migration:** Upgrading from SQLite to PostgreSQL for production-ready scalability.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
<div align="center">
  <i>Built with ❤️ for a seamless meeting experience.</i>
</div>
