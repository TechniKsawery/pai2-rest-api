import { Router } from 'express';
import { validateItem, validateItemMiddleware } from '../validation/itemsValidation';
import {
  createItem,
  getItems,
  getItem,
  updateItem,
  deleteItem
} from '../controllers/itemController';

const router = Router();

// Identyfikator w adresie musi być liczbą
router.param('id', (_req, res, next, value) => {
  if (!/^\d{1,9}$/.test(value)) {
    res.status(400).json({ error: 'Nieprawidłowy identyfikator' });
    return;
  }
  next();
});

/**
 * @swagger
 * tags:
 *   name: Items
 *   description: Zarządzanie przedmiotami
 */

/**
 * @swagger
 * /api/items:
 *   get:
 *     summary: Pobierz wszystkie przedmioty
 *     tags: [Items]
 *     responses:
 *       200:
 *         description: Lista przedmiotów
 */
router.get('/', getItems);

/**
 * @swagger
 * /api/items:
 *   post:
 *     summary: Dodaj nowy przedmiot
 *     tags: [Items]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, description, price]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Klawiatura
 *               description:
 *                 type: string
 *                 example: Mechaniczna, układ polski
 *               price:
 *                 type: number
 *                 minimum: 0
 *                 example: 299.99
 *     responses:
 *       201:
 *         description: Przedmiot utworzony
 *       400:
 *         description: Błąd walidacji
 */
router.post('/', validateItem, validateItemMiddleware, createItem);

/**
 * @swagger
 * /api/items/{id}:
 *   get:
 *     summary: Pobierz pojedynczy przedmiot
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID przedmiotu
 *     responses:
 *       200:
 *         description: Dane przedmiotu
 *       404:
 *         description: Przedmiot nie znaleziony
 */
router.get('/:id', getItem);

/**
 * @swagger
 * /api/items/{id}:
 *   put:
 *     summary: Zaktualizuj przedmiot
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID przedmiotu
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, description, price]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Klawiatura
 *               description:
 *                 type: string
 *                 example: Mechaniczna, układ polski
 *               price:
 *                 type: number
 *                 minimum: 0
 *                 example: 299.99
 *     responses:
 *       200:
 *         description: Przedmiot zaktualizowany
 *       400:
 *         description: Błąd walidacji
 *       404:
 *         description: Przedmiot nie znaleziony
 */
router.put('/:id', validateItem, validateItemMiddleware, updateItem);

/**
 * @swagger
 * /api/items/{id}:
 *   delete:
 *     summary: Usuń przedmiot
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID przedmiotu
 *     responses:
 *       200:
 *         description: Przedmiot usunięty
 *       404:
 *         description: Przedmiot nie znaleziony
 */
router.delete('/:id', deleteItem);

export default router;
