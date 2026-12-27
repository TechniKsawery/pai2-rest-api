import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { personsController } from '../controllers/personsController';
import { errorHandler } from '../middleware/errorHandler';
import { UserModel } from '../person/models/person.model';

process.env.JWT_SECRET = 'klucz-tylko-do-testow';

const app = express();
app.use(express.json());
app.use('/api/users', personsController);
app.use(errorHandler);

const token = jwt.sign({ userId: '64b000000000000000000001' }, process.env.JWT_SECRET);

describe('/api/users', () => {
  afterEach(() => jest.restoreAllMocks());

  it.each(['get', 'put', 'delete'] as const)('%s /me bez tokenu zwraca 401', async (method) => {
    const response = await request(app)[method]('/api/users/me');
    expect(response.status).toBe(401);
  });

  it('odrzuca token podpisany innym kluczem', async () => {
    const forged = jwt.sign({ userId: '64b000000000000000000001' }, 'inny-klucz');
    const response = await request(app).get('/api/users/me').set('Authorization', `Bearer ${forged}`);
    expect(response.status).toBe(401);
  });

  it('GET /me zwraca dane właściciela tokenu', async () => {
    const select = jest.fn().mockResolvedValue({ email: 'jan@example.com' });
    const findById = jest.spyOn(UserModel, 'findById').mockReturnValue({ select } as any);

    const response = await request(app).get('/api/users/me').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.email).toBe('jan@example.com');
    expect(findById).toHaveBeenCalledWith('64b000000000000000000001');
    expect(select).toHaveBeenCalledWith('-password');
  });

  it('logowanie nie przyjmuje operatorów MongoDB zamiast tekstu', async () => {
    const findOne = jest.spyOn(UserModel, 'findOne');
    const response = await request(app).post('/api/users/login').send({ email: { $gt: '' }, password: 'haslo123' });
    expect(response.status).toBe(400);
    expect(findOne).not.toHaveBeenCalled();
  });

  it('rejestracja zwraca listę błędów walidacji', async () => {
    const response = await request(app).post('/api/users/register').send({ email: 'zly', password: '1' });
    expect(response.status).toBe(400);
    expect(response.body.errors.map((e: any) => e.path)).toEqual(
      expect.arrayContaining(['email', 'password', 'firstName', 'lastName'])
    );
  });
});
