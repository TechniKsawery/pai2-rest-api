# PAI2: REST API in TypeScript

🇬🇧 English · 🇵🇱 [Polski](README.pl.md) · 🇩🇪 [Deutsch](README.de.md)

[![CI](https://github.com/TechniKsawery/pai2-rest-api/actions/workflows/ci.yml/badge.svg)](https://github.com/TechniKsawery/pai2-rest-api/actions/workflows/ci.yml)

> ▶️ **[Open the live demo](https://techniksawery.github.io/pai2-rest-api/)**
>
> Pick an endpoint, click "Try it out" and then "Execute". GitHub Pages cannot run Node.js, so an API working in the browser responds instead. It reproduces the server's statuses and responses, and data stays in `localStorage`. The endpoint descriptions are in Polish.

![Swagger documentation](docs/demo.png)

A backend with JWT registration and login, item management and a task list. Every endpoint is described in Swagger and can be called from the browser.

## Endpoints

| Method | Path | Description | Token |
|---|---|---|---|
| `GET` `POST` | `/api/items` | list and add items | |
| `GET` `PUT` `DELETE` | `/api/items/{id}` | one item | |
| `POST` | `/api/users/register` | sign-up, returns a token | |
| `POST` | `/api/users/login` | login, returns a token | |
| `GET` `PUT` `DELETE` | `/api/users/me` | the signed-in user's account | ✔ |
| `GET` `POST` | `/api/todos` | task list (kept in server memory) | |
| `PATCH` `DELETE` | `/api/todos/{id}` | one task | |

## Security

- Passwords are stored as bcrypt hashes; the session is a JWT valid for 24 hours.
- The server does not start without your own `JWT_SECRET`.
- Input validation rejects, among others, MongoDB operators sent instead of text.
- At most 20 failed logins per 15 minutes from one IP address.
- Server error details go to the log, not to the response.

## Stack

TypeScript, Node.js, Express, MongoDB (Mongoose), Swagger UI, Jest and Supertest.

## Running

Create `.env` from `.env.example` and do not commit it:

```env
PORT=5001
MONGO_URI=<your MongoDB address>
JWT_SECRET=<required; generate with: openssl rand -hex 32>
```

```bash
npm install
npm run dev
```

The API runs at `http://localhost:5001` and its documentation at `http://localhost:5001/api-docs`. Production version: `npm run build`, then `npm start`.

## Tests and demo

```bash
npm test              # Jest tests
npm run build:demo    # static demo in site/
```

## Structure

```text
src/
├── app.ts            server start
├── config/           database, JWT key, Swagger
├── controllers/      items and users
├── todo/             task list
├── routes/           item routes
├── models/ person/   Mongoose models
├── middleware/       authorisation, login limit, logging, errors
├── validation/       express-validator rules
└── __tests__/        tests
demo/                 GitHub Pages documentation (API in the browser)
postman/              Postman collections
```

## Author

Ksawery Bloch, [@TechniKsawery](https://github.com/TechniKsawery)
