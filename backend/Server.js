const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const { connectDB } = require("./config/db");

const app = express();

app.use(express.json());
app.use(cors());

// Routes
const userRoutes = require("./routes/userRoutes");
app.use("/api", userRoutes);

const staffRoute = require("./routes/staffRoutes");
app.use("/api", staffRoute);

const servicesRoutes = require("./routes/servicesRoutes"); // 👈 add
app.use("/api", servicesRoutes); // 👈 add

const authRoute = require("./routes/authRoute"); // 👈 add
app.use("/api", authRoute); // 👈 add

// Swagger
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "User API",
      version: "1.0.0",
      description: "User CRUD API"
    },
    servers: [
      {
        url: "http://localhost:5000/api"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    }
  },
  apis: ["./routes/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Start server
const startServer = async () => {
  await connectDB();

  app.listen(5000, () => {
    console.log("Server running at http://localhost:5000");
    console.log("Swagger docs at http://localhost:5000/api-docs");
  });
};

startServer();