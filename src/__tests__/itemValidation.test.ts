import express from 'express';
import request from 'supertest';
import { validateItem, validateItemMiddleware } from '../validation/itemsValidation';

const app = express();
app.use(express.json());
app.post('/', validateItem, validateItemMiddleware, (_req: express.Request, res: express.Response) => { res.sendStatus(204); });

describe('walidacja przedmiotu', () => {
  it('przepuszcza poprawne dane', async () => {
    const response = await request(app).post('/').send({ name: 'Mysz', description: 'Bezprzewodowa', price: 0 });
    expect(response.status).toBe(204);
  });

  it('zwraca jeden czytelny komunikat na każde błędne pole', async () => {
    const response = await request(app).post('/').send({ name: 1, price: -5 });
    expect(response.status).toBe(400);
    expect(response.body.errors.map((e: any) => [e.path, e.msg])).toEqual([
      ['name', 'Nazwa jest wymagana'],
      ['description', 'Opis jest wymagany'],
      ['price', 'Cena musi być liczbą nieujemną']
    ]);
  });
});
