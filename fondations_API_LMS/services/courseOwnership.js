const Course = require("../models/Course");

// Shared ownership check for trainer mutations. The course document is the
// source of truth: role alone is never enough to modify another trainer's
// programme.
const assertCourseOwnership = async (courseId, trainerId, action) => {
    const course = await Course.findById(courseId);

    if (!course) {
        const error = new Error("Course not found");
        error.statusCode = 404;
        throw error;
    }

    if (!course.trainer || course.trainer.toString() !== trainerId) {
        const error = new Error(
            `You are not authorized to ${action || "modify this course"}`
        );
        error.statusCode = 403;
        throw error;
    }

    return course;
};

module.exports = { assertCourseOwnership };
