import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validatePerson = [
  body('firstName')
    .notEmpty().withMessage('Imię jest wymagane')
    .isLength({ min: 2, max: 50 }).withMessage('Imię musi mieć od 2 do 50 znaków'),
  
  body('lastName')
    .notEmpty().withMessage('Nazwisko jest wymagane')
    .isLength({ min: 2, max: 50 }).withMessage('Nazwisko musi mieć od 2 do 50 znaków'),
  
  body('email')
    .notEmpty().withMessage('Email jest wymagany')
    .isEmail().withMessage('Nieprawidłowy format email'),
  
  body('birthDate')
    .optional()
    .isISO8601().withMessage('Nieprawidłowy format daty urodzenia'),
  
  body('phoneNumber')
    .optional()
    .matches(/^\+?[0-9]{9,15}$/).withMessage('Nieprawidłowy format numeru telefonu')
];

// isString() odrzuca obiekty typu {"$gt": ""}, którymi można by zmienić zapytanie do MongoDB
const text = (field: string) => body(field).isString().withMessage(`Pole ${field} musi być tekstem`).bail();

export const validateRegister = [
  text('email').isEmail().withMessage('Nieprawidłowy format email'),
  text('password').isLength({ min: 6, max: 72 }).withMessage('Hasło musi mieć od 6 do 72 znaków'),
  text('firstName').isLength({ min: 2, max: 50 }).withMessage('Imię musi mieć od 2 do 50 znaków'),
  text('lastName').isLength({ min: 2, max: 50 }).withMessage('Nazwisko musi mieć od 2 do 50 znaków')
];

export const validateLogin = [
  text('email').notEmpty().withMessage('Email jest wymagany'),
  text('password').notEmpty().withMessage('Hasło jest wymagane')
];

const optionalText = (field: string) =>
  body(field).optional().isString().withMessage(`Pole ${field} musi być tekstem`).bail();

export const validateUpdateMe = [
  optionalText('email').isEmail().withMessage('Nieprawidłowy format email'),
  optionalText('firstName').isLength({ min: 2, max: 50 }).withMessage('Imię musi mieć od 2 do 50 znaków'),
  optionalText('lastName').isLength({ min: 2, max: 50 }).withMessage('Nazwisko musi mieć od 2 do 50 znaków')
];

export const validatePersonMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ 
      status: 'error',
      message: 'Błąd walidacji',
      errors: errors.array() 
    });
    return;
  }
  next();
}; 