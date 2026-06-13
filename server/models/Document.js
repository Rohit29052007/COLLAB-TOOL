const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema({
  documentId: String,
  content: String,
});

module.exports = mongoose.model(
  "Document",
  DocumentSchema
);