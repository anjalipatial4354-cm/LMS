const mongoose = require("mongoose");
const User = require("./User");

const facultySchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  head: {
    type: String,
    trim: true,
  },
  location: {
    type: String,
    trim: true,
  },
});

module.exports = (User.discriminators && User.discriminators.Faculty)
  || User.discriminator("Faculty", facultySchema, "faculty");
