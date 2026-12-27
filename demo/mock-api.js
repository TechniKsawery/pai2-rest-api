// API działające w przeglądarce, na potrzeby demo na GitHub Pages (bez Node.js i MongoDB).
// Odtwarza odpowiedzi serwera z src/, a dane trzyma w localStorage.
(() => {
  const STORAGE_KEY = 'pai2-demo-db';
  const TOKEN_PREFIX = 'demo.';

  const seed = () => {
    const now = new Date().toISOString();
    return {
      items: [
        { id: 1, name: 'Klawiatura', description: 'Mechaniczna, układ polski', price: 299.99, createdAt: now, updatedAt: now },
        { id: 2, name: 'Monitor', description: '27 cali, 1440p', price: 1199, createdAt: now, updatedAt: now },
      ],
      users: [],
      todos: [{ id: 1, todo: 'Do Homework' }, { id: 2, todo: 'Clean Room' }],
    };
  };

  let db;
  try {
    db = JSON.parse(localStorage.getItem(STORAGE_KEY)) || seed();
  } catch {
    db = seed();
  }

  const nextId = (rows) => Math.max(0, ...rows.map((row) => row.id)) + 1;
  const objectId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) => byte.toString(16).padStart(2, '0')).join('');

  // Hasła zapisujemy wyłącznie jako skrót z solą, podobnie jak bcrypt na serwerze
  const hash = async (password, salt) => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + password));
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  };

  // --- Walidacja: te same reguły i kształt błędów co express-validator w src/validation ---
  const isString = (value) => typeof value === 'string';
  const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value);
  const between = (min, max) => (value) => value.length >= min && value.length <= max;

  const validate = (body, rules) =>
    Object.entries(rules).flatMap(([path, checks]) => {
      const value = body[path];
      const failed = checks.find(([check]) => !check(value));
      return failed ? [{ type: 'field', ...(value === undefined ? {} : { value }), msg: failed[1], path, location: 'body' }] : [];
    });

  const textRule = (field, ...checks) => [[isString, `Pole ${field} musi być tekstem`], ...checks];
  const names = {
    firstName: textRule('firstName', [between(2, 50), 'Imię musi mieć od 2 do 50 znaków']),
    lastName: textRule('lastName', [between(2, 50), 'Nazwisko musi mieć od 2 do 50 znaków']),
  };
  const email = textRule('email', [isEmail, 'Nieprawidłowy format email']);

  const RULES = {
    item: {
      name: [[(v) => isString(v) && v !== '', 'Nazwa jest wymagana']],
      description: [[(v) => isString(v) && v !== '', 'Opis jest wymagany']],
      price: [[(v) => ['string', 'number'].includes(typeof v) && v !== '' && Number(v) >= 0, 'Cena musi być liczbą nieujemną']],
    },
    register: { email, password: textRule('password', [between(6, 72), 'Hasło musi mieć od 6 do 72 znaków']), ...names },
    login: {
      email: textRule('email', [(v) => v !== '', 'Email jest wymagany']),
      password: textRule('password', [(v) => v !== '', 'Hasło jest wymagane']),
    },
  };

  const itemErrors = (body) => {
    const errors = validate(body, RULES.item);
    return errors.length ? [400, { errors }] : null;
  };
  const userErrors = (body, rules) => {
    const errors = validate(body, rules);
    return errors.length ? [400, { status: 'error', message: 'Błąd walidacji', errors }] : null;
  };

  // --- Trasy ---
  const itemData = ({ name, description, price }) => ({ name, description, price: Number(price) });
  const ITEM_NOT_FOUND = [404, { error: 'Przedmiot nie znaleziony' }];
  const TODO_NOT_FOUND = [404, { message: 'to do not found' }];
  const TODO_REQUIRED = [400, { message: "field 'todo' is required" }];
  const EMAIL_TAKEN = [400, { message: 'Użytkownik z tym emailem już istnieje' }];

  const publicUser = ({ id, email, firstName, lastName }) => ({ id, email, firstName, lastName });
  const withToken = (status, message, user) => [status, { message, token: TOKEN_PREFIX + user.id, user: publicUser(user) }];

  const routes = {
    'GET /api/items': () => [200, db.items],
    'POST /api/items': ({ body }) => {
      const invalid = itemErrors(body);
      if (invalid) return invalid;
      const now = new Date().toISOString();
      const item = { id: nextId(db.items), ...itemData(body), createdAt: now, updatedAt: now };
      db.items.push(item);
      return [201, item];
    },
    'GET /api/items/:id': ({ id }) => {
      const item = db.items.find((row) => row.id === Number(id));
      return item ? [200, item] : ITEM_NOT_FOUND;
    },
    'PUT /api/items/:id': ({ id, body }) => {
      const invalid = itemErrors(body);
      if (invalid) return invalid;
      const item = db.items.find((row) => row.id === Number(id));
      return item ? [200, Object.assign(item, itemData(body), { updatedAt: new Date().toISOString() })] : ITEM_NOT_FOUND;
    },
    'DELETE /api/items/:id': ({ id }) => {
      const index = db.items.findIndex((row) => row.id === Number(id));
      if (index < 0) return ITEM_NOT_FOUND;
      db.items.splice(index, 1);
      return [200, { message: 'Przedmiot usunięty' }];
    },

    'POST /api/users/register': async ({ body }) => {
      const invalid = userErrors(body, RULES.register);
      if (invalid) return invalid;
      if (db.users.some((row) => row.email === body.email)) return EMAIL_TAKEN;
      const now = new Date().toISOString();
      const salt = objectId();
      const user = {
        id: objectId(), email: body.email, firstName: body.firstName, lastName: body.lastName,
        salt, passwordHash: await hash(body.password, salt), createdAt: now, updatedAt: now,
      };
      db.users.push(user);
      return withToken(201, 'Użytkownik został zarejestrowany', user);
    },
    'POST /api/users/login': async ({ body }) => {
      const invalid = userErrors(body, RULES.login);
      if (invalid) return invalid;
      const user = db.users.find((row) => row.email === body.email);
      if (!user || user.passwordHash !== (await hash(body.password, user.salt))) return [401, { message: 'Nieprawidłowy email lub hasło' }];
      return withToken(200, 'Zalogowano pomyślnie', user);
    },
    'GET /api/users/me': ({ user }) => {
      const { id, email, firstName, lastName, createdAt, updatedAt } = user;
      return [200, { _id: id, email, firstName, lastName, createdAt, updatedAt, __v: 0 }];
    },
    'PUT /api/users/me': ({ user, body }) => {
      const sent = Object.entries({ email, ...names }).filter(([field]) => body[field] !== undefined);
      const invalid = userErrors(body, Object.fromEntries(sent));
      if (invalid) return invalid;
      if (db.users.some((row) => row !== user && row.email === body.email)) return EMAIL_TAKEN;
      sent.forEach(([field]) => { user[field] = body[field]; });
      return [200, { message: 'Dane użytkownika zaktualizowane', user: publicUser(user) }];
    },
    'DELETE /api/users/me': ({ user }) => {
      db.users.splice(db.users.indexOf(user), 1);
      return [200, { message: 'Użytkownik został usunięty' }];
    },

    'GET /api/todos': () => [200, db.todos],
    'POST /api/todos': ({ body }) => {
      if (!isString(body.todo) || !body.todo.trim()) return TODO_REQUIRED;
      db.todos.push({ id: nextId(db.todos), todo: body.todo.trim() });
      return [201, db.todos];
    },
    'PATCH /api/todos/:id': ({ id, body }) => {
      if (!isString(body.todo) || !body.todo.trim()) return TODO_REQUIRED;
      const todo = db.todos.find((row) => row.id === Number(id));
      return todo ? [200, Object.assign(todo, { todo: body.todo.trim() })] : TODO_NOT_FOUND;
    },
    'DELETE /api/todos/:id': ({ id }) => {
      const index = db.todos.findIndex((row) => row.id === Number(id));
      if (index < 0) return TODO_NOT_FOUND;
      db.todos.splice(index, 1);
      return [200, { message: 'to do deleted' }];
    },
  };

  async function handle(method, path, headers, rawBody) {
    const [, resource, id] = path.match(/^(\/api\/(?:items|todos))\/([^/]+)$/) || [];
    const route = routes[`${method} ${resource ? `${resource}/:id` : path}`];
    if (!route) return [404, { message: 'Nie znaleziono adresu' }];

    let body = {};
    if (rawBody) {
      try {
        body = JSON.parse(rawBody);
      } catch {
        return [400, { status: 'error', message: 'Nieprawidłowy format JSON' }];
      }
    }
    if (resource === '/api/items' && !/^\d{1,9}$/.test(id)) return [400, { error: 'Nieprawidłowy identyfikator' }];

    let user;
    if (path === '/api/users/me') {
      const token = (headers.get('Authorization') || '').split(' ')[1];
      if (!token) return [401, { message: 'Brak tokenu autoryzacyjnego' }];
      if (!token.startsWith(TOKEN_PREFIX)) return [401, { message: 'Nieprawidłowy token' }];
      user = db.users.find((row) => row.id === token.slice(TOKEN_PREFIX.length));
      if (!user) return [404, { message: 'Użytkownik nie znaleziony' }];
    }

    const result = await route({ id, body, user });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return result;
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = new URL(input.url || input, location.href);
    if (!url.pathname.startsWith('/api/')) return realFetch(input, init);
    const [status, data] = await handle((init.method || 'GET').toUpperCase(), url.pathname, new Headers(init.headers), init.body);
    return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  };

  window.resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  };
})();
