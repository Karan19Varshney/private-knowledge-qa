# How to Host for Free

Since this application uses **local file storage** for its database (`SQLite`) and vector store (`ChromaDB`), standard free cloud hosting (like Vercel or Render) will **reset your data** every time the server restarts or sleeps.

To solve this, you have two main options:

## Option 1: The "Zero-Config" Method (Recommended)
**Keep the app running on your computer but access it from anywhere.**
This is the best option because your data stays safe on your machine and you don't need to configure complex cloud databases.

### Steps:
1.  **Start your app locally**:
    -   Backend: `python main.py` (Port 8000)
    -   Frontend: `npm run dev` (Port 5173/5174)
2.  **Install Ngrok** (Free tunneling tool):
    -   Go to [ngrok.com](https://ngrok.com) and sign up.
    -   Download and install.
3.  **Expose your Frontend**:
    ```bash
    ngrok http 5173
    ```
    *(Replace 5173 with your actual frontend port)*.
4.  **Share the Link**:
    -   Ngrok will give you a public URL (e.g., `https://random-name.ngrok-free.app`).
    -   You can open this link on your phone or laptop anywhere in the world.

> **Note**: For the frontend to talk to the backend via Ngrok, you might need to update the `API_BASE` in your frontend code to point to a second ngrok tunnel for port 8000, or just run the backend publicly.

---

## Option 2: The "Cloud Split" Method (Render + Vercel)
**Deploy to free cloud services.**
*Warning: Data uploaded here will disappear after ~15 minutes of inactivity on the free tier.*

### 1. Backend (Render.com)
1.  Create a GitHub repository and push your code.
2.  Sign up for **Render**.
3.  Create a **New Web Service**.
4.  Connect your GitHub repo.
5.  **Settings**:
    -   **Root Directory**: `backend`
    -   **Build Command**: `pip install -r requirements.txt`
    -   **Start Command**: `python main.py`
    -   **Environment Variables**: Add `GROQ_API_KEY` and `GEMINI_API_KEY`.
6.  Deploy. You'll get a URL like `https://my-backend.onrender.com`.

### 2. Frontend (Vercel)
1.  In your code, update `frontend/vite.config.js` (or your API constant) to point to your new Render backend URL.
2.  Sign up for **Vercel**.
3.  Import your GitHub repo.
4.  **Settings**:
    -   **Root Directory**: `frontend`
    -   **Build Command**: `npm run build`
    -   **Output Directory**: `dist`
5.  Deploy. You'll get a URL like `https://my-app.vercel.app`.

---

## Option 3: The "Persistent Cloud" Method (Advanced)
To host properly on the cloud for free with persistent data, you would need to change the code to use external databases:
1.  **Switch SQLite → PostgreSQL** (e.g., Supabase Free Tier).
2.  **Switch ChromaDB → Pinecone** (Free Tier) or **Supabase Vector**.
3.  **Switch Local Files → AWS S3** (or generic cloud storage).

*This requires code refactoring.*
