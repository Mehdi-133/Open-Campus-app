const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const request = require("supertest");

const app = require("../app");
const User = require("../models/User");
const Course = require("../models/Course");
const Module = require("../models/Module");
const Resource = require("../models/Resource");
const {
    useTestAccounts,
    trainerEmail,
    learnerEmail,
    domain,
} = require("./helpers/accounts");

async function login(email) {
    const response = await request(app)
        .post("/api/auth/login")
        .send({ email, password: "Password123" });

    expect(response.statusCode).toBe(200);
    return response.body.data.token;
}

describe("Trainer studio ownership", () => {
    useTestAccounts();

    let trainerToken;
    let learnerToken;
    let ownedCourse;
    let foreignCourse;
    let ownedModule;
    let foreignModule;
    let foreignResource;

    beforeEach(async () => {
        trainerToken = await login(trainerEmail);
        learnerToken = await login(learnerEmail);

        const trainer = await User.findOne({ email: trainerEmail });
        const otherTrainer = await User.create({
            name: "Foreign Studio Trainer",
            email: `foreign-studio@${domain}`,
            password: await bcrypt.hash("Password123", 10),
            role: "trainer",
        });

        [ownedCourse, foreignCourse] = await Course.create([
            {
                trainer: trainer._id,
                title: "Owned studio course",
                description: "Owned programme",
                level: "beginner",
                category: "Backend",
                estimatedDuration: 40,
                status: "draft",
            },
            {
                trainer: otherTrainer._id,
                title: "Foreign studio course",
                description: "Private programme",
                level: "advanced",
                category: "Data",
                estimatedDuration: 60,
                status: "draft",
            },
        ]);

        [ownedModule, foreignModule] = await Module.create([
            {
                course: ownedCourse._id,
                title: "Owned module",
                description: "Owned lesson",
                order: 1,
                estimatedDuration: 10,
                status: "draft",
            },
            {
                course: foreignCourse._id,
                title: "Foreign module",
                description: "Private lesson",
                order: 1,
                estimatedDuration: 10,
                status: "draft",
            },
        ]);

        foreignResource = await Resource.create({
            module: foreignModule._id,
            type: "link",
            url: "https://example.test/private",
            order: 1,
        });
    });

    test("does not let a learner create a module", async () => {
        const response = await request(app)
            .post(`/api/courses/${ownedCourse.id}/modules`)
            .set("Authorization", `Bearer ${learnerToken}`)
            .send({
                title: "Refused module",
                description: "Learner attempt",
                order: 2,
                estimatedDuration: 10,
            });

        expect(response.statusCode).toBe(403);
    });

    test("does not let a trainer add a module to another trainer's course", async () => {
        const response = await request(app)
            .post(`/api/courses/${foreignCourse.id}/modules`)
            .set("Authorization", `Bearer ${trainerToken}`)
            .send({
                title: "Intruder module",
                description: "Must not be created",
                order: 2,
                estimatedDuration: 10,
            });

        expect(response.statusCode).toBe(403);
        expect(
            await Module.countDocuments({ course: foreignCourse._id })
        ).toBe(1);
    });

    test("returns 404 when creating a module in a missing course", async () => {
        const missingId = new mongoose.Types.ObjectId();
        const response = await request(app)
            .post(`/api/courses/${missingId}/modules`)
            .set("Authorization", `Bearer ${trainerToken}`)
            .send({
                title: "Orphan module",
                description: "No course",
                order: 1,
                estimatedDuration: 10,
            });

        expect(response.statusCode).toBe(404);
    });

    test("does not let a trainer update or delete another trainer's module", async () => {
        const update = await request(app)
            .put(`/api/courses/modules/${foreignModule.id}`)
            .set("Authorization", `Bearer ${trainerToken}`)
            .send({
                title: "Changed by intruder",
                description: "Must not be saved",
                order: 1,
                estimatedDuration: 10,
            });

        const remove = await request(app)
            .delete(`/api/courses/modules/${foreignModule.id}`)
            .set("Authorization", `Bearer ${trainerToken}`);

        expect(update.statusCode).toBe(403);
        expect(remove.statusCode).toBe(403);

        const unchanged = await Module.findById(foreignModule.id);
        expect(unchanged.title).toBe("Foreign module");
    });

    test("does not let a trainer create, update or delete another trainer's resource", async () => {
        const create = await request(app)
            .post(`/api/modules/${foreignModule.id}/resources`)
            .set("Authorization", `Bearer ${trainerToken}`)
            .send({
                type: "link",
                url: "https://example.test/intruder",
                order: 2,
            });

        const update = await request(app)
            .put(
                `/api/modules/${foreignModule.id}/resources/${foreignResource.id}`
            )
            .set("Authorization", `Bearer ${trainerToken}`)
            .send({
                type: "link",
                url: "https://example.test/changed",
                order: 1,
            });

        const remove = await request(app)
            .delete(
                `/api/modules/${foreignModule.id}/resources/${foreignResource.id}`
            )
            .set("Authorization", `Bearer ${trainerToken}`);

        expect(create.statusCode).toBe(403);
        expect(update.statusCode).toBe(403);
        expect(remove.statusCode).toBe(403);

        const unchanged = await Resource.findById(foreignResource.id);
        expect(unchanged.url).toBe("https://example.test/private");
    });

    test("lets the owner complete the studio mutations", async () => {
        const createdModule = await request(app)
            .post(`/api/courses/${ownedCourse.id}/modules`)
            .set("Authorization", `Bearer ${trainerToken}`)
            .send({
                title: "Owned added module",
                description: "Created by the owner",
                order: 2,
                estimatedDuration: 15,
                status: "draft",
            });

        expect(createdModule.statusCode).toBe(201);

        const updatedModule = await request(app)
            .put(`/api/courses/modules/${ownedModule.id}`)
            .set("Authorization", `Bearer ${trainerToken}`)
            .send({
                title: "Owned module updated",
                description: "Updated by the owner",
                order: 1,
                estimatedDuration: 12,
                status: "published",
            });

        expect(updatedModule.statusCode).toBe(200);
        expect(updatedModule.body.data.title).toBe("Owned module updated");
        expect(updatedModule.body.data.status).toBe("published");

        const createdResource = await request(app)
            .post(`/api/modules/${ownedModule.id}/resources`)
            .set("Authorization", `Bearer ${trainerToken}`)
            .send({
                type: "link",
                url: "https://example.test/owned",
                order: 1,
            });

        expect(createdResource.statusCode).toBe(201);

        const resourceId = createdResource.body.data._id;
        const updatedResource = await request(app)
            .put(`/api/modules/${ownedModule.id}/resources/${resourceId}`)
            .set("Authorization", `Bearer ${trainerToken}`)
            .send({
                type: "link",
                url: "https://example.test/owned-updated",
                order: 1,
            });

        expect(updatedResource.statusCode).toBe(200);

        const deletedResource = await request(app)
            .delete(`/api/modules/${ownedModule.id}/resources/${resourceId}`)
            .set("Authorization", `Bearer ${trainerToken}`);

        expect(deletedResource.statusCode).toBe(200);

        const deletedModule = await request(app)
            .delete(`/api/courses/modules/${createdModule.body.data._id}`)
            .set("Authorization", `Bearer ${trainerToken}`);

        expect(deletedModule.statusCode).toBe(200);
    });

    test("guards the connection with a real database", () => {
        expect(mongoose.connection.name).toBe("lms_test");
    });
});
