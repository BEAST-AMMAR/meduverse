const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

export const mockApi = {
  async getPatientCase(id) {
    await delay(300);
    const { patientCases } = await import('../data/patientCases');
    return patientCases.find((c) => c.id === id) || patientCases[0];
  },
  async getDrugInteraction(drugA, drugB) {
    await delay(400);
    const { drugInteractions } = await import('../data/drugData');
    return drugInteractions.find(
      (i) => (i.drugA.toLowerCase() === drugA.toLowerCase() && i.drugB.toLowerCase() === drugB.toLowerCase()) ||
             (i.drugA.toLowerCase() === drugB.toLowerCase() && i.drugB.toLowerCase() === drugA.toLowerCase())
    );
  },
  async searchLibrary(query, filters) {
    await delay(300);
    const { libraryResources } = await import('../data/libraryData');
    let results = libraryResources;
    if (query) results = results.filter((r) => r.title.toLowerCase().includes(query.toLowerCase()) || r.category.toLowerCase().includes(query.toLowerCase()));
    if (filters?.category && filters.category !== 'All') results = results.filter((r) => r.category === filters.category);
    if (filters?.type && filters.type !== 'All') results = results.filter((r) => r.type === filters.type);
    return results;
  },
  async getQuiz(subject) {
    await delay(300);
    const { quizQuestions } = await import('../data/quizData');
    return quizQuestions[subject] || [];
  },
  async getTutorResponse(query) {
    await delay(800);
    const { tutorResponses } = await import('../data/tutorResponses');
    const key = Object.keys(tutorResponses).find((k) => query.toLowerCase().includes(k));
    return tutorResponses[key] || tutorResponses['default'];
  },
};

export default mockApi;
