# DocSearch AI — Frontend Setup

## Prerequisites

**Node.js is not installed on this machine.** Install it first:

1. Go to **https://nodejs.org/** and download the **LTS** installer (`.msi`)
2. Run the installer — it installs both `node` and `npm`
3. Open a **new** PowerShell / Command Prompt window and verify:
   ```bash
   node -v   # should print v20.x.x or similar
   npm -v    # should print 10.x.x or similar
   ```

---

## Installation & Running

```bash
# 1. Navigate into the frontend folder
cd "c:\Users\mamid\OneDrive\Desktop\NLP PROJECT\frontend"

# 2. Install all dependencies
npm install

# 3. Start the development server (opens http://localhost:3000 automatically)
npm run dev
```

> 🔥 Make sure your FastAPI backend is running at http://127.0.0.1:8000 first!

---

## Project Structure

```
frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Navbar.jsx         # Sticky glassmorphism nav
│   │   ├── UploadSection.jsx  # Drag & drop file uploader
│   │   ├── SearchSection.jsx  # Semantic search bar
│   │   ├── ResultsSection.jsx # Ranked result cards
│   │   └── StatusBar.jsx      # Index stats sidebar widget
│   ├── hooks/
│   │   └── useAuth.js         # Auth state via localStorage
│   ├── pages/
│   │   ├── LandingPage.jsx    # Hero + features + CTA
│   │   ├── LoginPage.jsx      # Glass card login form
│   │   ├── SignupPage.jsx     # Signup with password strength
│   │   └── DashboardPage.jsx  # Main app (search + upload tabs)
│   ├── services/
│   │   └── api.js             # Axios API client
│   ├── App.jsx                # Router + protected routes
│   ├── main.jsx               # React entry point
│   └── index.css              # Tailwind + global styles
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

---

## Pages & Routes

| Route        | Page         | Access    |
|--------------|--------------|-----------|
| `/`          | Landing Page | Public    |
| `/login`     | Login        | Public    |
| `/signup`    | Signup       | Public    |
| `/dashboard` | Dashboard    | Protected |

---

## Backend API Integration

| Frontend Action | API Call                                  |
|-----------------|-------------------------------------------|
| Upload files    | `POST /upload` (multipart/form-data)      |
| Search docs     | `POST /search` `{ query, top_k }`         |
| Sidebar stats   | `GET /status`                             |
| Clear index     | `DELETE /index`                           |

---

## Design Highlights

- 🌑 Deep dark background (`#05051a`)
- 🎨 Purple-to-blue gradient brand system
- ✨ Glassmorphism cards with `backdrop-filter: blur`
- 🌊 Floating orb animations
- 📱 Fully responsive (mobile + desktop)
- ⌨️  Keyboard shortcuts (Enter to search, Escape to clear)
- 💪 Password strength meter on signup
- 🔍 Query term highlighting in results
- 📊 Animated similarity score bars
