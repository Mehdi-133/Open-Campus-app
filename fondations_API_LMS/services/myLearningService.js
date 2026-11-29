const Enrollment = require("../models/Enrollment");
const Module = require("../models/Module");
const Resource = require("../models/Resource");
const ModuleProgress = require("../models/ModuleProgress");
const ResourceProgress = require("../models/ResourceProgress");
const { calculateCourseProgress } = require("./courseProgressService");

// One server-authoritative payload for the course player: module locks are
// computed here, never guessed by the browser.
const getMyLearning = async (courseId, learnerId) => {
  const enrollment = await Enrollment.findOne({
    course: courseId,
    learner: learnerId,
    status: { $in: ["active", "completed"] },
  });

  if (!enrollment) {
    const error = new Error("Vous n'êtes pas inscrit à ce cours");
    error.status = 403;
    throw error;
  }

  const modules = await Module.find({ course: courseId, status: "published" }).sort({
    order: 1,
  });
  const moduleIds = modules.map((module) => module._id);

  const [completed, resources, consulted] = await Promise.all([
    ModuleProgress.find({
      learner: learnerId,
      module: { $in: moduleIds },
      status: "completed",
    }).select("module"),
    Resource.find({ module: { $in: moduleIds } }).sort({ order: 1 }),
    ResourceProgress.find({
      learner: learnerId,
      consulted: true,
    }).select("resource"),
  ]);

  const completedIds = new Set(completed.map((row) => row.module.toString()));
  const consultedIds = new Set(consulted.map((row) => row.resource.toString()));

  // Sequential rule mirrored from moduleProgressController: a module opens
  // only once the previous published module is completed.
  let previousCompleted = true;
  const payloadModules = modules.map((module, index) => {
    const moduleResources = resources
      .filter((resource) => resource.module.toString() === module._id.toString())
      .map((resource) => ({
        id: resource._id,
        type: resource.type,
        url: resource.url,
        order: resource.order,
        originalName: resource.originalName || null,
        size: resource.size || null,
        consulted: consultedIds.has(resource._id.toString()),
      }));

    const isCompleted = completedIds.has(module._id.toString());
    const status = isCompleted
      ? "completed"
      : index === 0 || previousCompleted
        ? "available"
        : "locked";

    previousCompleted = isCompleted;

    return {
      id: module._id,
      title: module.title,
      description: module.description,
      order: module.order,
      estimatedDuration: module.estimatedDuration,
      status,
      resources: moduleResources,
    };
  });

  const progress = await calculateCourseProgress(courseId, learnerId);

  return {
    courseId,
    enrollmentStatus: enrollment.status,
    progress,
    modules: payloadModules,
  };
};

module.exports = { getMyLearning };
