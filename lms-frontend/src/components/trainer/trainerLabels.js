export const LEVEL_LABELS = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  advanced: "Avancé",
};

export const STATUS_LABELS = {
  draft: "Brouillon",
  published: "Publié",
  archived: "Archivé",
};

export const RESOURCE_TYPE_LABELS = {
  video: "Vidéo",
  document: "Document",
  image: "Image",
  link: "Lien",
};

export function formatLevel(level) {
  return LEVEL_LABELS[level] || level || "—";
}

export function formatStatus(status) {
  return STATUS_LABELS[status] || status || "—";
}

export function formatResourceType(type) {
  return RESOURCE_TYPE_LABELS[type] || type || "—";
}

export function formatDuration(minutes) {
  const value = Number(minutes);
  if (!Number.isFinite(value) || value <= 0) return "—";
  return value < 60 ? `${value} min` : `${(value / 60).toFixed(1).replace(/\.0$/, "")} h`;
}

export function formatFileSize(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return "";
  return value < 1024 * 1024
    ? `${Math.max(1, Math.round(value / 1024))} Ko`
    : `${(value / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} Mo`;
}
