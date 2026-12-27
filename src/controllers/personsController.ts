import { Request, Response, NextFunction, Router } from 'express';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/jwt';
import { UserModel } from '../person/models/person.model';
import { authMiddleware } from '../middleware/authMiddleware';
import { authLimiter } from '../middleware/rateLimit';
import { validateLogin, validatePersonMiddleware, validateRegister, validateUpdateMe } from '../validation/personsValidation';


export const personsController = Router();

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password, firstName, lastName } = req.body;

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      res.status(400).json({ message: 'Użytkownik z tym emailem już istnieje' });
      return;
    }

    const user = new UserModel({
      email,
      password,
      firstName,
      lastName
    });

    await user.save();

    const token = jwt.sign({ userId: user._id }, getJwtSecret(), { expiresIn: '24h' });

    res.status(201).json({
      message: 'Użytkownik został zarejestrowany',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await UserModel.findOne({ email });
    if (!user) {
      res.status(401).json({ message: 'Nieprawidłowy email lub hasło' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ message: 'Nieprawidłowy email lub hasło' });
      return;
    }

    const token = jwt.sign({ userId: user._id }, getJwtSecret(), { expiresIn: '24h' });

    res.json({
      message: 'Zalogowano pomyślnie',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await UserModel.findById(req.user?.userId).select('-password');
    if (!user) {
      res.status(404).json({ message: 'Użytkownik nie znaleziony' });
      return;
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { firstName, lastName, email } = req.body;
    const user = await UserModel.findById(req.user?.userId);

    if (!user) {
      res.status(404).json({ message: 'Użytkownik nie znaleziony' });
      return;
    }

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (email && email !== user.email) {
      if (await UserModel.findOne({ email })) {
        res.status(400).json({ message: 'Użytkownik z tym emailem już istnieje' });
        return;
      }
      user.email = email;
    }

    await user.save();

    res.json({
      message: 'Dane użytkownika zaktualizowane',
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await UserModel.findByIdAndDelete(req.user?.userId);
    if (!user) {
      res.status(404).json({ message: 'Użytkownik nie znaleziony' });
      return;
    }
    res.json({ message: 'Użytkownik został usunięty' });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Konta użytkowników i logowanie (JWT)
 */

/**
 * @swagger
 * /api/users/register:
 *   post:
 *     summary: Zarejestruj konto
 *     description: Zwraca token. Skopiuj go do okna „Authorize”, aby wywołać adresy /me.
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, firstName, lastName]
 *             properties:
 *               email:
 *                 type: string
 *                 example: jan@example.com
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: haslo123
 *               firstName:
 *                 type: string
 *                 example: Jan
 *               lastName:
 *                 type: string
 *                 example: Kowalski
 *     responses:
 *       201:
 *         description: Konto utworzone, w odpowiedzi token
 *       400:
 *         description: Błąd walidacji lub zajęty adres e-mail
 */
personsController.post('/register', authLimiter, validateRegister, validatePersonMiddleware, register);

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     summary: Zaloguj się
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: jan@example.com
 *               password:
 *                 type: string
 *                 example: haslo123
 *     responses:
 *       200:
 *         description: Zalogowano, w odpowiedzi token
 *       401:
 *         description: Nieprawidłowy e-mail lub hasło
 */
personsController.post('/login', authLimiter, validateLogin, validatePersonMiddleware, login);

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Dane zalogowanego użytkownika
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dane konta bez hasła
 *       401:
 *         description: Brak tokenu lub token nieprawidłowy
 *   put:
 *     summary: Zmień dane konta
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: Janusz
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *           example:
 *             firstName: Janusz
 *     responses:
 *       200:
 *         description: Dane zaktualizowane
 *       400:
 *         description: Błąd walidacji lub zajęty adres e-mail
 *       401:
 *         description: Brak tokenu lub token nieprawidłowy
 *   delete:
 *     summary: Usuń konto
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Konto usunięte
 *       401:
 *         description: Brak tokenu lub token nieprawidłowy
 */
personsController.get('/me', authMiddleware, getMe);
personsController.put('/me', authMiddleware, validateUpdateMe, validatePersonMiddleware, updateMe);
personsController.delete('/me', authMiddleware, deleteMe);
