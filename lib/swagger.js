import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "ViewUsers API",
      version: "1.0.0",
      description: "CRUD APIs for Users with Auth",
    },
    servers: [{ url: "http://localhost:3000" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./lib/swagger-docs/*.js"], // <- your JSDoc files
};

const swaggerSpec = swaggerJsdoc(options);
export default swaggerSpec;