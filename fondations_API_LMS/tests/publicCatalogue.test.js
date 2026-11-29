const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");
const User = require("../models/User");
const Course = require("../models/Course");
const Module = require("../models/Module");
const Enrollment = require("../models/Enrollment");
const { useTestAccounts, trainerEmail, learnerEmail } = require("./helpers/accounts");

describe("Public course catalogue", () => {
  useTestAccounts();

  let trainer;
  let learner;
  let published;
  let draft;
  let archived;

  beforeEach(async () => {
    trainer = await User.findOne({ email: trainerEmail });
    learner = await User.findOne({ email: learnerEmail });

    published = await Course.create({
      trainer: trainer._id,
      title: "Published catalogue course",
      description: "Visible to visitors",
      level: "beginner",
      category: "Backend",
      estimatedDuration: 30,
      status: "published",
      publishedAt: new Date("2026-11-01T10:00:00Z"),
    });
    draft = await Course.create({
      trainer: trainer._id,
      title: "Hidden draft course",
      description: "Not visible to visitors",
      level: "beginner",
      category: "Backend",
      estimatedDuration: 30,
      status: "draft",
    });
    archived = await Course.create({
      trainer: trainer._id,
      title: "Hidden archived course",
      description: "Not visible to visitors",
      level: "advanced",
      category: "Data",
      estimatedDuration: 30,
      status: "archived",
    });
  });

  test("lists only published courses", async () => {
    const response = await request(app).get("/api/courses");

    expect(response.statusCode).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]._id).toBe(published.id);
  });

  test("supports category and level filters on published courses", async () => {
    const mismatch = await request(app).get("/api/courses?category=Data");
    const match = await request(app).get("/api/courses?category=Backend&level=beginner");

    expect(mismatch.body.count).toBe(0);
    expect(match.body.data.map((course) => course._id)).toEqual([published.id]);
  });

  test("sorts by active enrollment count for popular", async () => {
    await Enrollment.create({ learner: learner._id, course: published._id });
    await Enrollment.create({ learner: trainer._id, course: published._id });
    await Course.updateOne(
      { _id: draft._id },
      { $set: { status: "published", publishedAt: new Date() } },
    );
    await Enrollment.create({ learner: trainer._id, course: draft._id });

    const response = await request(app).get("/api/courses?sortBy=popular");

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0]).toMatchObject({
      _id: published.id,
      enrollmentCount: 2,
    });
    expect(response.body.data[1]).toMatchObject({
      _id: draft.id,
      enrollmentCount: 1,
    });
  });

  test("course detail includes the trainer and ordered published modules", async () => {
    await Module.create([
      {
        course: published._id,
        title: "Second",
        description: "Second lesson",
        order: 2,
        estimatedDuration: 10,
        status: "published",
      },
      {
        course: published._id,
        title: "First",
        description: "First lesson",
        order: 1,
        estimatedDuration: 10,
        status: "published",
      },
      {
        course: published._id,
        title: "Hidden draft module",
        description: "Not in the programme",
        order: 3,
        estimatedDuration: 10,
        status: "draft",
      },
    ]);

    const response = await request(app).get(`/api/courses/${published.id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.trainer).toEqual({
      id: trainer.id,
      name: trainer.name,
    });
    expect(response.body.data.modules.map((module) => module.title)).toEqual([
      "First",
      "Second",
    ]);
    expect(response.body.data.modules[0]).toMatchObject({
      order: 1,
      status: "published",
    });
  });

  test("draft and archived courses still return 404 on the public detail route", async () => {
    expect((await request(app).get(`/api/courses/${draft.id}`)).statusCode).toBe(404);
    expect((await request(app).get(`/api/courses/${archived.id}`)).statusCode).toBe(404);
  });

  test("guards the connection with a real database", () => {
    expect(mongoose.connection.name).toBe("lms_test");
  });
});
