const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");

const Student = require("../models/Student");
const Company = require("../models/Company");
const Room = require("../models/Room");

require("dotenv").config();

const skills = [
  "Java",
  "JavaScript",
  "Python",
  "React",
  "Node.js",
  "MongoDB",
  "SQL",
  "C++",
  "HTML",
  "CSS",
];

const departments = [
  "MCA",
  "CSE",
  "ISE",
];

async function seed() {
  try {
    await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log(
      "MongoDB connected"
    );

    console.log(
      "Clearing old data..."
    );

    await Student.deleteMany({});
    await Company.deleteMany({});
    await Room.deleteMany({});

    /*
     * 800 Students
     */

    const students = [];

    for (
      let i = 1;
      i <= 800;
      i++
    ) {
      students.push({
        name:
          faker.person.fullName(),

        email:
          `student${i}@test.com`,

        usn:
          `USN${String(i).padStart(
            4,
            "0"
          )}`,

        department:
          departments[
            Math.floor(
              Math.random() *
                departments.length
            )
          ],

        year: 2,

        skills:
          faker.helpers.arrayElements(
            skills,
            3
          ),

        cgpa:
          Number(
            faker.number
              .float({
                min: 6,
                max: 10,
                fractionDigits: 2,
              })
              .toFixed(2)
          ),

        eligible:
          Math.random() > 0.2,
      });
    }

    await Student.insertMany(
      students
    );

    console.log(
      "800 students created"
    );

    /*
     * 35 Companies
     */

    const companies = [];

    for (
      let i = 1;
      i <= 35;
      i++
    ) {
      companies.push({
        name:
          `${faker.company.name()} ${i}`,

        email:
          `hr${i}@company.com`,

        role:
          "Software Engineer",

        package:
          faker.number.int({
            min: 4,
            max: 18,
          }),

        requiredSkills:
          faker.helpers.arrayElements(
            skills,
            2
          ),

        interviewDuration:
          faker.helpers.arrayElement(
            [
              30,
              45,
              60,
            ]
          ),
      });
    }

    await Company.insertMany(
      companies
    );

    console.log(
      "35 companies created"
    );

    /*
     * 20 Rooms
     */

    const rooms = [];

    for (
      let i = 1;
      i <= 20;
      i++
    ) {
      rooms.push({
        name: `Room ${i}`,
        location: `Block ${Math.ceil(i / 5)}`,
        capacity: 5,
        status: "available",
        });
    }

    await Room.insertMany(
      rooms
    );

    console.log(
      "20 rooms created"
    );

    console.log(
      "Seed completed successfully"
    );

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seed();