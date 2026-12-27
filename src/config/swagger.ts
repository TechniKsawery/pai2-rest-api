import swaggerJsdoc from 'swagger-jsdoc';

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PAI2 API',
      version: '1.0.0',
      description: 'API do zarządzania przedmiotami, kontami użytkowników i listą zadań'
    },
    // Adres względny: dokumentacja wywołuje API na tym samym serwerze, z którego została otwarta
    servers: [{ url: '/' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
      }
    }
  },
  apis: ['./src/**/*.ts']
}) as Record<string, any>;

export default swaggerSpec;
