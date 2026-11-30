const bcrypt = require("bcrypt");
const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../app");
const User = require("../models/User");
const Course = require("../models/Course");
const Module = require("../models/Module");
const Resource = require("../models/Resource");
const {
    useTestAccounts,
    trainerEmail,
    learnerEmail,
    domain
} = require("./helpers/accounts");

async function login(email) {
    const response = await request(app)
        .post("/api/auth/login")
        .send({ email, password: "Password123" });

    expect(response.statusCode).toBe(200);
    return response.body.data.token;
}

describe("Trainer course builder", () => {
    useTestAccounts();

    let trainerToken;
    let learnerToken;
    let ownedCourse;
    let foreignCourse;

    beforeEach(async () => {
        trainerToken = await login(trainerEmail);
        learnerToken = await login(learnerEmail);

        const trainer = await User.findOne({ email: trainerEmail });
        const otherTrainer = await User.create({
            name: "Other Builder Trainer",
            email: `other@${domain}`,
            password: await bcrypt.hash("Password123", 10),
            role: "trainer"
        });

        [ownedCourse, foreignCourse] = await Course.create([
            {
                trainer: trainer._id,
                title: "Owned builder course",
                description: "Studio fixtures",
                level: "beginner",
                category: "Backend",
                estimatedDuration: 45,
                status: "draft"
            },
            {
                trainer: otherTrainer._id,
                title: "Foreign builder course",
                description: "Must stay private",
                level: "advanced",
                category: "Data",
                estimatedDuration: 60,
                status: "published"
            }
        ]);

        const [secondModule, firstModule] = await Module.create([
            {
                course: ownedCourse._id,
                title: "Second draft module",
                description: "Draft lesson",
                order: 2,
                estimatedDuration: 12,
                status: "draft"
            },
            {
                course: ownedCourse._id,
                title: "First published module",
                description: "Published lesson",
                order: 1,
                estimatedDuration: 10,
                status: "published"
            }
        ]);

        await Resource.create([
            {
                module: firstModule._id,
                type: "link",
                url: "https://example.test/intro",
                order: 2
            },
            {
                module: firstModule._id,
                type: "link",
                url: "https://example.test/first",
                order: 1
            },
            {
                module: secondModule._id,
                type: "document",
                url: "uploads/draft.pdf",
                originalName: "draft.pdf",
                size: 128,
                order: 1
            }
        ]);
    });

    test("requires a trainer token", async () => {
        const response = await request(app).get(
            `/api/trainer/courses/${ownedCourse.id}/builder`
        );

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe("Authorization header missing");
    });

    test("refuses a learner without exposing the programme", async () => {
        const response = await request(app)
            .get(`/api/trainer/courses/${ownedCourse.id}/builder`)
            .set("Authorization", `Bearer ${learnerToken}`);

        expect(response.statusCode).toBe(403);
        expect(response.body.data).toBeUndefined();
    });

    test("returns 404 for another trainer's course", async () => {
        const response = await request(app)
            .get(`/api/trainer/courses/${foreignCourse.id}/builder`)
            .set("Authorization", `Bearer ${trainerToken}`);

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe("Cours introuvable ou non autorisé");
    });

    test("returns 400 for an invalid course id", async () => {
        const response = await request(app)
            .get("/api/trainer/courses/not-an-id/builder")
            .set("Authorization", `Bearer ${trainerToken}`);

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Invalid ID");
    });

    test("returns owned course modules and resources in order", async () => {
        const response = await request(app)
            .get(`/api/trainer/courses/${ownedCourse.id}/builder`)
            .set("Authorization", `Bearer ${trainerToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.data.courseId).toBe(ownedCourse.id);
        expect(response.body.data.course).toMatchObject({
            id: ownedCourse.id,
            title: "Owned builder course",
            status: "draft"
        });
        expect(response.body.data.course).not.toHaveProperty("trainer");
        expect(response.body.data.modules.map((module) => module.title)).toEqual([
            "First published module",
            "Second draft module"
        ]);
        expect(response.body.data.modules.map((module) => module.status)).toEqual([
            "published",
            "draft"
        ]);
        expect(
            response.body.data.modules[0].resources.map((resource) => resource.url)
        ).toEqual([
            "https://example.test/first",
            "https://example.test/intro"
        ]);
        expect(response.body.data.modules[1].resources[0]).toMatchObject({
            originalName: "draft.pdf",
            size: 128
        });
        expect(JSON.stringify(response.body)).not.toMatch(/password|@domain/i);
    });

    test("guards the connection with a real database", () => {
        expect(mongoose.connection.name).toBe("lms_test");
    });
});
