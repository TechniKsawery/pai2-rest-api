# PAI2: REST-API in TypeScript

🇬🇧 [English](README.md) · 🇵🇱 [Polski](README.pl.md) · 🇩🇪 Deutsch

[![CI](https://github.com/TechniKsawery/pai2-rest-api/actions/workflows/ci.yml/badge.svg)](https://github.com/TechniKsawery/pai2-rest-api/actions/workflows/ci.yml)

> ▶️ **[Live-Demo öffnen](https://techniksawery.github.io/pai2-rest-api/)**
>
> Einen Endpunkt wählen, auf „Try it out“ und dann auf „Execute“ klicken. GitHub Pages führt kein Node.js aus, deshalb antwortet eine API im Browser. Sie bildet Statuscodes und Antworten des Servers nach, die Daten bleiben im `localStorage`. Die Beschreibungen der Endpunkte sind auf Polnisch.

![Swagger-Dokumentation](docs/demo.png)

Ein Backend mit Registrierung und Anmeldung über JWT, Artikelverwaltung und Aufgabenliste. Jeder Endpunkt ist in Swagger beschrieben und lässt sich im Browser aufrufen.

## Endpunkte

| Methode | Pfad | Beschreibung | Token |
|---|---|---|---|
| `GET` `POST` | `/api/items` | Artikel auflisten und anlegen | |
| `GET` `PUT` `DELETE` | `/api/items/{id}` | einzelner Artikel | |
| `POST` | `/api/users/register` | Registrierung, liefert ein Token | |
| `POST` | `/api/users/login` | Anmeldung, liefert ein Token | |
| `GET` `PUT` `DELETE` | `/api/users/me` | Konto der angemeldeten Person | ✔ |
| `GET` `POST` | `/api/todos` | Aufgabenliste (im Arbeitsspeicher des Servers) | |
| `PATCH` `DELETE` | `/api/todos/{id}` | einzelne Aufgabe | |

## Sicherheit

- Passwörter werden als bcrypt-Hash gespeichert, die Sitzung ist ein 24 Stunden gültiges JWT.
- Ohne eigenes `JWT_SECRET` startet der Server nicht.
- Die Validierung weist unter anderem MongoDB-Operatoren anstelle von Text ab.
- Höchstens 20 fehlgeschlagene Anmeldungen in 15 Minuten pro IP-Adresse.
- Details zu Serverfehlern landen im Log, nicht in der Antwort.

## Technologien

TypeScript, Node.js, Express, MongoDB (Mongoose), Swagger UI, Jest und Supertest.

## Starten

`.env` nach dem Muster von `.env.example` anlegen und nicht committen:

```env
PORT=5001
MONGO_URI=<deine MongoDB-Adresse>
JWT_SECRET=<erforderlich; erzeugen mit: openssl rand -hex 32>
```

```bash
npm install
npm run dev
```

Die API läuft unter `http://localhost:5001`, die Dokumentation unter `http://localhost:5001/api-docs`. Produktionsversion: `npm run build`, danach `npm start`.

## Tests und Demo

```bash
npm test              # Jest-Tests
npm run build:demo    # statische Demo in site/
```

## Struktur

```text
src/
├── app.ts            Serverstart
├── config/           Datenbank, JWT-Schlüssel, Swagger
├── controllers/      Artikel und Benutzer
├── todo/             Aufgabenliste
├── routes/           Artikel-Routen
├── models/ person/   Mongoose-Modelle
├── middleware/       Autorisierung, Anmeldelimit, Log, Fehlerbehandlung
├── validation/       express-validator-Regeln
└── __tests__/        Tests
demo/                 Dokumentation auf GitHub Pages (API im Browser)
postman/              Postman-Sammlungen
```

## Autor

Ksawery Bloch, [@TechniKsawery](https://github.com/TechniKsawery)
