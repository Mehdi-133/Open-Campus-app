const { getMyLearning } = require("../services/myLearningService");

const getMyCourseLearning = async (req, res, next) => {
  try {
    const data = await getMyLearning(req.params.courseId, req.user.id);
    res.status(200).json({
      message: "Progression du cours récupérée avec succès",
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyCourseLearning };
