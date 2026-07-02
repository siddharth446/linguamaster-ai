export const initialProfile = {
    name: "Rahul",
    level: "B2",
    targetScore: "8.0",
    goals: "IELTS Academic & Tech Job Interviews",
    weaknesses: [
        "Speaking fluency under pressure & hesitation",
        "Advanced vocabulary & collocation range",
        "Writing coherence & complex syntax structures",
        "MTI (th, v/w sounds, flat intonation)"
    ],
    timeCommitment: "45-60 mins/day",
    progress: 68
};

export const vocabularyCards = [
    {
        id: 1,
        word: "Pragmatic",
        type: "Adjective",
        ipa: "/præɡˈmæt.ɪk/",
        meaning: "Solving problems in a sensible way that suits the conditions that really exist, rather than using theoretical ideas.",
        collocations: "pragmatic approach, pragmatic solution, highly pragmatic",
        example: "We need a pragmatic approach to public health rather than ideological debates."
    },
    {
        id: 2,
        word: "Ubiquitous",
        type: "Adjective",
        ipa: "/juːˈbɪk.wɪ.təs/",
        meaning: "Seeming to be in all places at the same time; completely common or widespread.",
        collocations: "ubiquitous presence, become ubiquitous, ubiquitous influence",
        example: "Mobile phones, once a luxury, have now become ubiquitous in daily life."
    },
    {
        id: 3,
        word: "Anachronism",
        type: "Noun",
        ipa: "/əˈnæk.rə.nɪ.zəm/",
        meaning: "Someone or something placed in the wrong historical period, or something that is old-fashioned.",
        collocations: "historical anachronism, structural anachronism",
        example: "In a fully digital industry, manual logging systems are a costly anachronism."
    },
    {
        id: 4,
        word: "To Alleviate",
        type: "Verb (Academic)",
        ipa: "/əˈliː.vi.eɪt/",
        meaning: "To make something bad (such as pain, stress, or poverty) less severe or more bearable.",
        collocations: "alleviate suffering, alleviate poverty, alleviate traffic congestion",
        example: "The government implemented new policies to alleviate housing shortages in urban corridors."
    },
    {
        id: 5,
        word: "Capricious",
        type: "Adjective",
        ipa: "/kəˈprɪʃ.əs/",
        meaning: "Likely to change suddenly, unexpectedly, or without logical reason (often behavior or weather).",
        collocations: "capricious weather, capricious behavior, capricious market",
        example: "The administration's capricious regulations frustrated developers aiming for stable project lifecycles."
    }
];

export const grammarRules = [
    {
        title: "The Definite Article 'The'",
        error: "Indian speakers often omission articles (e.g. *'I am engineer in IT company'* or *'excluding private sector'*).",
        explanation: "Countable singular nouns MUST have an article ('a', 'an', or 'the'). Use 'the' when referencing a specific group, system, or previously mentioned entity.",
        fix: "Wrong: *'Government should fund science.'* \nCorrect: *'The government should fund scientific research.'*"
    },
    {
        title: "Continuous vs. Simple Present",
        error: "Using continuous tense for state verbs (e.g., *'I am knowing this code'* or *'She is loving coffee'*).",
        explanation: "Verbs of perception, knowledge, or permanent emotion (know, believe, belong, love, remember) are state verbs and are rarely used in the continuous (-ing) form.",
        fix: "Wrong: *'I am holding a master's degree.'* \nCorrect: *'I hold a master's degree.'*"
    },
    {
        title: "Subject-Verb Agreement with 'Staff/Faculty'",
        error: "Treating collective workforce nouns incorrectly or using plural endings awkwardly.",
        explanation: "'Staff' and 'faculty' represent aggregate items. Depending on regional standards, treat them consistently and use precise action verbs.",
        fix: "Wrong: *'The company staffs are working hard.'* \nCorrect: *'The company's staff are working hard' or 'The staff is working hard.'*"
    }
];

export const grammarQuiz = [
    {
        id: 1,
        question: "Complete the sentence: 'Recent studies show that ___ private sector drives rapid commercialization.'",
        options: ["a", "an", "the", "No article needed"],
        answer: "the",
        explanation: "'Private sector' is a specific, singular, defined sector of the economy requiring 'the'."
    },
    {
        id: 2,
        question: "Which of the following sentences represents correct state verb usage?",
        options: [
            "I am understanding the complex algorithms.",
            "I understand the complex algorithms.",
            "I have been understanding the complex algorithms.",
            "I am always understanding complex algorithms."
        ],
        answer: "I understand the complex algorithms.",
        explanation: "'Understand' is a state verb expressing a cognitive condition and must be in the simple tense."
    },
    {
        id: 3,
        question: "Identify the correct version of subject-verb agreement:",
        options: [
            "The government have an important role to play.",
            "The governments has important roles to play.",
            "The government has an important role to play.",
            "Government has important role to play."
        ],
        answer: "The government has an important role to play.",
        explanation: "Singular subject 'The government' + singular verb 'has' + correct indefinite article 'an'."
    }
];

export const MTI_Guide = [
    {
        sound: "/θ/ (Unvoiced TH)",
        commonError: "Pronouncing it as a hard soft-D '/d/' or /t/ (e.g., *'tink'* instead of *'think'*, *'tousand'* instead of *'thousand'*).",
        tip: "Mouth Position: Place the tip of your tongue very lightly between your top and bottom front teeth. Blow air through the gap without making a sound in your vocal chords. Keep it clean.",
        practice: "Words: Think, Theory, Thorough, Method, Wealth."
    },
    {
        sound: "/ð/ (Voiced TH)",
        commonError: "Pronouncing it as a hard 'd' or 'dh' sound (e.g., *'dem'* instead of *'them'*, *'dis'* instead of *'this'*).",
        tip: "Mouth Position: Place your tongue in the same 'sandwich' position between your teeth. This time, add voice (vibrate your vocal chords). It should feel like a soft buzzer.",
        practice: "Words: This, The, Their, Although, Breathe."
    },
    {
        sound: "/w/ vs /v/",
        commonError: "Mixing the two (e.g. *'very'* pronounced with lip-rounding, or *'work'* pronounced with teeth-on-lip).",
        tip: "For /w/ (work, wide): Round your lips like making an 'O' shape (kissing shape) without touching them to your teeth. For /v/ (very, value): Place your top front teeth gently on your bottom lip and blow air with sound.",
        practice: "Contrast: Vary vs Wary, Vest vs West, Vine vs Wine."
    }
];

export const ieltsModelEssay = {
    prompt: "Some people believe that scientific research should be carried out and controlled by governments rather than private companies. To what extent do you agree or disagree?",
    band: "9.0 Model Answer",
    feedback: "This answer features perfect structural development, lexical items like 'bureaucratic paralysis', 'unfettered exploration', and varied complex syntactical clauses (conditionals, passive voice, noun clauses).",
    content: `It is increasingly debated whether scientific research should be strictly regulated and funded by state mechanisms or delegated to the private enterprise. While state control provides the ethical safeguards necessary to protect public welfare, I believe that a collaborative model encompassing both state oversight and private efficacy is optimal for rapid scientific evolution.

Primarily, state-funded research serves as a vital safeguard against commercial exploitation. Governments are uniquely positioned to direct scientific capital toward unprofitable yet critical areas, such as climate mitigation or vaccine development for rare diseases. In contrast, private entities operate under fiduciary duties to maximize short-term share price value, which often disincentivizes long-term foundational science. For instance, key innovations like the Internet and genomic sequencing originated from public research grants before being commercialized. Moreover, governmental agencies maintain public transparency, preventing companies from patenting crucial discoveries and hoarding proprietary information, which stifles international peer collaboration.

However, the private sector possesses distinct advantages in terms of implementation agility and financial backing. Bureaucratic paralysis in government agencies frequently stalls breakthroughs, whereas venture-backed startups and multinational corporations like SpaceX or DeepMind operate with unmatched velocity. By incentivizing research through intellectual property protections, governments can channel private investment into applied science, accelerating the route to market. The swift creation of mRNA vaccines during the COVID-19 pandemic encapsulates the synergy of public funding alongside private logistics.

In conclusion, although state control is crucial for basic research and ethical parameters, restricting research to public channels would be an administrative bottleneck. A symbiotic model, wherein state agencies fund fundamentals and enforce transparency while private capital drives application, ensures both societal accountability and technological velocity.`
};

export const interviewerScenarios = {
    recruiter: {
        name: "Dr. Sarah Sterling (IELTS Examiner / Tech Hiring Manager)",
        avatar: "👩‍💼",
        intro: "Hello, Rahul. I will be evaluating your language capabilities. Please tell me about yourself and outline why you wish to pursue academic study or professional employment abroad at this stage in your career.",
        questions: [
            "Interesting. What specific research or technical projects have you spearheaded recently that reflect your problem-solving capabilities?",
            "I see. Let's discuss collaboration. How do you handle deep disagreements within a multicultural technical team?",
            "Finally, how do you see the role of ethics evolving in artificial intelligence or software systems over the next decade?"
        ]
    },
    friend: {
        name: "Alex (Native English Peer / Casual Chat)",
        avatar: "🧑‍💻",
        intro: "Hey Rahul! Welcome to the group. We are discussing our favourite workspace tools and strategies. What tool helps you organize your daily work processes, and why do you find it so useful?",
        questions: [
            "Oh cool, I've heard about Notion! How does it compare to other tools you've tried, like Trello or Evernote?",
            "Nice. By the way, how do you manage to stay focused throughout the day when working online? I struggle big time with distraction."
        ]
    }
};
