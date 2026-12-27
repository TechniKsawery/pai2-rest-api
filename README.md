# PAI2 — REST API w TypeScript (Express + MongoDB)

Backend API napisane w **TypeScript** z użyciem **Express** i **MongoDB (Mongoose)**.  
Projekt zawiera dokumentację **Swagger**, middleware do logowania i obsługi błędów oraz przykładową kolekcję Postman.

## Funkcje
- REST API dla zasobów (np. items, users/persons, todos)
- Integracja z MongoDB przez Mongoose
- Middleware:
  - logger requestów
  - centralny error handler
- Dokumentacja API przez Swagger UI
- Testy (Jest) w `src/__tests__`

## Stack
- TypeScript
- Node.js + Express
- MongoDB + Mongoose
- Swagger UI
- Jest (testy)

## Struktura projektu
```text
PAI2/
├── src/
│   ├── app.ts
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── config/
│   ├── auth/
│   ├── validation/
│   ├── todo/
│   └── __tests__/
├── postman/
├── package.json
├── tsconfig.json
└── jest.config.js
```

## Uruchomienie lokalne

### 1) Instalacja
```bash
npm install
```

### 2) Konfiguracja środowiska
Utwórz plik `.env` na podstawie `.env.example`:

```env
PORT=5001
MONGO_URI=<twoj_uri_mongodb>
JWT_SECRET=<wymagany; wygeneruj: openssl rand -hex 32>
```

> **Ważne:** nie commituj prawdziwych haseł/URI do repozytorium.

### 3) Start aplikacji
```bash
npm run dev
```
Wersja produkcyjna: `npm run build`, a potem `npm start`.

Aplikacja domyślnie działa pod:
`http://localhost:5001`

## Dokumentacja API
Swagger UI:
`http://localhost:5001/api-docs`

## Testy
```bash
npm test
```

## Bezpieczeństwo
- Sekrety trzymaj wyłącznie w `.env` (lokalnie) i Secretach CI/CD.
- Dodaj `.env` do `.gitignore`.
- Jeśli sekret został przypadkowo upubliczniony — natychmiast go zrotuj.

## Autor
Ksawery Bloch
