require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const personsRouter = require("./controllers/persons");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/persons", personsRouter);

// Health check endpoint (used by Render and the periodic GitHub Action)
app.get("/health", (req, res) => {
  res.send("ok");
});

// Serve the production build of the frontend (created in ../dist)
app.use(express.static(path.join(__dirname, "..", "dist")));

module.exports = app;

if (require.main === module) {
  // Fail fast when the database is not configured
  for (const name of ["MONGODB_URI", "MONGODB_NAME"]) {
    if (!process.env[name]) {
      throw new Error(`Missing ${name} environment variable`);
    };
  };

  const PORT = process.env.PORT || 3003;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};