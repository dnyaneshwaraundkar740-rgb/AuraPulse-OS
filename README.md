# AuraPulse OS (MERN)

The original single-file HTML app rebuilt on MongoDB, Express, React and Node. Markup, Tailwind classes, CSS and behavior are carried over unchanged. Only where data lives changed: browser localStorage became MongoDB behind a REST API.

## Structure

```
aurapulse-mern/
├── server/                     Express + Mongoose API
│   ├── server.js               app entry, routes, error handling
│   ├── config/db.js            MongoDB connection
│   ├── models/                 User, Profile, EventLog, Medicine, Interaction, Symptom
│   ├── routes/                 auth, profile, logs, reference
│   ├── middleware/             JWT auth, error handler
│   ├── seed/                   data.js (verbatim from the HTML) + seed.js
│   └── .env.example
└── client/                     React (Vite)
    ├── index.html              same CDN scripts (Tailwind, jsPDF, TF.js, MobileNet)
    └── src/
        ├── index.css           the original <style> block, verbatim
        ├── App.jsx, main.jsx
        ├── views/              Auth, Hub, Triage, Nutri, Calm, Export
        ├── components/ui.jsx   icons, buttons, gauge, liquid, donut
        └── utils/              api.js, constants.js, helpers.js
```

## Run it

Requires Node 18+ and a MongoDB instance (local, or an Atlas URI).

```bash
# 1. API
cd server
cp .env.example .env        # set MONGO_URI and a long random JWT_SECRET
npm install
npm run seed                # loads 17 symptoms, 20 medicines, 26 interactions
npm run dev                 # http://localhost:5000

# 2. Client (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173  (proxies /api to :5000)
```

For production, run `npm run build` in `client/`, serve `dist/`, and set `VITE_API_URL` to the API origin and `CLIENT_ORIGIN` on the server.

## Where each piece of original data now lives

| Original (localStorage / constants) | MongoDB |
|---|---|
| `ap_users` (accounts) | `users` (bcrypt-hashed password) |
| `ap_w`, `ap_tel`, `ap_id`, `ap_goal`, `ap_diet`, `ap_th` | `profiles` (one document per user) |
| `ap_logs` (latest 150) | `eventlogs` |
| `SYM`, `MEDS`, `IX` | `symptoms`, `medicines`, `interactions` |
| `ap_session` | JWT in localStorage (`ap_token`) |

Meal plans, nutrition goals and the food-recognition table stay in the client, as they are fixed content in the original.

## REST API

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account (also creates profile + 5 starter log events) |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/auth/me` | Restore session |
| DELETE | `/api/auth/me` | Delete account and all its data |
| GET / PUT / DELETE | `/api/profile` | Read, partially update, reset profile |
| GET / POST / DELETE | `/api/logs` | List, create, clear event log |
| PUT / DELETE | `/api/logs/:id` | Edit or delete one entry |
| GET | `/api/reference/symptoms` `medicines` `interactions` | Reference data for Triage & Pharmacy |

All routes except `/auth/register`, `/auth/login` and `/reference/*` need `Authorization: Bearer <token>`.

## CRUD examples (curl)

```bash
# Create (register)
curl -X POST localhost:5000/api/auth/register -H 'Content-Type: application/json' \
  -d '{"name":"Aria Mehta","email":"aria@example.com","password":"secret1","password2":"secret1"}'
# -> { "token": "...", "user": { "id": "...", "name": "Aria Mehta", "email": "aria@example.com" } }

TOKEN=...   # paste the token

# Read
curl localhost:5000/api/profile -H "Authorization: Bearer $TOKEN"

# Update (partial)
curl -X PUT localhost:5000/api/profile -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"goal":"Fat Loss / Cutting","water":{"d":"Sat Dec 19 2026","ml":1500}}'

# Create a log entry, then delete it
curl -X POST localhost:5000/api/logs -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"type":"water","x":"Logged 250 ml water"}'
curl -X DELETE localhost:5000/api/logs/<id> -H "Authorization: Bearer $TOKEN"
```

Stored profile document:

```json
{
  "user": "ObjectId",
  "water": { "d": "Sat Dec 19 2026", "ml": 1500 },
  "tel": { "steps": 7842, "kcal": 412, "hr": 62 },
  "medicalId": { "name": "Aria Mehta", "dob": "1992-04-18", "blood": "B+", "allergies": "Penicillin", "cond": "Seasonal allergic rhinitis", "c1": "...", "c2": "..." },
  "goal": "Clean Vitality", "diet": "Veg", "hrThreshold": 120
}
```

## Notes

- The sign-in screen's footer still says accounts are stored "in this browser only", because content was to stay identical. That sentence is no longer true; edit it in `client/src/views/Auth.jsx` if you want.
- Profile edits are saved to the API 400 ms after the last change; log entries are posted as they happen.
- Heart-rate alerts, Web Bluetooth, the breathing timer, hydration reminders, the Food Lens model and PDF export all run in the browser exactly as before.
