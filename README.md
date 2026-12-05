# TermoPlan — Backend API

REST API for **TermoPlan**, a smart seasonal microclimate design platform. It stores projects and rooms, runs heating / cooling / insolation calculations, builds cost estimates (smeta) and generates PDF reports.

## Features

- JWT authentication (register / login)
- Projects and rooms CRUD
- Calculation engines: **heating**, **cooling**, **insolation**, **route planner**
- Cost estimate (smeta) generation
- PDF report generation (PDFKit / Puppeteer)

## Tech Stack

Node.js · Express · TypeScript · MongoDB (Mongoose) · JWT · bcrypt · PDFKit · Puppeteer

## Getting Started

```bash
npm install
cp .env.example .env     # fill in your own values
npm run dev
```

| Variable | Description |
|----------|-------------|
| `PORT` | HTTP port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign tokens |
| `CLIENT_URL` | Allowed CORS origin |
| `NODE_ENV` | `development` or `production` |

Scripts: `npm run dev`, `npm run build`, `npm start`, `npm run test:calc`.

## Project Structure

```
src/
├── algorithms/   # heatingEngine, coolingEngine, insolationCalculator, routePlanner
├── controllers/  # request handlers
├── middleware/   # auth, error handling
├── models/       # User, Project, Room, Calculation, Smeta
├── routes/       # auth, projects, calculation, smeta, pdf
├── services/     # calculation, smeta, pdf
└── server.ts
```

Mobile client: [termoplanapp](https://github.com/maxmutov-nuriddin/termoplanapp).

## Author

**Nuriddin Maxmutov** — Lead Full-Stack Developer, Tashkent, Uzbekistan
[Portfolio](https://mvnuriddin.uz) · [LinkedIn](https://www.linkedin.com/in/nuriddin-maxmutov-757237379/) · [GitHub](https://github.com/maxmutov-nuriddin)
