# FlavorCraft — Multi-Device Recipe & Smart Grocery Planner

A responsive Single Page Application (SPA) built with **React (Vite)** and **Express.js**, created for the **Web Dev II (CCO5104-20P) Multi-Device Application** assessment.

---

## Core Features

### Multi-Device Master-Detail Front-End (React)
- **Phone (`< 900px`):** Single-pane flow that cleanly transitions between the filterable Recipe Catalog and the full-screen Recipe Cooking Workspace, with a slide-over Smart Grocery List drawer.
- **Desktop & Wide Tablet (`>= 900px`):** Side-by-side **Master-Detail Split Layout** — sticky scrollable recipe catalog on the left and live interactive cooking workspace on the right.
- **Dynamic Serving Scaler:** Increment or decrement servings (`1–12`) to recalculate every ingredient quantity in real time.
- **Interactive Cooking Checklist:** Tap any cooking step to mark it complete while cooking.
- **Automatic OS Theme:** Detects `prefers-color-scheme` (Light/Dark) on startup with a manual toggle saved in `localStorage`.

### Dynamic Back-End (Express.js)
- **Recipe CRUD & Filtering (`GET/POST/DELETE /api/recipes`):** Filter by cuisine, diet, maximum prep time, or ingredient search.
- **Community Ratings & Tasting Notes (`POST /api/recipes/:id/reviews`):** Server validates 1–5 star ratings and dynamically computes average scores.
- **Persistent Smart Grocery List (`/api/grocery`):** Clicking **"Add Scaled Ingredients to Grocery List"** sends scaled quantities to the Express server, automatically merging duplicate items/units and persisting state across reloads.

---

## Project Structure

```text
flavorcraft-recipe-app/
├── .gitignore
├── package.json
├── README.md
├── backend/                        # Express.js REST API (port 4000)
│   ├── package.json
│   ├── app.js
│   ├── controllers/
│   │   ├── recipeController.js
│   │   └── groceryController.js
│   └── store/
│       ├── fileRepo.js
│       └── initialRecipes.json
└── frontend/                       # React + Vite SPA (port 5175)
    ├── package.json
    ├── vite.config.js              # Proxies /api -> http://localhost:4000
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── hooks/useTheme.js
        ├── lib/api.js
        ├── views/
        │   ├── CatalogRail.jsx
        │   ├── RecipeWorkspace.jsx
        │   ├── GroceryDrawer.jsx
        │   └── SubmitRecipeModal.jsx
        └── styles/app.css
```

---

## How to Install and Run

### Prerequisites
- **Node.js** v18+ (`node -v`)
- **npm** (`npm -v`)

### Step 1: Navigate into the Project Folder
```bash
cd flavorcraft-recipe-app
```

### Step 2: Install Dependencies
```bash
npm run init-project
```

### Step 3: Start in Development Mode
Runs Express (`http://localhost:4000`) and React Vite (`http://localhost:5175`) concurrently:

```bash
npm run start-dev
```

Open **`http://localhost:5175`** in your browser.

### Step 4: Production Build (Optional)
```bash
npm run build
npm start
```
Then open **`http://localhost:4000`**.

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server health check |
| `GET` | `/api/recipes` | List recipes (`?cuisine=`, `?diet=`, `?maxTime=`, `?search=`) |
| `POST` | `/api/recipes` | Publish a new recipe |
| `POST` | `/api/recipes/:id/reviews` | Add a star rating and tasting note |
| `DELETE` | `/api/recipes/:id` | Delete a recipe |
| `GET` | `/api/grocery` | Fetch persistent grocery list |
| `POST` | `/api/grocery/sync` | Add & merge scaled recipe ingredients into grocery list |
| `PATCH` | `/api/grocery/:id` | Toggle checked state of a grocery item |
| `DELETE` | `/api/grocery/checked` | Clear all checked grocery items |
| `DELETE` | `/api/grocery/:id` | Delete a single grocery item |

---

## Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial commit: FlavorCraft multi-device React and Express app"
git branch -M main
git remote add origin <YOUR-GITHUB-REPO-URL>
git push -u origin main
```
