# PAI2: REST API w TypeScript (Express + MongoDB)

[![CI](https://github.com/TechniKsawery/pai2-rest-api/actions/workflows/ci.yml/badge.svg)](https://github.com/TechniKsawery/pai2-rest-api/actions/workflows/ci.yml)

Backend z rejestracją i logowaniem JWT, zarządzaniem przedmiotami oraz listą zadań. Każdy adres jest opisany w Swaggerze i można go wywołać prosto z przeglądarki.

> 🔗 **Demo na żywo:** https://techniksawery.github.io/pai2-rest-api/
>
> GitHub Pages nie uruchamia Node.js, dlatego w demo odpowiada API działające w przeglądarce. Odtwarza statusy i treść odpowiedzi serwera, a dane zostają w `localStorage`.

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

- Hasła zapisywane jako skrót bcrypt, sesja w tokenie JWT ważnym 24 godziny.
- Serwer nie wystartuje bez własnego `JWT_SECRET`.
- Walidacja danych wejściowych odrzuca m.in. operatory MongoDB podane zamiast tekstu.
- Limit 20 nieudanych prób logowania na 15 minut z jednego adresu IP.
- Szczegóły błędów serwera trafiają do logu, nie do odpowiedzi.

## Technologie

TypeScript, Node.js, Express, MongoDB (Mongoose), Swagger UI, Jest i Supertest.

## Struktura projektu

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

## Testy i demo
```bash
npm test              # testy Jest
npm run build:demo    # statyczne demo w katalogu site/
```

## Autor
Ksawery Bloch
