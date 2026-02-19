# ARCHITECT // 5

**A discovery-based cognitive architecture engine.** Different **pages** for user input vs live dashboard. **Tags** organise missions by level; each tag opens a separate mission **page**. Missions unlock **one after one** like a real game. **Scoring finishes once per mission** — each **Deploy** sends that mission’s score once (e.g. to Google Forms). Built as a **multi-file, enterprise-style** project.

---

## Project structure (multi-file, industry standard)

```
├── index.html          # Redirect: no profile → entry.html, else → dashboard.html
├── entry.html          # User input only (registration form)
├── dashboard.html      # Live game-like dashboard (score, rank, progress, tags, deploys)
├── mission-1.html      # Lists (playable)
├── mission-2.html … mission-5.html   # Links, Images, Tables, Forms (placeholders)
├── export.html         # Download portfolio.html
├── css/
│   └── main.css        # Shared styles, game feel, progress bar, animations
├── js/
│   ├── config.js       # CONFIG, levels, tags, rank thresholds, form entries
│   ├── storage.js      # localStorage profile (get, set, clear, generateId)
│   ├── form.js         # Google Form submit (registration + each deploy)
│   ├── app.js          # Bootstrap for index redirect
│   ├── entry.js        # Entry form submit → save profile → redirect dashboard
│   ├── dashboard.js    # Render dashboard: identity, progress bar, tags, deploys, export
│   ├── mission-1.js    # Mission 1 drag-drop + Deploy (send once, redirect dashboard)
│   └── export.js       # Generate and download portfolio.html from deploys
└── README.md
```

---

## Features

- **Different pages:** **Entry** = user input only. **Dashboard** = live stats, progress bar, rank, mission tags, deploys sent. Feels like a real project / game.
- **Tags by level:** Dashboard shows only the **tags** for your level. Each tag links to its **mission page** (mission-1.html … mission-5.html).
- **One after one:** Complete a mission and click **Deploy** → score is finalised and **sent once**; next mission unlocks.
- **Send per deploy:** Registration submits once. Each **Deploy** submits once (mission + score) to your Google Form.
- **Live dashboard:** Total score, rank (Builder → Engineer → System Designer → Architect → Master Architect), progress bar, “Deploys sent” list.
- **Export:** When all missions for your level are done, export portfolio HTML from the Export page.

---

## Quick start (local)

1. Clone or download this repo.
2. Serve the folder (required for JS modules / multiple pages): `npx serve .` or `python -m http.server 8000`.
3. Open `http://localhost:3000` (or 8000). You’ll be redirected to **entry** or **dashboard**.
4. Register on **entry.html**, then use the **dashboard** and mission pages.

---

## Receive each submission and level (Google Form)

To **receive every registration** (and optionally track levels/completion later), use a Google Form as the backend.

### 1. Create the form

1. Go to [Google Forms](https://forms.google.com) and create a new form.
2. Add four **short-answer** questions in this order:
   - **Full Name**
   - **Registration Number**
   - **Department**
   - **Level**
3. Click **Send** → link icon → check **Shorten URL** if you like. Keep the form **open for responses**.

### 2. Get the form action and entry IDs

1. Open the **live** form (the link you’d share with respondents).
2. Right‑click the page → **Inspect** (or F12).
3. In the Elements tab, find the `<form>` tag. It looks like:
   ```html
   <form action="https://docs.google.com/forms/d/e/1FAIpQLSe.../formResponse" ...>
   ```
4. Copy the full `action` URL (everything inside the quotes).
5. In the same form, find the `<input>` elements. Each has a `name` like `entry.123456789`. Note the `name` values for:
   - Full Name  
   - Registration Number  
   - Department  
   - Level  
   - **Mission** (add a short-answer or dropdown: Registration, 1, 2, 3, 4, 5 — so each deploy sends one row)  
   - **Score** (number; leave blank for registration, numeric for each deploy)

(Order in the form usually matches order of `entry.XXXXX` in the HTML.)

### 3. Wire it into the app

1. Open **`js/config.js`** in an editor.
2. In `ARCHITECT_CONFIG.googleForm` set:
   - `action`: your form’s **action** URL.
   - `entries.fullName`, `regNumber`, `department`, `level`: your four registration fields.
   - `entries.mission` and `entries.score`: the extra fields for **each deploy**.
3. Replace every `entry.XXXXXX` with the correct **name** for that field in your form.

Save. Registration sends once with `mission: "Registration"`, `score: ""`. Each **Deploy** sends one row with that mission (e.g. `"1"`) and score (e.g. `"50"`).

---

## Deploy to GitHub Pages

1. Create a new GitHub repository (e.g. `architect5`).
2. Push this project (all HTML, css/, js/, README):
   ```bash
   git init
   git add index.html entry.html dashboard.html mission-1.html mission-2.html mission-3.html mission-4.html mission-5.html export.html css/ js/ README.md
   git commit -m "ARCHITECT // 5 — multi-page cognitive construction engine"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**.
5. Branch: **main**, folder: **/ (root)**. Save.
6. Your site will be live at:  
   `https://YOUR_USERNAME.github.io/YOUR_REPO/`

Share that link; anyone can register and start missions. You receive submissions in your Google Sheet when the form is configured.

---

## Tech stack

- **HTML / CSS / JavaScript** (vanilla)
- **Tailwind CSS** (CDN)
- **Google Fonts:** Syne (display), DM Sans (body)
- **Font Awesome** (icons)
- **localStorage** for profile and progress (no backend required for the app itself)
- **Google Forms** (optional) for collecting registrations and levels

---

## Positioning (for demos / Y Combinator / Silicon Valley)

> “ARCHITECT // 5 is a discovery-based cognitive architecture engine that transforms web education into structural problem-solving experiences. Students don’t open a lesson — they restore system integrity. They leave with a real portfolio artifact.”

---

## Roadmap

- **Missions 2–5:** Reconnect Portals (links), Restore Memories (images/alt), Data City (tables), Communication (forms).
- **Leaderboard** per department (e.g. via Google Sheet or future backend).
- **Teacher presets:** CSV import of skills/challenge packs.
- **Multiplayer / co-op** and **badge export** as future upgrades.

---

## License

Use and adapt for education and portfolio. No warranty.
