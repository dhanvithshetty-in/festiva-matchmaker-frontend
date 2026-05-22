# Festiva Moments | Agentic AI Matchmaker (Frontend)

🚀 **Live Demo:** [https://vendor-matchmaker-frontend.vercel.app](https://vendor-matchmaker-frontend.vercel.app)

This is the user interface for the Festiva Moments Vendor Matchmaker. It is a modern, responsive frontend built to interact seamlessly with a decoupled Agentic AI backend. The application allows users to input their event constraints (city, budget, decor/photography allocation) and dynamically fetches curated luxury vendor bundles synthesized by AI.

## 🏗️ Architecture & Tech Stack
* **Framework:** Next.js (React)
* **Styling:** Tailwind CSS (Custom luxury branding and responsive design)
* **State Management:** React Hooks
* **Deployment:** Vercel (Edge Network)
* **Notifications:** `react-hot-toast` for graceful error handling and cold-start warnings.

## ⚙️ How It Works
The frontend is completely decoupled from the AI engine. When a user submits a curation request, the application securely communicates with the cloud-hosted FastAPI backend via REST. It handles asynchronous loading states, cold-start warnings for serverless environments, and renders the synthesized AI pitches and vendor data.

## 💻 Local Development

1. Clone the repository:
   ```bash
   git clone [https://github.com/dhanvithshetty-in/festiva-matchmaker-frontend.git](https://github.com/dhanvithshetty-in/festiva-matchmaker-frontend.git)
   cd festiva-matchmaker-frontend