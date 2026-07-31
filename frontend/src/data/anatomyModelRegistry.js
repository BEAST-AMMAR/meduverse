// frontend/src/data/anatomyModelRegistry.js

export const ANATOMY_MODEL_CATEGORIES = [
  {
    id: "whole-body-systems",
    label: "Whole-Body Systems",
    models: [
      { id: "angiology", name: "Angiology (Vascular System)", folder: "angiology" },
      { id: "arthrology", name: "Arthrology (Joints)", folder: "arthrology" },
      { id: "muscular_insertions", name: "Muscular Insertions", folder: "muscular_insertions" },
      { id: "myology", name: "Myology (Muscular System)", folder: "myology" },
      { id: "neurology", name: "Neurology (Nervous System)", folder: "neurology" },
      { id: "splanchnology", name: "Splanchnology (Internal Organs)", folder: "splanchnology" },
    ],
  },
  {
    id: "heart",
    label: "Heart",
    models: [
      { id: "human_heart", name: "Human Heart", folder: "human_heart" },
      { id: "realistic_human_heart", name: "Realistic Human Heart", folder: "realistic_human_heart" },
    ],
  },
  {
    id: "brain",
    label: "Brain",
    models: [
      { id: "model_of_a_human_brain", name: "Model of a Human Brain", folder: "model_of_a_human_brain" },
      { id: "brain_areas", name: "Brain Areas", folder: "brain_areas" },
    ],
  },
  {
    id: "sensory",
    label: "Sensory & Face",
    models: [
      { id: "human_eye", name: "Model of a Human Eye", folder: "human_eye" },
    ],
  },
  {
    id: "kidney-urinary",
    label: "Kidney / Urinary",
    models: [
      { id: "human_kidney", name: "Human Kidney", folder: "human_kidney" },
      { id: "kidney", name: "Kidney", folder: "kidney" },
      { id: "nephron", name: "Nephron", folder: "nephron" },
    ],
  },
  {
    id: "digestive",
    label: "Digestive",
    models: [
      { id: "liver", name: "Liver", folder: "liver" },
      { id: "liver_3", name: "Liver (Alternate)", folder: "liver_3" },
      { id: "inside_of_the_stomach", name: "Inside of the Stomach", folder: "inside_of_the_stomach" },
    ],
  },
  {
    id: "respiratory",
    label: "Respiratory",
    models: [
      { id: "human_diaphragm", name: "Human Diaphragm", folder: "human_diaphragm" },
      { id: "bronchi_collection_of_thunthu", name: "Bronchi", folder: "bronchi_collection_of_thunthu" },
    ],
  },
];

// Flat lookup helper
export const ANATOMY_MODELS_FLAT = ANATOMY_MODEL_CATEGORIES.flatMap((cat) =>
  cat.models.map((m) => ({ ...m, categoryId: cat.id, categoryLabel: cat.label }))
);

export function getModelPath(folder) {
  return `${import.meta.env.BASE_URL}models/anatomy/${folder}/scene.gltf`;
}

export function getModelById(id) {
  return ANATOMY_MODELS_FLAT.find((m) => m.id === id) || null;
}
