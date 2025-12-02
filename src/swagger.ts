import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import {Express} from 'express';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.1.0',
        info: {
            title: 'API Documentation',
            version: '2.5.7',
            description: 'API documentation for Flight Management',
        },
        servers: [
            {
                url: 'http://localhost:3000/api',
                description: 'Development server',
            },
        ],
        security: [
            {
                bearerAuth: []
            },
        ],
    },
    apis: [
        './src/routes/*.ts',
        './src/entities/*.ts',
        './openapi.yaml'
    ],
};

const swaggerSpec = swaggerJsdoc(options);

function setupSwagger(app: Express): void {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

    app.get('/api-docs.json', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.send(swaggerSpec);
    });
}

export default setupSwagger;