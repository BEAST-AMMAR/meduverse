import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read the service account
const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

// We need to dynamically import the data files
async function seedData() {
  console.log("Starting data seed...");
  
  try {
    // Note: We are executing this from the backend folder, but importing from frontend
    const patientCasesModule = await import('../frontend/src/data/patientCases.js');
    for (const caseData of patientCasesModule.patientCases) {
      await db.collection('patient_cases').doc(caseData.id.toString()).set(caseData);
    }
    console.log("Seeded patient_cases!");

    const libraryModule = await import('../frontend/src/data/libraryData.js');
    for (const resource of libraryModule.libraryResources) {
      await db.collection('library_resources').doc(resource.id.toString()).set(resource);
    }
    console.log("Seeded library_resources!");

    const anatomyModule = await import('../frontend/src/data/anatomyData.js');
    for (const system of anatomyModule.bodySystems) {
      await db.collection('anatomy_systems').doc(system.id.toString()).set(system);
    }
    console.log("Seeded anatomy_systems!");

    const drugModule = await import('../frontend/src/data/drugData.js');
    for (const drug of drugModule.drugDatabase) {
      await db.collection('drugs').doc(drug.name).set(drug);
    }
    console.log("Seeded drugs!");

    for (const interaction of drugModule.drugInteractions) {
      const { drugA, drugB } = interaction;
      const key = [drugA.trim().toLowerCase(), drugB.trim().toLowerCase()].sort().join('__');
      await db.collection('drug_interactions').doc(key).set(interaction);
    }
    console.log("Seeded drug_interactions!");

    let foodId = 1;
    for (const food of drugModule.foodDrugInteractions) {
      await db.collection('food_drug_interactions').doc(foodId.toString()).set(food);
      foodId++;
    }
    console.log("Seeded food_drug_interactions!");

    let pregId = 1;
    for (const preg of drugModule.pregnancyWarnings) {
      await db.collection('pregnancy_warnings').doc(pregId.toString()).set(preg);
      pregId++;
    }
    console.log("Seeded pregnancy_warnings!");

    const quizModule = await import('../frontend/src/data/quizData.js');
    // quizQuestions is a map: { anatomy: [...], pharmacology: [...] }
    for (const [subject, questions] of Object.entries(quizModule.quizQuestions)) {
      await db.collection('quizzes').doc(subject).set({ questions });
    }
    console.log("Seeded quizzes!");

    const gamificationModule = await import('../frontend/src/data/gamificationData.js');
    for (const badge of gamificationModule.badges) {
      await db.collection('badges').doc(badge.id.toString()).set(badge);
    }
    console.log("Seeded badges!");

    console.log("All data seeded successfully!");
  } catch (error) {
    console.error("Error seeding data:", error);
  }
}

seedData();
