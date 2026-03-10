import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "ViewUsers API",
      version: "1.0.0",
      description: "CRUD APIs for Users with Auth",
    },
    servers: [{ url: "https://crud-next-js-three.vercel.app" }],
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
