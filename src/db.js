// Simulated Firebase / Firestore Layer with LocalStorage Persistence
// This enables a fully functional, zero-setup developer experience out-of-the-box.
// Users can easily swap this mock state logic for real Firebase SDK calls.

const STORAGE_KEYS = {
    PROFILE: 'linguamaster_profile',
    INTERVIEWS: 'linguamaster_interviews',
    WRITINGS: 'linguamaster_writings',
    PROGRESS: 'linguamaster_progress',
    FIREBASE_CONFIG: 'linguamaster_fbconfig',
    GEMINI_KEY: 'linguamaster_geminikey'
};

const DEFAULT_PROFILE = {
    name: "Rahul",
    level: "B2",
    targetScore: "8.0",
    goals: "IELTS Academic & Tech Job Interviews",
    weakAreas: [
        "Speaking fluency under pressure & hesitation",
        "Advanced collocations",
        "Writing coherence & complex sentence structures",
        "Indian MTI (/θ/, /ð/ sound friction)"
    ],
    currentBand: 7.0,
    timeCommitment: "45-60 mins/day"
};

const DEFAULT_PROGRESS = {
    dailyStreak: 5,
    totalHours: 12.5,
    accuracyTrend: [70, 72, 75, 78, 82],
    timelineScores: [6.5, 6.5, 7.0, 7.0, 7.5]
};

const DEFAULT_INTERVIEWS = [
    {
        id: "int_001",
        date: "2026-06-28",
        type: "IELTS Speaking Part 2",
        topic: "Technology in Productivity",
        score: 6.5,
        transcript: "Um... the technology that has improved my productivity is... Notion... I use it almost every day, maybe 4-5 hours... When I first started... I felt a little overwhelmed.",
        feedback: {
            fluency: 6.5,
            vocabulary: 7.0,
            grammar: 6.5,
            pronunciation: 6.0,
            overall: 6.5,
            strengths: "Logical content flow, suitable device references.",
            weaknesses: "High frequency of fillers ('um', 'basically') indicating significant hesitations under timing constraints.",
            suggestion: "Slow down your delivery by 10% and replace vocal fillers with conscious pauses."
        }
    },
    {
        id: "int_002",
        date: "2026-07-01",
        type: "Job Interview Mock",
        topic: "Engineering Team Collaboration",
        score: 7.0,
        transcript: "In my last team, we had a major disagreement about using SQL vs NoSQL. I set up a comparative test to gather objective data, which resolved the issue.",
        feedback: {
            fluency: 7.0,
            vocabulary: 7.5,
            grammar: 7.0,
            pronunciation: 6.5,
            overall: 7.0,
            strengths: "Structured STAR response format, proactive conflict resolution vocabulary.",
            weaknesses: "Minor MTI sound substitution on select plosives, slight flat cadence.",
            suggestion: "Focus on pitch variance; practice highlighting transition words like 'However' and 'Consequently'."
        }
    }
];

const DEFAULT_WRITINGS = [
    {
        id: "wr_001",
        date: "2026-06-25",
        taskType: "IELTS Task 2",
        topic: "Science Control (Govt vs Private)",
        originalText: "I partially agree with the statement that scientific research should be primarily carried out and controlled by governments rather than private companies. While governments have important role to play, completely excluding private sector may slow down innovation.",
        aiScore: 7.0,
        improvedText: "I partially subscribe to the view that scientific research should fall under government purview. While public bodies play a vital role, completely isolating private investment could curtail industrial advancement.",
        feedback: {
            ta: 7.0,
            cc: 7.0,
            lr: 7.5,
            gra: 6.5
        },
        errors: [
            "Missing article 'an' inside: 'have an important role to play'.",
            "Missing article 'the' inside: 'excluding the private sector'."
        ]
    }
];

export const database = {
    // Initialize fake db with default records if empty
    init: () => {
        if (!localStorage.getItem(STORAGE_KEYS.PROFILE)) {
            localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
        }
        if (!localStorage.getItem(STORAGE_KEYS.INTERVIEWS)) {
            localStorage.setItem(STORAGE_KEYS.INTERVIEWS, JSON.stringify(DEFAULT_INTERVIEWS));
        }
        if (!localStorage.getItem(STORAGE_KEYS.WRITINGS)) {
            localStorage.setItem(STORAGE_KEYS.WRITINGS, JSON.stringify(DEFAULT_WRITINGS));
        }
        if (!localStorage.getItem(STORAGE_KEYS.PROGRESS)) {
            localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(DEFAULT_PROGRESS));
        }
    },

    // Profile operations
    getProfile: () => {
        database.init();
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE));
    },

    saveProfile: (profileData) => {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profileData));
        return profileData;
    },

    // Interviews operations
    getInterviews: () => {
        database.init();
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.INTERVIEWS));
    },

    addInterview: (interview) => {
        const interviews = database.getInterviews();
        const newInterview = {
            ...interview,
            id: 'int_' + Math.random().toString(36).substr(2, 9),
            date: new Date().toISOString().split('T')[0]
        };
        interviews.unshift(newInterview);
        localStorage.setItem(STORAGE_KEYS.INTERVIEWS, JSON.stringify(interviews));

        // Add to progress metrics
        const progress = database.getProgress();
        progress.timelineScores.push(newInterview.score);
        if (progress.timelineScores.length > 8) progress.timelineScores.shift();

        // Auto recalculating profile level based on score trends
        const profile = database.getProfile();
        const latestAvg = parseFloat((interviews.slice(0, 3).reduce((acc, curr) => acc + curr.score, 0) / Math.min(interviews.length, 3)).toFixed(1));
        profile.currentBand = latestAvg;
        if (latestAvg >= 8.0) profile.level = 'C2';
        else if (latestAvg >= 7.5) profile.level = 'C1';
        else if (latestAvg >= 6.5) profile.level = 'B2';
        else profile.level = 'B1';

        database.saveProfile(profile);
        database.saveProgress(progress);

        return newInterview;
    },

    // Writings operations
    getWritings: () => {
        database.init();
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.WRITINGS));
    },

    addWriting: (writing) => {
        const writings = database.getWritings();
        const newWriting = {
            ...writing,
            id: 'wr_' + Math.random().toString(36).substr(2, 9),
            date: new Date().toISOString().split('T')[0]
        };
        writings.unshift(newWriting);
        localStorage.setItem(STORAGE_KEYS.WRITINGS, JSON.stringify(writings));

        // Increment hours and streak
        const progress = database.getProgress();
        progress.totalHours = parseFloat((progress.totalHours + 0.5).toFixed(1));
        database.saveProgress(progress);

        return newWriting;
    },

    // Progress metrics
    getProgress: () => {
        database.init();
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROGRESS));
    },

    saveProgress: (progress) => {
        localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
    },

    // Firebase configurations
    getFirebaseConfig: () => {
        const config = localStorage.getItem(STORAGE_KEYS.FIREBASE_CONFIG);
        return config ? JSON.parse(config) : null;
    },

    saveFirebaseConfig: (config) => {
        localStorage.setItem(STORAGE_KEYS.FIREBASE_CONFIG, JSON.stringify(config));
        return true;
    },

    // Gemini API Configurations
    getGeminiKey: () => {
        return localStorage.getItem(STORAGE_KEYS.GEMINI_KEY) || '';
    },

    saveGeminiKey: (key) => {
        localStorage.setItem(STORAGE_KEYS.GEMINI_KEY, key);
        return true;
    }
};
