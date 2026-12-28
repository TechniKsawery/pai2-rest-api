# PAI2: REST API w TypeScript

🇬🇧 [English](README.md) · 🇵🇱 Polski · 🇩🇪 [Deutsch](README.de.md)

[![CI](https://github.com/TechniKsawery/pai2-rest-api/actions/workflows/ci.yml/badge.svg)](https://github.com/TechniKsawery/pai2-rest-api/actions/workflows/ci.yml)

> ▶️ **[Otwórz demo na żywo](https://techniksawery.github.io/pai2-rest-api/)**
>
> Wybierz adres, kliknij „Try it out”, a potem „Execute”. GitHub Pages nie uruchamia Node.js, dlatego odpowiada API działające w przeglądarce. Odtwarza statusy i odpowiedzi serwera, a dane zostają w `localStorage`.

![Dokumentacja Swagger](docs/demo.png)

Backend z rejestracją i logowaniem JWT, zarządzaniem przedmiotami oraz listą zadań. Każdy adres jest opisany w Swaggerze i można go wywołać z przeglądarki.

## Adresy API

| Metoda | Adres | Opis | Token |
|---|---|---|---|
| `GET` `POST` | `/api/items` | lista i dodawanie przedmiotów | |
| `GET` `PUT` `DELETE` | `/api/items/{id}` | jeden przedmiot | |
| `POST` | `/api/users/register` | rejestracja, zwraca token | |
| `POST` | `/api/users/login` | logowanie, zwraca token | |
| `GET` `PUT` `DELETE` | `/api/users/me` | konto zalogowanej osoby | ✔ |
| `GET` `POST` | `/api/todos` | lista zadań (w pamięci serwera) | |
| `PATCH` `DELETE` | `/api/todos/{id}` | jedno zadanie | |

## Bezpieczeństwo

- Hasła są zapisywane jako skrót bcrypt, a sesja to token JWT ważny 24 godziny.
- Serwer nie wystartuje bez własnego `JWT_SECRET`.
- Walidacja odrzuca m.in. operatory MongoDB podane zamiast tekstu.
- Limit 20 nieudanych prób logowania na 15 minut z jednego adresu IP.
- Szczegóły błędów serwera trafiają do logu, nie do odpowiedzi.

## Technologie

TypeScript, Node.js, Express, MongoDB (Mongoose), Swagger UI, Jest i Supertest.

## Uruchomienie

Utwórz plik `.env` na podstawie `.env.example` i nie dodawaj go do repozytorium:

```env
PORT=5001
MONGO_URI=<twój adres MongoDB>
JWT_SECRET=<wymagany; wygeneruj: openssl rand -hex 32>
```

```bash
npm install
npm run dev
```

API działa pod `http://localhost:5001`, a dokumentacja pod `http://localhost:5001/api-docs`. Wersja produkcyjna: `npm run build`, a potem `npm start`.

## Testy i demo

```bash
npm test              # testy Jest
npm run build:demo    # statyczne demo w katalogu site/
```

## Struktura

```text
src/
├── app.ts            start serwera
├── config/           baza danych, klucz JWT, Swagger
├── controllers/      przedmioty i użytkownicy
├── todo/             lista zadań
├── routes/           adresy przedmiotów
├── models/ person/   modele Mongoose
├── middleware/       autoryzacja, limit prób, log, obsługa błędów
├── validation/       reguły express-validator
└── __tests__/        testy
demo/                 dokumentacja na GitHub Pages (API w przeglądarce)
postman/              kolekcje Postman
```

## Autor

Ksawery Bloch, [@TechniKsawery](https://github.com/TechniKsawery)
