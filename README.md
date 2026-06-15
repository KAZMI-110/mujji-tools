# AI-WEB_VULN_SCAN - AI-Driven Security Operations Center

AI-WEB_VULN_SCAN is a production-grade, AI-driven penetration testing and security operations dashboard. It features a React-based frontend built with Vite and TanStack, and a fast, concurrent Python backend powered by FastAPI.

## Project Structure

- `src/` - Frontend React/Vite code
- `backend/` - FastAPI server and AI security scanning engine

## Prerequisites

To run this project, you will need to have installed:

- [Node.js](https://nodejs.org/) (v18+)
- [Python](https://www.python.org/) (3.10+)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Hussain-Ed/your-repo-name.git
cd your-repo-name
```

### 2. Configure the Backend

1. Open a terminal and navigate to the `backend` folder.
2. Install the required Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. **API Key Setup**: Open `backend/config/config.yaml` and replace the placeholder API key with your actual OpenAI/Anthropic API key.

### 3. Configure the Frontend

1. Open a separate terminal and navigate to the root directory of the project.
2. Install the Node.js dependencies:
   ```bash
   npm install
   ```

## Running the Application

You must start both the backend and frontend servers for the application to work.

### Start the Backend

```bash
cd backend
python main.py
```

_The backend will start on `http://localhost:8000`_

### Start the Frontend

```bash
# From the root directory of the project
npm run dev
```

_The frontend will start on `http://localhost:8080` (or `http://localhost:5173` depending on your Vite config). Open this URL in your browser._

## Features

- **Real-Time Scanning Engine**: Concurrent vulnerability scanning with live terminal feed.
- **AI Payload Analysis**: Intelligent vulnerability detection using LLMs.
- **Interactive Dashboard**: Real-time trend analytics, severity distribution, and risk scoring.
- **Reporting Hub**: Export high-fidelity, CSS-styled HTML and PDF executive reports.

## License

MIT License
