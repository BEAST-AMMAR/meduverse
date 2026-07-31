import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const AppContext = createContext();

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

const initialProgress = {
  anatomy: 0, physiology: 0, pharmacology: 0, pathology: 0,
  microbiology: 0, biochemistry: 0, surgery: 0, medicine: 0,
};

export const AppProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  const [subjectScores, setSubjectScores] = useState(initialProgress);
  const [studyHours, setStudyHours] = useState(0);
  const [casesSolved, setCasesSolved] = useState(0);
  const [questionsAttempted, setQuestionsAttempted] = useState(0);
  const [masteredTopics, setMasteredTopics] = useState(0);
  const [weakAreas, setWeakAreas] = useState([]);
  
  const fetchProgress = useCallback(async () => {
    try {
      const data = await api.get('/progress');
      if (data) {
        if (data.subject_scores) setSubjectScores(data.subject_scores);
        if (data.study_hours) setStudyHours(data.study_hours);
        if (data.cases_solved) setCasesSolved(data.cases_solved);
        if (data.questions_attempted) setQuestionsAttempted(data.questions_attempted);
        if (data.mastered_topics) setMasteredTopics(data.mastered_topics);
      }
    } catch (err) {
      console.error("Failed to fetch progress:", err);
    }
  }, []);

  const fetchWeakAreas = useCallback(async () => {
    try {
      const areas = await api.get('/progress/weak-areas');
      setWeakAreas(areas || []);
    } catch (err) {
      console.error("Failed to fetch weak areas:", err);
    }
  }, []);

  // Refetch data when user authenticates
  useEffect(() => {
    if (isAuthenticated) {
      fetchProgress();
      fetchWeakAreas();
    }
  }, [isAuthenticated, fetchProgress, fetchWeakAreas]);

  const averageScore = useMemo(() => {
    const vals = Object.values(subjectScores);
    if (vals.length === 0) return 0;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [subjectScores]);

  const value = useMemo(() => ({
    subjectScores, 
    studyHours, 
    casesSolved, 
    questionsAttempted, 
    masteredTopics,
    weakAreas, 
    averageScore,
    refreshProgress: fetchProgress
  }), [subjectScores, studyHours, casesSolved, questionsAttempted, masteredTopics, weakAreas, averageScore]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
