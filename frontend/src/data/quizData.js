export const quizQuestions = {
  anatomy: [
    { id: 1, type: 'mcq', question: 'Which muscle is the primary muscle of inspiration?', options: ['External intercostals', 'Diaphragm', 'Internal intercostals', 'Rectus abdominis'], correct: 1, explanation: 'The diaphragm is the primary muscle of respiration, innervated by the phrenic nerve (C3-C5).' },
    { id: 2, type: 'mcq', question: 'The Circle of Willis connects which arterial systems?', options: ['External and internal carotid', 'Internal carotid and vertebrobasilar', 'Subclavian and carotid', 'Aorta and subclavian'], correct: 1, explanation: 'The Circle of Willis connects the anterior (internal carotid) and posterior (vertebrobasilar) cerebral circulations.' },
    { id: 3, type: 'truefalse', question: 'The right recurrent laryngeal nerve loops around the subclavian artery.', correct: true, explanation: 'The right RLN loops around the right subclavian artery, while the left loops around the aortic arch.' },
    { id: 4, type: 'mcq', question: 'Which structure passes through the foramen magnum?', options: ['Spinal cord', 'Internal carotid artery', 'Vagus nerve', 'Middle meningeal artery'], correct: 0, explanation: 'The foramen magnum transmits the spinal cord/medulla junction, vertebral arteries, and spinal accessory nerves.' },
  ],
  pharmacology: [
    { id: 5, type: 'mcq', question: 'Which drug is a reversible acetylcholinesterase inhibitor used in Alzheimer\'s?', options: ['Atropine', 'Donepezil', 'Neostigmine', 'Scopolamine'], correct: 1, explanation: 'Donepezil is a centrally-acting reversible AChE inhibitor used in mild-moderate Alzheimer\'s disease.' },
    { id: 6, type: 'mcq', question: 'What is the mechanism of action of Omeprazole?', options: ['H2 receptor blockade', 'Irreversible H+/K+ ATPase inhibition', 'Prostaglandin analog', 'Antacid neutralization'], correct: 1, explanation: 'Omeprazole is a proton pump inhibitor that irreversibly blocks H+/K+ ATPase in parietal cells.' },
    { id: 7, type: 'truefalse', question: 'Metformin works by increasing insulin secretion from pancreatic beta cells.', correct: false, explanation: 'Metformin reduces hepatic glucose production and increases insulin sensitivity. It does NOT increase insulin secretion.' },
  ],
  pathology: [
    { id: 8, type: 'mcq', question: 'Reed-Sternberg cells are characteristic of which lymphoma?', options: ['Burkitt lymphoma', 'Hodgkin lymphoma', 'Follicular lymphoma', 'Mantle cell lymphoma'], correct: 1, explanation: 'Reed-Sternberg cells (owl-eye appearance) are the hallmark of classical Hodgkin lymphoma.' },
    { id: 9, type: 'mcq', question: 'Which type of necrosis is seen in TB?', options: ['Coagulative', 'Liquefactive', 'Caseous', 'Fat'], correct: 2, explanation: 'Caseous (cheese-like) necrosis is characteristic of tuberculosis and other granulomatous diseases.' },
    { id: 10, type: 'truefalse', question: 'Apoptosis triggers an inflammatory response.', correct: false, explanation: 'Apoptosis is programmed cell death WITHOUT inflammation, unlike necrosis which triggers inflammation.' },
  ],
  physiology: [
    { id: 11, type: 'mcq', question: 'Where is ADH primarily produced?', options: ['Anterior pituitary', 'Hypothalamus', 'Posterior pituitary', 'Adrenal cortex'], correct: 1, explanation: 'ADH is produced in the supraoptic nucleus of the hypothalamus and released from the posterior pituitary.' },
    { id: 12, type: 'mcq', question: 'What is the normal resting membrane potential of a neuron?', options: ['-40 mV', '-70 mV', '-90 mV', '0 mV'], correct: 1, explanation: 'The resting membrane potential of a typical neuron is approximately -70 mV.' },
  ],
};

export const subjects = ['anatomy', 'pharmacology', 'pathology', 'physiology'];
