const mongoose = require("mongoose");
const User = require("./User");

const studentSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  enrollmentNumber: {
    type: String,
    required: true,
    trim: true,
  },
  dateOfBirth: {
    type: Date,
  },
  gender: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  department: {
    type: String,
    trim: true,
  },
  semester: {
    type: String,
    trim: true,
  },
  admissionDate: {
    type: Date,
  },
});

module.exports = (User.discriminators && User.discriminators.Student)
  || User.discriminator("Student", studentSchema, "student");
