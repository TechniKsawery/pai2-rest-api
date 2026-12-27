import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger';
import itemRoutes from './routes/itemRoutes';
import connectDB from './config/db';
import { errorHandler } from './middleware/errorHandler';
import { logMiddleware } from './middleware/logger';
import dotenv from 'dotenv';
import { assertJwtSecret } from './config/jwt';

import { personsController } from './controllers/personsController';
import { todosController } from './todo/controllers/todos.controller';

dotenv.config();

// Bez JWT_SECRET serwer nie wystartuje (brak domyślnego klucza)
assertJwtSecret();

const app = express();
app.use(cors());
app.use(express.json());
app.use(logMiddleware); 

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/items', itemRoutes);
app.use('/api/users', personsController);
app.use('/api/todos', todosController);

app.use(errorHandler);

const PORT = process.env.PORT || 5001;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Serwer działa na porcie ${PORT}`);
  });
});
