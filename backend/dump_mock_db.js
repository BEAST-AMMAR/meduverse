import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function dumpData() {
  const db = {
    patient_cases: {},
    library_resources: {},
    anatomy_systems: {},
    drugs: {},
    quizzes: {},
    badges: {},
    users: {},
    progress: {},
    case_attempts: {},
    notifications: {}
  };

  try {
    const patientCasesModule = await import('../frontend/src/data/patientCases.js');
    for (const caseData of patientCasesModule.patientCases) {
      db.patient_cases[caseData.id.toString()] = caseData;
    }

    const libraryModule = await import('../frontend/src/data/libraryData.js');
    for (const resource of libraryModule.libraryResources) {
      db.library_resources[resource.id.toString()] = resource;
    }

    const anatomyModule = await import('../frontend/src/data/anatomyData.js');
    for (const system of anatomyModule.bodySystems) {
      db.anatomy_systems[system.id.toString()] = system;
    }

    const drugModule = await import('../frontend/src/data/drugData.js');
    for (const drug of drugModule.drugDatabase) {
      db.drugs[drug.name] = drug;
    }

    const quizModule = await import('../frontend/src/data/quizData.js');
    for (const [subject, questions] of Object.entries(quizModule.quizQuestions)) {
      db.quizzes[subject] = { questions };
    }

    const gamificationModule = await import('../frontend/src/data/gamificationData.js');
    for (const badge of gamificationModule.badges) {
      db.badges[badge.id.toString()] = badge;
    }

    fs.writeFileSync(path.join(__dirname, 'mock_db.json'), JSON.stringify(db, null, 2));
    console.log("Successfully dumped seed data to mock_db.json!");
  } catch (error) {
    console.error("Error dumping seed data:", error);
  }
}

dumpData();
