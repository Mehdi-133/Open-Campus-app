export const EMPTY_COURSE_FORM = {
  title: "",
  description: "",
  objectivesText: "",
  level: "beginner",
  category: "",
  estimatedDuration: "",
};

export const EMPTY_MODULE_FORM = {
  title: "",
  description: "",
  order: "",
  estimatedDuration: "",
  status: "draft",
};

export const EMPTY_RESOURCE_FORM = {
  type: "link",
  url: "",
  order: "",
};

export function parseObjectives(text) {
  return String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function validateCourse(values) {
  const errors = {};

  if (!values.title?.trim()) errors.title = "Le titre est obligatoire.";
  if (!values.description?.trim()) errors.description = "La description est obligatoire.";
  if (!values.category?.trim()) errors.category = "La catégorie est obligatoire.";
  if (!["beginner", "intermediate", "advanced"].includes(values.level)) {
    errors.level = "Choisissez un niveau valide.";
  }
  if (
    !values.estimatedDuration ||
    !Number.isFinite(Number(values.estimatedDuration)) ||
    Number(values.estimatedDuration) < 1
  ) {
    errors.estimatedDuration = "La durée doit être au moins 1 minute.";
  }

  return errors;
}

export function validateModule(values) {
  const errors = {};

  if (!values.title?.trim()) errors.title = "Le titre du module est obligatoire.";
  if (!values.description?.trim()) errors.description = "La description est obligatoire.";
  if (
    !Number.isInteger(Number(values.order)) ||
    Number(values.order) < 1
  ) {
    errors.order = "L’ordre doit être un entier positif.";
  }
  if (
    !values.estimatedDuration ||
    !Number.isFinite(Number(values.estimatedDuration)) ||
    Number(values.estimatedDuration) < 1
  ) {
    errors.estimatedDuration = "La durée doit être au moins 1 minute.";
  }
  if (!["draft", "published"].includes(values.status)) {
    errors.status = "Choisissez un statut valide.";
  }

  return errors;
}

export function toCoursePayload(values) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    objectives: parseObjectives(values.objectivesText),
    level: values.level,
    category: values.category.trim(),
    estimatedDuration: Number(values.estimatedDuration),
  };
}

export function toModulePayload(values) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    order: Number(values.order),
    estimatedDuration: Number(values.estimatedDuration),
    status: values.status,
  };
}

export function validateResource(values, mode) {
  const errors = {};

  if (!Number.isInteger(Number(values.order)) || Number(values.order) < 1) {
    errors.order = "L’ordre doit être un entier positif.";
  }

  if (mode === "file") {
    if (!values.file) errors.file = "Choisissez un fichier PDF, JPEG ou PNG.";
    return errors;
  }

  if (!["video", "document", "link"].includes(values.type)) {
    errors.type = "Choisissez un type de ressource valide.";
  }

  try {
    const url = new URL(values.url);
    if (!["http:", "https:"].includes(url.protocol)) {
      errors.url = "L’URL doit utiliser http ou https.";
    }
  } catch {
    errors.url = "Saisissez une URL complète.";
  }

  return errors;
}
