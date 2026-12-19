/**
 * Script that seeds the MongoDB database with sample phonebook entries.
 *
 * The data matches the "persons" list from the Full Stack Open course (part 3).
 * The script is standalone: it defines its own Person schema, so it does not
 * depend on any model file in the backend.
 *
 * Usage (from the backend directory):
 *   npm run seed:persons            # removes previously seeded entries and creates them again
 *   npm run seed:persons -- --reset # WIPES the entire persons collection, then seeds
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const mongoose = require("mongoose");

const personSchema = new mongoose.Schema({
  name: { type: String, required: true, minlength: 3 },
  number: { type: String, required: true, minlength: 8 },
});

// Same JSON shape as in the course: expose "id" instead of "_id" and hide "__v"
personSchema.set("toJSON", {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
  },
});

const Person = mongoose.models.Person || mongoose.model("Person", personSchema);

// Sample data (the numeric "id" values are dropped - MongoDB generates its own _id)
const persons = [
  { name: "Arto Hellas", number: "040-123456" },
  { name: "Ada Lovelace", number: "39-44-5323523" },
  { name: "Dan Abramov", number: "12-43-234345" },
  { name: "Mary Poppendieck", number: "39-23-6423122" },
];

const seed = async () => {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_NAME;

  if (!uri) throw new Error("Missing MONGODB_URI environment variable");
  if (!dbName) throw new Error("Missing MONGODB_NAME environment variable");

  const resetAll = process.argv.includes("--reset");

  await mongoose.connect(uri, { dbName });
  console.log(`Connected to MongoDB database: ${dbName}`);

  if (resetAll) {
    // Wipes the entire collection in the database specified by MONGODB_NAME
    const result = await Person.deleteMany({});
    console.log(`--reset: removed ${result.deletedCount} persons`);
  } else {
    // Removes only entries with the seeded names (makes re-running safe)
    const result = await Person.deleteMany({ name: { $in: persons.map((p) => p.name) } });
    console.log(`Removed previous seed data: ${result.deletedCount} persons`);
  };

  const saved = await Person.insertMany(persons);

  console.log(`Created ${saved.length} persons:`);
  saved.forEach((p) => console.log(`  - ${p.name}: ${p.number}`));
};

seed()
  .then(() => mongoose.disconnect())
  .catch(async (err) => {
    console.error("Seeding failed:", err);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });