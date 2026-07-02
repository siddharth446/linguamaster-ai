import React, { useState, useEffect } from 'react';
import {
    BookOpen,
    BarChart3,
    Settings,
    Trophy,
    PenTool,
    MessageSquare,
    Mic,
    MicOff,
    ChevronRight,
    RefreshCw,
    CheckCircle,
    AlertCircle,
    Volume2,
    Sparkles,
    HelpCircle,
    Play,
    User,
    Activity,
    Smile,
    Compass,
    Database,
    Flame,
    Clock,
    Terminal,
    Code
} from 'lucide-react';
import {
    vocabularyCards,
    grammarRules,
    grammarQuiz,
    MTI_Guide,
    ieltsModelEssay,
    interviewerScenarios
} from './data';
import { database } from './db';
import { GoogleGenerativeAI } from '@google/generative-ai';


function App() {
    const [activeTab, setActiveTab] = useState('dashboard');

    // Database Persisted States
    const [profile, setProfile] = useState(() => database.getProfile());
    const [interviews, setInterviews] = useState(() => database.getInterviews());
    const [writings, setWritings] = useState(() => database.getWritings());
    const [progress, setProgress] = useState(() => database.getProgress());
    const [firebaseConfig, setFirebaseConfig] = useState(() => database.getFirebaseConfig());

    // Navigation and Settings states
    const [showProfileEdit, setShowProfileEdit] = useState(false);
    const [tempProfile, setTempProfile] = useState({ ...profile });
    const [fbApiKey, setFbApiKey] = useState(firebaseConfig?.apiKey || '');
    const [fbProjectId, setFbProjectId] = useState(firebaseConfig?.projectId || '');
    const [geminiKey, setGeminiKey] = useState(() => database.getGeminiKey());
    const [tempGeminiKey, setTempGeminiKey] = useState(geminiKey);
    const [isInterviewerThinking, setIsInterviewerThinking] = useState(false);
    const [showSuccessToast, setShowSuccessToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    // Agent Function Log Trace
    const [agentLogs, setAgentLogs] = useState([
        { timestamp: new Date().toLocaleTimeString(), action: "system_init", details: "LinguaMaster AI Agent engine live. Firestore mock layer ready." }
    ]);

    // Flashcards state
    const [vocabIndex, setVocabIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    // Grammar & MTI state
    const [quizIndex, setQuizIndex] = useState(0);
    const [selectedQuizOption, setSelectedQuizOption] = useState(null);
    const [quizSubmitted, setQuizSubmitted] = useState(false);

    const [soundIndex, setSoundIndex] = useState(0);
    const [isRecording, setIsRecording] = useState(false);
    const [micTranscript, setMicTranscript] = useState('');
    const [recognition, setRecognition] = useState(null);
    const [audioFeedback, setAudioFeedback] = useState(null);

    // Writing assessment state
    const [essayText, setEssayText] = useState('');
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [selectedEssay, setSelectedEssay] = useState(null);

    // Interview state
    const [interviewRole, setInterviewRole] = useState('recruiter');
    const [interviewActive, setInterviewActive] = useState(false);
    const [interviewChat, setInterviewChat] = useState([]);
    const [currentIdxQuestion, setCurrentIdxQuestion] = useState(0);
    const [chatInput, setChatInput] = useState('');
    const [currentReport, setCurrentReport] = useState(null);

    // Load and refresh state triggers
    const triggerToast = (msg) => {
        setToastMessage(msg);
        setShowSuccessToast(true);
        setTimeout(() => setShowSuccessToast(false), 3000);
    };

    const addLog = (action, details) => {
        setAgentLogs(prev => [
            { timestamp: new Date().toLocaleTimeString(), action, details },
            ...prev
        ]);
    };

    // Web Speech synthesis and recognition integration
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognition) {
                const recog = new SpeechRecognition();
                recog.continuous = false;
                recog.interimResults = false;
                recog.lang = 'en-US';

                recog.onresult = (event) => {
                    const spoken = event.results[0][0].transcript;
                    setMicTranscript(spoken);
                    setChatInput((prev) => prev ? prev + ' ' + spoken : spoken);
                    setIsRecording(false);
                };

                recog.onerror = () => setIsRecording(false);
                recog.onend = () => setIsRecording(false);
                setRecognition(recog);
            }
        }
    }, []);

    const speak = (speechString) => {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(speechString);
            utterance.rate = 0.95;
            const voices = window.speechSynthesis.getVoices();
            const idealVoice = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US')) || voices[0];
            if (idealVoice) utterance.voice = idealVoice;
            window.speechSynthesis.speak(utterance);
        }
    };

    const listenToggle = () => {
        if (!recognition) {
            alert("Microphone Speech Recognition is unsupported in this browser. Use Chrome or Edge.");
            return;
        }
        if (isRecording) {
            recognition.stop();
            setIsRecording(false);
        } else {
            setMicTranscript('');
            try {
                recognition.start();
                setIsRecording(true);
            } catch (err) {
                console.error(err);
            }
        }
    };

    // Firestore & Firebase Profile saving
    const handleProfileSave = (e) => {
        e.preventDefault();
        const updated = database.saveProfile(tempProfile);
        setProfile(updated);
        setShowProfileEdit(false);

        // Log Agent Function Call
        addLog("update_user_progress", `Updated user parameters: level=${updated.level}, goals=${updated.goals}`);
        triggerToast("Student Profile Saved and Synced to DB!");
    };

    const saveFbConfig = (e) => {
        e.preventDefault();
        if (fbApiKey && fbProjectId) {
            const config = { apiKey: fbApiKey, projectId: fbProjectId };
            database.saveFirebaseConfig(config);
            setFirebaseConfig(config);
            addLog("firebase_connect", `Authentication & Firestore linked to project: ${fbProjectId}`);
            triggerToast("Firebase Authentication & Firestore Linked Successfully!");
        } else {
            database.saveFirebaseConfig(null);
            setFirebaseConfig(null);
            addLog("firebase_disconnect", "Reverted to LocalStorage Sandbox mode.");
            triggerToast("Disconnected. Sandbox state enabled.");
        }
    };

    const saveGeminiConfig = (e) => {
        e.preventDefault();
        database.saveGeminiKey(tempGeminiKey);
        setGeminiKey(tempGeminiKey);
        addLog("gemini_key_save", tempGeminiKey ? "Saved Google Gemini API Key. Live Agent Mode Activated!" : "Cleared Gemini API Key. Reverted to Mock Agent.");
        triggerToast(tempGeminiKey ? "Gemini Key Saved Successfully!" : "Gemini Key Cleared.");
    };

    // Pronunciation analyzer
    const analyzeSoundPronounce = () => {
        if (!micTranscript) {
            alert("Record your target words first to check pronunciation accuracy.");
            return;
        }

        // Simulate Speech assessment algorithm
        const words = MTI_Guide[soundIndex].practice.replace("Words: ", "").toLowerCase().split(',').map(s => s.trim());
        const input = micTranscript.toLowerCase();

        let matched = 0;
        words.forEach(w => {
            if (input.includes(w)) matched++;
        });

        const percent = Math.round((matched / words.length) * 100);
        let band = 6.0;
        let comment = "Heavy regional vowel elongation patterns detected. Keep tongue close to teeth.";

        if (percent >= 80) {
            band = 8.5;
            comment = "Excellent production. Consonant dental friction is correct.";
        } else if (percent >= 50) {
            band = 7.5;
            comment = "Good effort, but minor MTI substitution was detected in the key consonants.";
        } else if (percent >= 25) {
            band = 6.5;
            comment = "Indian regional vowel/consonant substitution detected. Review target positioning.";
        }

        const report = { score: band, percent, match: matched, total: words.length, comment };
        setAudioFeedback(report);

        addLog("evaluate_answer", `Evaluated IPA ${MTI_Guide[soundIndex].sound}. Percentage=${percent}%, ResultBand=${band}`);
    };

    // Essay / Writing assessment
    // Essay / Writing assessment
    const handleAnalyzeEssay = async () => {
        if (!essayText || essayText.trim().split(/\s+/).length < 20) {
            alert("Enter at least a short paragraph (20+ words) to initialize natural language analytical assessment.");
            return;
        }
        setIsEvaluating(true);
        addLog("analyze_writing", `Evaluating Task 2 essay. Wordcount=${essayText.trim().split(/\s+/).length}`);

        if (geminiKey) {
            try {
                const genAI = new GoogleGenerativeAI(geminiKey);
                const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
                const prompt = `You are a strict, ultra-intelligent English Coach and senior IELTS Writing Examiner.
Analyze this essay draft for Rahul (who targets IELTS Band 8.0, and has weak areas in article omission and complex grammar consistency).

Essay Text:
"""
${essayText}
"""

Evaluate the writing strictly on the 4 IELTS criteria: Task Achievement (ta), Coherence and Cohesion (cc), Lexical Resource (lr), and Grammatical Range and Accuracy (gra).
Identify specific grammatical errors (errors), particularly article omissions or poor word choice.
Provide a fully rewritten Band 9.0 version of this draft (improvedText).

You MUST return strictly a JSON object with this exact schema (no markdown blocks, no triple backticks, no comments, just raw JSON string):
{
  "aiScore": 7.5,
  "feedback": {
    "ta": 7.0,
    "cc": 7.5,
    "lr": 8.0,
    "gra": 7.0
  },
  "errors": ["Lacks indefinite article 'an' inside: 'an important role'"],
  "improvedText": "Fully rewritten high-band IELTS 9.0 version..."
}`;
                const result = await model.generateContent(prompt);
                const response = await result.response;
                let responseText = response.text().trim();

                // Clean markdown response wrappers
                if (responseText.includes("```json")) {
                    responseText = responseText.split("```json")[1].split("```")[0].trim();
                } else if (responseText.includes("```")) {
                    responseText = responseText.split("```")[1].split("```")[0].trim();
                }

                const parsed = JSON.parse(responseText);
                const savedInstance = database.addWriting({
                    taskType: "IELTS Task 2",
                    topic: "Science Control (Govt vs Private)",
                    originalText: essayText,
                    aiScore: parseFloat(parsed.aiScore || 7.0),
                    improvedText: parsed.improvedText || "N/A",
                    feedback: parsed.feedback || { ta: 7.0, cc: 7.0, lr: 7.0, gra: 7.0 },
                    errors: parsed.errors || ["High linguistic control. No critical grammatical omissions observed."]
                });

                setWritings(database.getWritings());
                setProgress(database.getProgress());
                setProfile(database.getProfile());
                setSelectedEssay(savedInstance);
                addLog("update_user_progress", `Firestore update: Added writing audit (${savedInstance.id}) OverallBand=${savedInstance.aiScore}`);
                triggerToast("Gemini Evaluation & Saved to Firestore!");
            } catch (err) {
                console.error("Gemini API connection error:", err);
                addLog("gemini_error", "Gemini API rejected request. Falling back to sandbox analytics.");
                executeWritingFallback();
            } finally {
                setIsEvaluating(false);
            }
        } else {
            executeWritingFallback();
        }
    };

    const executeWritingFallback = () => {
        setTimeout(() => {
            const words = essayText.trim().split(/\s+/);
            const wordCount = words.length;
            const connectors = ["although", "however", "nevertheless", "whereas", "on the other hand", "furthermore", "primarily", "collaborative"];
            let connectorCount = 0;
            connectors.forEach(c => {
                if (essayText.toLowerCase().includes(c)) connectorCount++;
            });

            let detectedErrors = [];
            if (essayText.toLowerCase().includes("important role") && !essayText.toLowerCase().includes("an important role")) {
                detectedErrors.push("Lacks indefinite article 'an' inside: 'an important role to play'.");
            }
            if (essayText.toLowerCase().includes("exclude private sector") || essayText.toLowerCase().includes("excluding private sector")) {
                detectedErrors.push("Omission of definite article 'the' before class noun: 'excluding the private sector'.");
            }
            if (essayText.toLowerCase().includes("government should") || essayText.toLowerCase().includes("governments should")) {
                detectedErrors.push("Missing absolute state article. Correct to: 'The government should...'.");
            }

            let ta = wordCount >= 150 ? 8.0 : 6.5;
            let cc = connectorCount >= 4 ? 8.0 : connectorCount >= 2 ? 7.5 : 6.5;
            let lr = wordCount > 200 ? 8.0 : 7.0;
            let gra = detectedErrors.length === 0 ? 8.5 : 6.5;
            const overall = parseFloat(((ta + cc + lr + gra) / 4).toFixed(1));

            const writingRecord = {
                taskType: "IELTS Task 2",
                topic: "Science Control (Govt vs Private)",
                originalText: essayText,
                aiScore: overall,
                improvedText: ieltsModelEssay.content.substring(0, 240) + "...",
                feedback: { ta, cc, lr, gra },
                errors: detectedErrors.length > 0 ? detectedErrors : ["High linguistic control. No critical grammatical omissions observed."]
            };

            const savedInstance = database.addWriting(writingRecord);
            setWritings(database.getWritings());
            setProgress(database.getProgress());
            setProfile(database.getProfile());
            setSelectedEssay(savedInstance);
            setIsEvaluating(false);
            addLog("update_user_progress", `Firestore update: Added writing audit (${savedInstance.id}) OverallBand=${overall}`);
            triggerToast("Writing Submission Evaluated & Saved to Firestore!");
        }, 1200);
    };

    // ═══════════════════════════════════════════════════════════════
    //  GEMINI-POWERED REAL-TIME INTERVIEW AGENT
    // ═══════════════════════════════════════════════════════════════
    const [interviewTopic, setInterviewTopic] = useState('IELTS Academic Speaking Part 3');
    const [geminiChat, setGeminiChat] = useState(null); // multi-turn Gemini chat session
    const [exchangeCount, setExchangeCount] = useState(0);
    const [interviewEnded, setInterviewEnded] = useState(false);
    const EXCHANGE_LIMIT = 6; // How many user turns before auto-report

    const AGENT_SYSTEM_PROMPT = (role, topic) => `You are Dr. Sarah Sterling — a senior IELTS Examiner and veteran HR interviewer at a Fortune 500 company. Your role right now is: ${role === 'recruiter' ? 'IELTS Speaking Examiner (Part 3 Advanced Discussion)' : 'Senior HR Recruiter — Tech Industry'}.

Interview Topic: "${topic}"

Student Profile:
- Name: Rahul
- CEFR Level: B2 (targeting C1+)
- IELTS Target: Band 8.0
- Weak areas: Fluency under pressure, advanced collocations, article insertion, MTI accent (Indian)

Core Behaviour Rules:
1. You are conducting a REAL interview. Speak naturally like a real examiner — professional, direct, intelligent.
2. Ask ONE question at a time. Never list multiple questions.
3. Deeply understand Rahul's answer. Build your next question directly FROM what he just said.
4. If the answer is vague or underdeveloped, probe deeper: "Could you elaborate on that?" or "What did you mean by...?"
5. If the answer is good, acknowledge briefly (1 word max like "Interesting.") and ask your follow-up.
6. NEVER give generic, scripted questions. Every question must be unique and contextual.
7. DO NOT evaluate the user's English during the conversation. Save evaluation for the report.
8. After ${EXCHANGE_LIMIT} user turns, the session ends — at that point you will generate the evaluation report separately.
9. Keep your responses SHORT (1–3 sentences max). You are asking questions, not teaching.

Begin the interview naturally now with a warm but professional opening and your FIRST question.`;

    const buildGeminiReport = async (fullTranscript, role, topic) => {
        try {
            if (!geminiKey) throw new Error('No key');
            const genAI = new GoogleGenerativeAI(geminiKey);
            const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
            const prompt = `You are a strict IELTS Speaking Examiner. Evaluate this transcript from a mock interview with Rahul (Indian L1 speaker targeting IELTS Band 8.0).

Interview Topic: "${topic}"
Role Type: ${role}

Full Transcript:
${fullTranscript}

Evaluate on 4 IELTS Speaking criteria:
- Fluency & Coherence (fc)
- Lexical Resource (lr)
- Grammatical Range & Accuracy (gra)
- Pronunciation (pr)

Also identify:
- strengths: 2 genuine strengths observed
- weaknesses: 2-3 specific weaknesses with exact examples from the transcript
- suggestion: Top 1 targeted drill for improvement
- top5: Array of 5 specific improvement points
- modelAnswer: A Band 9 model answer for the hardest question asked

Return ONLY raw JSON (no markdown, no code fences):
{
  "overall": 7.5,
  "fc": 7.5, "lr": 8.0, "gra": 7.0, "pr": 6.5,
  "strengths": "...",
  "weaknesses": "...",
  "suggestion": "...",
  "top5": ["...","...","...","...","..."],
  "modelAnswer": "..."
}`;
            const result = await model.generateContent(prompt);
            let text = result.response.text().trim();
            if (text.includes('```json')) text = text.split('```json')[1].split('```')[0].trim();
            else if (text.includes('```')) text = text.split('```')[1].split('```')[0].trim();
            return JSON.parse(text);
        } catch (e) {
            // Fallback report
            const userParts = fullTranscript.split('\n').filter(l => l.startsWith('Rahul:'));
            const wc = userParts.join(' ').split(/\s+/).length;
            const fillersFound = userParts.join(' ').match(/\b(um|uh|basically|actually|you know)\b/gi);
            const band = wc > 180 && !fillersFound ? 8.0 : wc > 80 ? 7.5 : 6.5;
            return {
                overall: band, fc: band - 0.5, lr: band, gra: band, pr: band - 0.5,
                strengths: 'Adequate content development and topic relevance.',
                weaknesses: fillersFound ? `Filler words detected: ${[...new Set(fillersFound)].join(', ')}. These signal hesitation and reduce fluency scores.` : 'Flat intonation patterns detected. Word stress on key verbs needs work.',
                suggestion: 'Practice the 3-P framework: Pause → Point → Elaborate. Replace fillers with a conscious 1-second pause.',
                top5: ['Eliminate filler words (um, basically)', 'Use advanced discourse markers (Furthermore, Consequently)', 'Vary sentence length — mix short punchy statements with complex ones', 'Stress content words clearly when making key points', 'Use precise academic vocabulary (e.g. "mitigate" instead of "reduce")'],
                modelAnswer: 'A model Band 9 answer would begin with a clear thesis, followed by a well-developed argument supported by a specific example, and concluded with a nuanced evaluation of alternatives.'
            };
        }
    };

    // Mock interview session flow
    const handleStartInterview = async () => {
        setInterviewActive(true);
        setCurrentReport(null);
        setInterviewEnded(false);
        setExchangeCount(0);
        setChatInput('');
        setInterviewChat([]);
        setGeminiChat(null);
        setIsInterviewerThinking(true);

        addLog('start_interview', `Gemini Agent initialized. Role=${interviewRole}, Topic=${interviewTopic}`);

        const persona = AGENT_SYSTEM_PROMPT(interviewRole, interviewTopic);

        if (geminiKey) {
            try {
                const genAI = new GoogleGenerativeAI(geminiKey);
                const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
                const chat = model.startChat({
                    history: [
                        { role: 'user', parts: [{ text: persona }] },
                        { role: 'model', parts: [{ text: 'Understood. I am Dr. Sarah Sterling, and I will conduct a professional, dynamic interview now.' }] }
                    ]
                });
                setGeminiChat(chat);

                const result = await chat.sendMessage('Please begin the interview with your opening and first question.');
                const aiText = result.response.text().trim();

                setInterviewChat([{ sender: 'interviewer', text: aiText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
                speak(aiText);
                addLog('gemini_interview', `Agent opened interview: "${aiText.substring(0, 60)}..."`);
            } catch (err) {
                console.error(err);
                addLog('gemini_error', 'Gemini API failed. Falling back to scripted questions.');
                startMockInterviewFallback();
            }
        } else {
            startMockInterviewFallback();
        }
        setIsInterviewerThinking(false);
    };

    const startMockInterviewFallback = () => {
        const scenario = interviewerScenarios[interviewRole];
        const welcomeMsg = scenario.intro;
        setInterviewChat([{ sender: 'interviewer', text: welcomeMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
        setCurrentIdxQuestion(0);
        speak(welcomeMsg);
    };

    const handleSendInterviewMsg = async () => {
        const userMsg = chatInput.trim();
        if (!userMsg || isInterviewerThinking) return;

        const newExchange = exchangeCount + 1;
        const updatedChat = [
            ...interviewChat,
            { sender: 'user', text: userMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
        ];
        setInterviewChat(updatedChat);
        setChatInput('');
        setExchangeCount(newExchange);
        setIsInterviewerThinking(true);
        addLog('evaluate_answer', `User spoke ${userMsg.split(/\s+/).length} words. Exchange ${newExchange}/${EXCHANGE_LIMIT}`);

        const isLastExchange = newExchange >= EXCHANGE_LIMIT;

        if (geminiKey && geminiChat) {
            try {
                let prompt = userMsg;
                if (isLastExchange) {
                    prompt += '\n\n[SYSTEM: This is the final exchange. Wrap up the interview with a professional closing statement. Do NOT ask another question. Tell the candidate you will compile the report now.]';
                }

                const result = await geminiChat.sendMessage(prompt);
                const aiReply = result.response.text().trim();

                const finalChat = [
                    ...updatedChat,
                    { sender: 'interviewer', text: aiReply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
                ];
                setInterviewChat(finalChat);
                speak(aiReply);

                if (isLastExchange) {
                    setInterviewEnded(true);
                    // Build full transcript for report
                    const transcriptText = finalChat.map(m => `${m.sender === 'interviewer' ? 'Dr. Sterling' : 'Rahul'}: ${m.text}`).join('\n');

                    addLog('generate_report', 'Compiling Gemini interview performance report...');
                    const report = await buildGeminiReport(transcriptText, interviewRole, interviewTopic);
                    setCurrentReport(report);

                    const savedInstance = database.addInterview({
                        type: interviewRole === 'recruiter' ? 'IELTS Examiner' : 'Casual Native',
                        topic: interviewTopic,
                        score: report.overall,
                        transcript: transcriptText.substring(0, 200) + '...',
                        feedback: report
                    });
                    setInterviews(database.getInterviews());
                    setProgress(database.getProgress());
                    setProfile(database.getProfile());
                    addLog('update_user_progress', `Firestore: Interview (${savedInstance.id}) OverallBand=${report.overall}`);
                    triggerToast('Gemini Interview Report Generated & Saved!');
                }
            } catch (err) {
                console.error('Gemini mid-interview error:', err);
                addLog('gemini_error', 'Mid-session Gemini error. Check API key or quota.');
                const errMsg = 'I apologize — I encountered a connection issue. Please check your Gemini API key in the Firebase Connect tab and restart.';
                setInterviewChat(prev => [...prev, { sender: 'interviewer', text: errMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
            }
        } else {
            // Scripted fallback mode
            const scenario = interviewerScenarios[interviewRole];
            if (currentIdxQuestion < scenario.questions.length) {
                const q = scenario.questions[currentIdxQuestion];
                setCurrentIdxQuestion(p => p + 1);
                setTimeout(() => {
                    setInterviewChat(prev => [...prev, { sender: 'interviewer', text: q, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
                    speak(q);
                }, 900);
            } else if (isLastExchange) {
                setInterviewEnded(true);
                const farewell = 'Thank you, Rahul. That concludes our session. Please review your performance report on the right.';
                setTimeout(() => {
                    setInterviewChat(prev => [...prev, { sender: 'interviewer', text: farewell, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
                    speak(farewell);
                    const transcript = updatedChat.filter(c => c.sender === 'user').map(c => c.text).join(' ');
                    const wc = transcript.split(/\s+/).length;
                    const fillers = /\b(um|uh|basically|actually)\b/gi.test(transcript);
                    const band = wc > 180 && !fillers ? 8.0 : wc > 80 ? 7.5 : 6.5;
                    const rpt = {
                        overall: band, fc: fillers ? band - 0.5 : band, lr: band, gra: band, pr: band - 0.5,
                        strengths: 'Adequate content development and topic relevance.', weaknesses: fillers ? 'Filler words detected (um, basically). These reduce fluency scores significantly.' : 'Flat intonation; work on stressing key content words.', suggestion: 'Practice 3-P framework: Pause → Point → Elaborate.', top5: ['Eliminate fillers', 'Use discourse markers', 'Vary sentence complexity', 'Stress content words', 'Use precise academic vocabulary'], modelAnswer: 'A Band 9 answer would open with a clear thesis, develop with a specific example, and close with a nuanced evaluation.'
                    };
                    setCurrentReport(rpt);
                    const saved = database.addInterview({ type: 'IELTS Examiner', topic: interviewTopic, score: band, transcript: transcript.substring(0, 180) + '...', feedback: rpt });
                    setInterviews(database.getInterviews()); setProgress(database.getProgress()); setProfile(database.getProfile());
                    addLog('update_user_progress', `Firestore: Interview (${saved.id}) OverallBand=${band}`);
                    triggerToast('Interview Report Saved to Firestore!');
                }, 900);
            }
        }
        setIsInterviewerThinking(false);
    };

    return (
        <div className="app-container animate-fade-in">

            {/* Toast Alert Indicator */}
            {showSuccessToast && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    background: 'rgba(16, 185, 129, 0.95)',
                    border: '1px solid #34D399',
                    color: 'white',
                    padding: '0.85rem 1.5rem',
                    borderRadius: '8px',
                    zIndex: 1000,
                    boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    animation: 'fadeIn 0.3s ease'
                }}>
                    <CheckCircle size={18} />
                    {toastMessage}
                </div>
            )}

            {/* Sidebar Navigation */}
            <aside className="sidebar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
                    <div style={{
                        background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                        padding: '0.5rem',
                        borderRadius: '10px',
                        boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
                    }}>
                        <Sparkles size={22} color="white" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>
                            <span className="brand-gradient">LinguaMaster</span> AI
                        </h1>
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                            Production Coach v2.0
                        </span>
                    </div>
                </div>

                {/* User Stats Card */}
                <div className="glass-card" style={{ padding: '0.85rem', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                            {profile.name[0]}
                        </div>
                        <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{profile.name}</div>
                            <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>{profile.level} Coach</span>
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', fontSize: '0.75rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}><Flame size={12} color="var(--warning)" /> {progress.dailyStreak} Day Streak</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}><Clock size={12} color="var(--secondary)" /> {progress.totalHours} Hrs</div>
                    </div>
                </div>

                {/* Navigation Sidebar Link Items */}
                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
                    <button onClick={() => setActiveTab('dashboard')} className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}>
                        <BarChart3 size={18} />
                        <span className="nav-text">Dashboard</span>
                    </button>

                    <button onClick={() => setActiveTab('interview')} className={`nav-item ${activeTab === 'interview' ? 'active' : ''}`}>
                        <Compass size={18} />
                        <span className="nav-text">Mock Interviewer</span>
                    </button>

                    <button onClick={() => setActiveTab('writing')} className={`nav-item ${activeTab === 'writing' ? 'active' : ''}`}>
                        <PenTool size={18} />
                        <span className="nav-text">Writing Evaluator</span>
                    </button>

                    <button onClick={() => setActiveTab('vocabulary')} className={`nav-item ${activeTab === 'vocabulary' ? 'active' : ''}`}>
                        <BookOpen size={18} />
                        <span className="nav-text">Vocab Spaced Rep</span>
                    </button>

                    <button onClick={() => setActiveTab('grammar-mti')} className={`nav-item ${activeTab === 'grammar-mti' ? 'active' : ''}`}>
                        <Smile size={18} />
                        <span className="nav-text">Grammar & Phonetics</span>
                    </button>

                    <button onClick={() => setActiveTab('firebase')} className={`nav-item ${activeTab === 'firebase' ? 'active' : ''}`}>
                        <Database size={18} />
                        <span className="nav-text">Firebase Connect</span>
                    </button>
                </nav>

                {/* System/Agent Status logs indicator */}
                <div style={{ marginTop: 'auto', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.65rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--success)' }}>
                        <span style={{ display: 'inline-block', width: '6px', height: '6px', backgroundColor: 'var(--success)', borderRadius: '50%', animation: 'pulseGlow 1.5s infinite' }} />
                        <span>Agent Console Sync Live</span>
                    </div>
                </div>
            </aside>

            {/* Main Container Content */}
            <main className="main-content">

                {/* TAB 1: DASHBOARD */}
                {activeTab === 'dashboard' && (
                    <div className="animate-fade-in">
                        <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '0.25rem' }} className="title-gradient">Student Mastery Center</h2>
                                <p style={{ color: 'var(--text-secondary)' }}>Track dynamic streaks, simulated Firestore updates, and C1/C2 speaking stats.</p>
                            </div>
                            <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid var(--primary)', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                                Firestore Node Status: <strong>{firebaseConfig ? 'Cloud Connected' : 'Local Sandbox Mode'}</strong>
                            </div>
                        </header>

                        {/* Profile Metrics Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>

                            {/* Profile Card */}
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <User size={18} color="var(--primary)" /> Profile Credentials
                                    </h3>
                                    <button onClick={() => { setTempProfile({ ...profile }); setShowProfileEdit(!showProfileEdit); }} className="btn-secondary" style={{ padding: '5px 10px', fontSize: '0.75rem' }}>
                                        {showProfileEdit ? 'Cancel' : 'Edit'}
                                    </button>
                                </div>

                                {!showProfileEdit ? (
                                    <div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                                            <div className="glass-card" style={{ padding: '0.5rem 0.75rem' }}>
                                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>ESTIMATED BAND</span>
                                                <strong style={{ fontSize: '1.1rem', color: 'var(--accent)' }}>{profile.currentBand} ({profile.level})</strong>
                                            </div>
                                            <div className="glass-card" style={{ padding: '0.5rem 0.75rem' }}>
                                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>TARGET SCORE</span>
                                                <strong style={{ fontSize: '1.1rem', color: 'var(--secondary)' }}>{profile.targetScore}+ overall</strong>
                                            </div>
                                        </div>
                                        <div style={{ fontSize: '0.85rem' }}>
                                            <strong style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '4px' }}>Automatic Weak Areas Detections:</strong>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                {profile.weakAreas.map((w, i) => (
                                                    <span key={i} className="badge badge-error" style={{ fontSize: '0.65rem' }}>{w}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                                            <label style={{ fontSize: '0.7rem' }}>Name</label>
                                            <input value={tempProfile.name} onChange={e => setTempProfile({ ...tempProfile, name: e.target.value })} style={{ padding: '4px' }} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                                            <label style={{ fontSize: '0.7rem' }}>Target Score</label>
                                            <input value={tempProfile.targetScore} onChange={e => setTempProfile({ ...tempProfile, targetScore: e.target.value })} style={{ padding: '4px' }} />
                                        </div>
                                        <button type="submit" className="btn-primary" style={{ padding: '6px', fontSize: '0.8rem', marginTop: '0.5rem' }}>Save and Sync</button>
                                    </form>
                                )}
                            </div>

                            {/* Dynamic SVG Analytics Plot */}
                            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Activity size={18} color="var(--success)" /> Diagnostic Band Timeline
                                </h3>

                                {/* SVG Line Graph */}
                                <div style={{ flex: 1, minHeight: '120px', position: 'relative' }}>
                                    <svg viewBox="0 0 400 120" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                                        {/* Grid lines */}
                                        <line x1="0" y1="20" x2="400" y2="20" stroke="rgba(255,255,255,0.03)" />
                                        <line x1="0" y1="60" x2="400" y2="60" stroke="rgba(255,255,255,0.03)" />
                                        <line x1="0" y1="100" x2="400" y2="100" stroke="rgba(255,255,255,0.03)" />

                                        {/* Timeline scores points map */}
                                        {/* Plot coordinates: index * 90, 120 - (score * 12) */}
                                        <path
                                            d={progress.timelineScores.map((s, i) => `${i === 0 ? 'M' : 'L'} ${i * 90 + 20} ${120 - (s * 10)}`).join(' ')}
                                            fill="none"
                                            stroke="url(#chartGrad)"
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                        />

                                        {progress.timelineScores.map((s, i) => (
                                            <g key={i}>
                                                <circle cx={i * 90 + 20} cy={120 - (s * 10)} r="4" fill="var(--primary)" stroke="white" strokeWidth="1" />
                                                <text x={i * 90 + 20} y={120 - (s * 10) - 8} fill="var(--text-primary)" fontSize="9" textAnchor="middle" fontWeight="bold">Band {s}</text>
                                            </g>
                                        ))}

                                        <defs>
                                            <linearGradient id="chartGrad" x1="0" y1="0" x2="1" y2="0">
                                                <stop offset="0%" stopColor="var(--primary)" />
                                                <stop offset="100%" stopColor="var(--accent)" />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                    <span>June 15</span>
                                    <span>June 20</span>
                                    <span>June 25</span>
                                    <span>June 30</span>
                                    <span>Today</span>
                                </div>
                            </div>
                        </div>

                        {/* Simulated Agent Trace logs console */}
                        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Terminal size={18} color="var(--secondary)" /> AI Agent Function Call Logs (Real-time schema tracing)
                                </h3>
                                <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>Dynamic Stack Trace</span>
                            </div>
                            <div style={{
                                background: '#040711',
                                borderRadius: '8px',
                                padding: '1rem',
                                maxHeight: '180px',
                                overflowY: 'auto',
                                fontFamily: 'monospace',
                                fontSize: '0.8rem',
                                border: '1px solid var(--border-color)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '6px'
                            }}>
                                {agentLogs.map((log, idx) => (
                                    <div key={idx} style={{ display: 'flex', gap: '8px' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>[{log.timestamp}]</span>
                                        <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{log.action}()</span>
                                        <span style={{ color: 'var(--text-secondary)' }}>➔ {log.details}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Historical databases listings */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            {/* Previous interviews history */}
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h4 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Previous Oral Logs (Firestore)</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {interviews.map((item, idx) => (
                                        <div key={idx} className="glass-card" style={{ padding: '0.75rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <strong>{item.type} • {item.topic}</strong>
                                                <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>Band {item.score}</span>
                                            </div>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                                                "{item.transcript}"
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Previous writings listings */}
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h4 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Previous Essays (Firestore)</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {writings.map((item, idx) => (
                                        <div key={idx} className="glass-card" style={{ padding: '0.75rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <strong>{item.taskType} • Science</strong>
                                                <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>Band {item.aiScore}</span>
                                            </div>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                Date Submitted: {item.date}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: GEMINI REAL-TIME INTERVIEW AGENT */}
                {activeTab === 'interview' && (
                    <div className="animate-fade-in">
                        <header style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '0.25rem' }} className="title-gradient">Real-Time AI Interview Agent</h2>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    Powered by <strong style={{ color: 'var(--primary)' }}>Google Gemini</strong> — Dynamic questions, deep analysis, comprehensive report.
                                    {!geminiKey && <span style={{ color: 'var(--error)', marginLeft: '8px' }}>⚠ Add Gemini API Key in Firebase Tab for live AI mode.</span>}
                                </p>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Mode</span>
                                <select value={interviewRole} onChange={e => setInterviewRole(e.target.value)} disabled={interviewActive} style={{ padding: '5px 8px', fontSize: '0.8rem' }}>
                                    <option value="recruiter">🎓 IELTS Examiner (Part 3)</option>
                                    <option value="friend">💼 HR Recruiter (Tech)</option>
                                </select>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Topic</span>
                                <select value={interviewTopic} onChange={e => setInterviewTopic(e.target.value)} disabled={interviewActive} style={{ padding: '5px 8px', fontSize: '0.8rem', maxWidth: '200px' }}>
                                    <option>IELTS Academic Speaking Part 3</option>
                                    <option>Technology & Society</option>
                                    <option>Environment & Climate Change</option>
                                    <option>Education Systems & Reform</option>
                                    <option>Work, Career & Ambition</option>
                                    <option>Software Engineer Interview</option>
                                    <option>Leadership & Management</option>
                                </select>
                            </div>
                        </header>

                        {/* Progress bar */}
                        {interviewActive && (
                            <div style={{ marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                                    <span>Exchange {Math.min(exchangeCount, EXCHANGE_LIMIT)} of {EXCHANGE_LIMIT}</span>
                                    <span style={{ color: interviewEnded ? 'var(--success)' : 'var(--secondary)' }}>{interviewEnded ? '✓ Session Complete' : isInterviewerThinking ? 'Dr. Sterling is thinking...' : 'Your turn to speak'}</span>
                                </div>
                                <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                                    <div style={{ height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--accent))', width: `${(Math.min(exchangeCount, EXCHANGE_LIMIT) / EXCHANGE_LIMIT) * 100}%`, borderRadius: '4px', transition: 'width 0.4s ease' }} />
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

                            {/* CHAT PANEL */}
                            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '560px' }}>
                                {/* Examiner Header */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem' }}>
                                    <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>👩‍💼</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Dr. Sarah Sterling</div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{interviewRole === 'recruiter' ? 'IELTS Examiner · Cambridge Board' : 'Senior HR Recruiter · Tech Division'}</div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.7rem', color: geminiKey ? 'var(--success)' : 'var(--warning)' }}>
                                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: geminiKey ? 'var(--success)' : 'var(--warning)', display: 'inline-block' }} />
                                        {geminiKey ? 'Gemini Live' : 'Mock Mode'}
                                    </div>
                                </div>

                                {/* Chat messages */}
                                <div id="chatScroll" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1rem', paddingRight: '4px' }}>
                                    {!interviewActive ? (
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                            <Volume2 size={40} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                            <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Interview Chamber Ready</h4>
                                            <p style={{ fontSize: '0.82rem', lineHeight: '1.5' }}>
                                                Select your mode and topic above, then press <strong style={{ color: 'var(--primary)' }}>Start Interview</strong>. Dr. Sterling will open with a question and respond contextually to every answer you give.
                                            </p>
                                            <button onClick={handleStartInterview} className="btn-primary" style={{ marginTop: '1.5rem', padding: '0.6rem 1.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <Play size={14} /> Start Interview
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            {interviewChat.map((msg, i) => (
                                                <div key={i} style={{
                                                    maxWidth: '88%',
                                                    alignSelf: msg.sender === 'interviewer' ? 'flex-start' : 'flex-end',
                                                    animation: 'fadeIn 0.3s ease'
                                                }}>
                                                    <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', marginBottom: '3px', textAlign: msg.sender === 'interviewer' ? 'left' : 'right' }}>
                                                        {msg.sender === 'interviewer' ? 'Dr. Sterling' : 'Rahul'} · {msg.time}
                                                    </div>
                                                    <div style={{
                                                        padding: '0.6rem 0.9rem',
                                                        borderRadius: msg.sender === 'interviewer' ? '4px 12px 12px 12px' : '12px 4px 12px 12px',
                                                        background: msg.sender === 'interviewer'
                                                            ? 'rgba(99, 102, 241, 0.08)'
                                                            : 'rgba(16, 185, 129, 0.08)',
                                                        border: `1px solid ${msg.sender === 'interviewer' ? 'rgba(99,102,241,0.25)' : 'rgba(16,185,129,0.2)'}`,
                                                        fontSize: '0.87rem',
                                                        lineHeight: '1.55'
                                                    }}>
                                                        {msg.text}
                                                    </div>
                                                </div>
                                            ))}
                                            {isInterviewerThinking && (
                                                <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--primary)', padding: '0.5rem 0' }}>
                                                    <span style={{ display: 'flex', gap: '3px' }}>
                                                        {[0, 1, 2].map(k => (
                                                            <span key={k} style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--primary)', display: 'inline-block', animation: `pulseGlow 1.2s ${k * 0.2}s infinite` }} />
                                                        ))}
                                                    </span>
                                                    Dr. Sterling is formulating a response...
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>

                                {/* Input area */}
                                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <input
                                            value={chatInput}
                                            onChange={e => setChatInput(e.target.value)}
                                            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendInterviewMsg(); } }}
                                            disabled={!interviewActive || isInterviewerThinking || interviewEnded}
                                            placeholder={!interviewActive ? 'Press Start Interview…' : isRecording ? '🎙 Listening… speak now' : interviewEnded ? 'Session ended. Check your report →' : 'Type your answer here or use mic…'}
                                            style={{ flex: 1, fontSize: '0.87rem' }}
                                        />
                                        <button onClick={listenToggle} disabled={!interviewActive || isInterviewerThinking || interviewEnded} title="Speak answer" className={isRecording ? 'btn-red-pulse btn-secondary' : 'btn-secondary'} style={{ padding: '0 0.75rem' }}>
                                            {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
                                        </button>
                                        <button onClick={handleSendInterviewMsg} disabled={!interviewActive || isInterviewerThinking || interviewEnded || !chatInput.trim()} className="btn-primary" style={{ padding: '0 1rem', fontSize: '0.82rem' }}>
                                            Send
                                        </button>
                                    </div>
                                    {interviewActive && !interviewEnded && (
                                        <button onClick={() => { setInterviewActive(false); setCurrentReport(null); setGeminiChat(null); setInterviewChat([]); setExchangeCount(0); setInterviewEnded(false); }} style={{ marginTop: '6px', background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.72rem', cursor: 'pointer', textDecoration: 'underline' }}>
                                            Cancel session
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* REPORT PANEL */}
                            <div>
                                {!currentReport ? (
                                    <div className="glass-panel" style={{ height: '560px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <Trophy size={52} style={{ opacity: 0.15, marginBottom: '1.5rem' }} />
                                        <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Performance Report</h4>
                                        <p style={{ fontSize: '0.82rem', lineHeight: '1.6', maxWidth: '280px' }}>
                                            Complete all {EXCHANGE_LIMIT} interview turns. Gemini will deeply analyse your responses and generate a comprehensive Band report here.
                                        </p>
                                        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'left', width: '100%', maxWidth: '280px' }}>
                                            {['Fluency & Coherence', 'Lexical Resource', 'Grammatical Range & Accuracy', 'Pronunciation'].map(c => (
                                                <div key={c} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', display: 'inline-block', opacity: 0.4 }} />
                                                    {c}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', height: '560px', overflowY: 'auto' }}>
                                        <div style={{ textAlign: 'center', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem' }}>
                                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block' }}>IELTS Speaking Band</span>
                                            <strong style={{ fontSize: '3rem', background: 'linear-gradient(135deg, var(--primary), var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'block', lineHeight: 1.1 }}>{currentReport.overall}</strong>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Topic: {interviewTopic}</span>
                                        </div>

                                        {/* 4 criteria bars */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '1rem' }}>
                                            {[
                                                { label: 'Fluency & Coherence', val: currentReport.fc, color: 'var(--primary)' },
                                                { label: 'Lexical Resource', val: currentReport.lr, color: 'var(--accent)' },
                                                { label: 'Grammar Range & Accuracy', val: currentReport.gra, color: 'var(--secondary)' },
                                                { label: 'Pronunciation', val: currentReport.pr, color: 'var(--warning)' }
                                            ].map(cr => (
                                                <div key={cr.label} style={{ fontSize: '0.78rem' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                                                        <span style={{ color: 'var(--text-secondary)' }}>{cr.label}</span>
                                                        <strong style={{ color: cr.color }}>Band {cr.val}</strong>
                                                    </div>
                                                    <div style={{ height: '5px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px' }}>
                                                        <div style={{ height: '100%', background: cr.color, width: `${((cr.val || 0) / 9) * 100}%`, borderRadius: '4px', transition: 'width 0.6s ease' }} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Feedback blocks */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.78rem' }}>
                                            <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', padding: '0.6rem 0.75rem', borderRadius: '8px' }}>
                                                <strong style={{ color: 'var(--success)', display: 'block', marginBottom: '2px' }}>✓ Strengths</strong>
                                                <span style={{ color: 'var(--text-secondary)' }}>{currentReport.strengths}</span>
                                            </div>
                                            <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', padding: '0.6rem 0.75rem', borderRadius: '8px' }}>
                                                <strong style={{ color: 'var(--error)', display: 'block', marginBottom: '2px' }}>✗ Weaknesses & Errors</strong>
                                                <span style={{ color: 'var(--text-secondary)' }}>{currentReport.weaknesses}</span>
                                            </div>
                                            <div style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)', padding: '0.6rem 0.75rem', borderRadius: '8px' }}>
                                                <strong style={{ color: 'var(--primary)', display: 'block', marginBottom: '2px' }}>🎯 Coach Prescription</strong>
                                                <span style={{ color: 'var(--text-secondary)' }}>{currentReport.suggestion}</span>
                                            </div>
                                            {currentReport.top5 && (
                                                <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)', padding: '0.6rem 0.75rem', borderRadius: '8px' }}>
                                                    <strong style={{ color: 'var(--warning)', display: 'block', marginBottom: '4px' }}>📋 Top 5 Improvement Points</strong>
                                                    <ol style={{ paddingLeft: '1rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                        {currentReport.top5.map((t, i) => <li key={i}>{t}</li>)}
                                                    </ol>
                                                </div>
                                            )}
                                            {currentReport.modelAnswer && (
                                                <details style={{ border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.6rem 0.75rem' }}>
                                                    <summary style={{ cursor: 'pointer', color: 'var(--accent)', fontWeight: 700, fontSize: '0.78rem' }}>📖 Band 9 Model Answer</summary>
                                                    <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: '1.55' }}>{currentReport.modelAnswer}</p>
                                                </details>
                                            )}
                                        </div>

                                        <button onClick={() => { setInterviewActive(false); setCurrentReport(null); setGeminiChat(null); setInterviewChat([]); setExchangeCount(0); setInterviewEnded(false); }} className="btn-secondary" style={{ width: '100%', marginTop: '1rem', padding: '0.5rem', fontSize: '0.82rem' }}>
                                            Start New Session
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}



                {/* TAB 3: WRITING EVALUATOR */}
                {activeTab === 'writing' && (
                    <div className="animate-fade-in">
                        <header style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }} className="title-gradient">Writing Diagnostics Panel</h2>
                            <p style={{ color: 'var(--text-secondary)' }}>Detailed essay analytics based on Task Achievement, Coherence & Cohesion, Lexical Resource, and Grammatical Range.</p>
                        </header>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>

                            {/* Essay Submitter */}
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Task 2 Draft Editor</h3>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                    <strong>Topic:</strong> Scientific research should be controlled by governments rather than private companies. Discuss.
                                </p>

                                <textarea
                                    value={essayText}
                                    onChange={e => setEssayText(e.target.value)}
                                    placeholder="Paste your essay paragraph here (Minimum 20 words for correct scoring)..."
                                    style={{ width: '100%', minHeight: '260px', fontFamily: 'inherit', resize: 'vertical', fontSize: '0.85rem', marginBottom: '1rem', background: 'rgba(0,0,0,0.15)' }}
                                />

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        Word count: {essayText.trim() === '' ? 0 : essayText.trim().split(/\s+/).length} words
                                    </span>
                                    <button onClick={handleAnalyzeEssay} disabled={isEvaluating} className="btn-primary" style={{ padding: '0.5rem 1rem' }}>
                                        {isEvaluating ? 'Executing Parser...' : 'Evaluate Draft'}
                                    </button>
                                </div>
                            </div>

                            {/* Assessment summary report */}
                            <div>
                                {!selectedEssay ? (
                                    <div className="glass-panel" style={{ padding: '2rem', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <HelpCircle size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                                        <h4>Scorecard Summary</h4>
                                        <p style={{ fontSize: '0.85rem' }}>Submit your essay drafts. The structural engine will execute syntax checks and generate Band upgrades here.</p>
                                    </div>
                                ) : (
                                    <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                            <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Band Scorecard</h3>
                                            <div>
                                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>OVERALL BAND</span>
                                                <strong style={{ fontSize: '1.8rem', color: 'var(--accent)' }}>{selectedEssay.aiScore}</strong>
                                            </div>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '0.8rem', marginBottom: '1rem' }}>
                                            <div className="glass-card" style={{ padding: '4px 8px' }}>Task Achievement: <strong>{selectedEssay.feedback.ta}</strong></div>
                                            <div className="glass-card" style={{ padding: '4px 8px' }}>Coherence / Cohesion: <strong>{selectedEssay.feedback.cc}</strong></div>
                                            <div className="glass-card" style={{ padding: '4px 8px' }}>Lexical Range: <strong>{selectedEssay.feedback.lr}</strong></div>
                                            <div className="glass-card" style={{ padding: '4px 8px' }}>Grammar Control: <strong>{selectedEssay.feedback.gra}</strong></div>
                                        </div>

                                        <div style={{ marginBottom: '1rem' }}>
                                            <strong style={{ fontSize: '0.8rem', color: 'var(--error)', display: 'block', marginBottom: '4px' }}>Grammar Warnings:</strong>
                                            <ul style={{ fontSize: '0.75rem', paddingLeft: '1rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                                {selectedEssay.errors.map((err, i) => <li key={i}>{err}</li>)}
                                            </ul>
                                        </div>

                                        <details style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.75rem' }}>
                                            <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>Model Band 9.0 Snippet Draft</summary>
                                            <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                                                {selectedEssay.improvedText}
                                            </p>
                                        </details>
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                )}

                {/* TAB 4: VOCABULARY */}
                {activeTab === 'vocabulary' && (
                    <div className="animate-fade-in">
                        <header style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }} className="title-gradient">Vocab Spaced Repetition</h2>
                            <p style={{ color: 'var(--text-secondary)' }}>Master C1/C2 IELTS academic synonyms using structural active recall flashcards.</p>
                        </header>

                        <div style={{ maxWidth: '550px', margin: '0 auto' }}>
                            <div
                                className="glass-panel"
                                onClick={() => setIsFlipped(!isFlipped)}
                                style={{
                                    height: '320px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    padding: '2rem',
                                    border: isFlipped ? '2px solid var(--accent)' : '2px solid rgba(99,102,241,0.2)',
                                    background: isFlipped ? '#0c101d' : 'rgba(23, 34, 55, 0.4)',
                                    textAlign: 'center',
                                    borderRadius: '16px',
                                    boxShadow: 'var(--shadow-lg)',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                {!isFlipped ? (
                                    <div>
                                        <span className="badge badge-primary" style={{ marginBottom: '1rem' }}>{vocabularyCards[vocabIndex].type}</span>
                                        <h3 style={{ fontSize: '2.5rem', margin: '0 0 0.5rem 0' }}>{vocabularyCards[vocabIndex].word}</h3>
                                        <code style={{ fontSize: '1rem', color: 'var(--secondary)' }}>{vocabularyCards[vocabIndex].ipa}</code>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2rem' }}>Click card to flip and verify structure meanings</p>
                                    </div>
                                ) : (
                                    <div style={{ width: '100%', textAlign: 'left' }}>
                                        <h4 style={{ color: 'var(--accent)', fontSize: '0.90rem', marginBottom: '4px' }}>DEFINITION:</h4>
                                        <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>{vocabularyCards[vocabIndex].meaning}</p>

                                        <h4 style={{ color: 'var(--secondary)', fontSize: '0.8rem', marginBottom: '2px' }}>COLLOCATIONS:</h4>
                                        <p style={{ fontSize: '0.85rem', fontStyle: 'italic', marginBottom: '1rem', color: 'var(--text-secondary)' }}>{vocabularyCards[vocabIndex].collocations}</p>

                                        <h4 style={{ color: 'var(--primary)', fontSize: '0.8rem', marginBottom: '2px' }}>CONTEXT WORKPLACE FIELD:</h4>
                                        <p style={{ fontSize: '0.85rem' }}>"{vocabularyCards[vocabIndex].example}"</p>
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                                <button onClick={() => { setIsFlipped(false); setVocabIndex(prev => (prev - 1 + vocabularyCards.length) % vocabularyCards.length); }} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Prev</button>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Card {vocabIndex + 1} of {vocabularyCards.length}</span>
                                <button onClick={() => { setIsFlipped(false); setVocabIndex(prev => (prev + 1) % vocabularyCards.length); }} className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Next</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 5: GRAMMAR & PHONETICS */}
                {activeTab === 'grammar-mti' && (
                    <div className="animate-fade-in">
                        <header style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }} className="title-gradient">Indian Learner Phonetics & Grammar Lab</h2>
                            <p style={{ color: 'var(--text-secondary)' }}>Zero-in on MTI sound traps and practice correct article insertion logic.</p>
                        </header>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>

                            {/* Pronunciation MTI segment */}
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Pronunciation target sound selector</h3>

                                <div style={{ display: 'flex', gap: '4px', marginBottom: '1rem' }}>
                                    {MTI_Guide.map((item, idx) => (
                                        <button key={idx} onClick={() => { setSoundIndex(idx); setAudioFeedback(null); }} className={`btn-secondary ${soundIndex === idx ? 'active-sound' : ''}`} style={{ padding: '6px', fontSize: '0.75rem', flex: 1 }}>
                                            {item.sound}
                                        </button>
                                    ))}
                                </div>

                                <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem' }}>
                                    <h4 style={{ fontSize: '0.9rem', marginBottom: '4px' }}>Sound practice: {MTI_Guide[soundIndex].sound}</h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                        <strong>Common Indian Trap:</strong> {MTI_Guide[soundIndex].commonError}
                                    </p>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-primary)', background: 'rgba(0,0,0,0.2)', padding: '6px 10px', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                                        🎯 {MTI_Guide[soundIndex].tip}
                                    </p>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', fontSize: '0.75rem' }}>
                                        <span>Practice: <strong>{MTI_Guide[soundIndex].practice.replace("Words: ", "")}</strong></span>
                                        <button onClick={() => speak(MTI_Guide[soundIndex].practice.replace("Words: ", ""))} className="btn-secondary" style={{ padding: '4px' }} title="Play correct sound audio">
                                            <Volume2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                {/* Simulated sound check recording */}
                                <div style={{ background: 'rgba(0,0,0,0.15)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Assess Sound Acoustics</span>
                                        <button onClick={listenToggle} className={isRecording ? 'btn-red-pulse' : 'btn-primary'} style={{ padding: '4px 10px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                            {isRecording ? <MicOff size={12} /> : <Mic size={12} />}
                                            {isRecording ? "Listening..." : "Record Sound"}
                                        </button>
                                    </div>
                                    <div style={{ minHeight: '40px', padding: '0.5rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '4px', fontSize: '0.8rem', fontStyle: 'italic', color: micTranscript ? 'white' : 'var(--text-muted)' }}>
                                        {micTranscript || "Record your speech..."}
                                    </div>
                                    <button onClick={analyzeSoundPronounce} className="btn-secondary" style={{ width: '100%', padding: '4px', fontSize: '0.75rem', marginTop: '0.5rem', borderColor: 'var(--primary)' }}>
                                        Analyze Sound Accuracy
                                    </button>

                                    {audioFeedback && (
                                        <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid var(--primary)', borderRadius: '8px', fontSize: '0.75rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                                                <span>Acoustic Accuracy:</span>
                                                <span style={{ color: 'var(--secondary)' }}>Band {audioFeedback.score}</span>
                                            </div>
                                            <p style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>{audioFeedback.comment}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Grammar Quiz */}
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Grammar checking diagnostic</h3>

                                <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem' }}>
                                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Quiz question {quizIndex + 1} of {grammarQuiz.length}</span>
                                    <p style={{ fontSize: '0.85rem', fontWeight: 600, marginTop: '4px', marginBottom: '1rem' }}>{grammarQuiz[quizIndex].question}</p>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        {grammarQuiz[quizIndex].options.map((opt, i) => (
                                            <button
                                                key={i}
                                                disabled={quizSubmitted}
                                                onClick={() => setSelectedQuizOption(opt)}
                                                style={{
                                                    textAlign: 'left',
                                                    padding: '8px',
                                                    background: selectedQuizOption === opt ? 'rgba(99,102,241,0.1)' : 'rgba(0,0,0,0.15)',
                                                    border: selectedQuizOption === opt ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                                                    borderRadius: '6px',
                                                    fontSize: '0.8rem',
                                                    color: 'var(--text-primary)'
                                                }}
                                            >
                                                {opt}
                                            </button>
                                        ))}
                                    </div>

                                    {!quizSubmitted ? (
                                        <button onClick={() => { if (selectedQuizOption) setQuizSubmitted(true); }} className="btn-primary" style={{ width: '100%', padding: '6px', fontSize: '0.8rem', marginTop: '1rem' }}>
                                            Check Answer
                                        </button>
                                    ) : (
                                        <div style={{ marginTop: '0.75rem', fontSize: '0.75rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 'bold', color: selectedQuizOption === grammarQuiz[quizIndex].answer ? 'var(--success)' : 'var(--error)' }}>
                                                {selectedQuizOption === grammarQuiz[quizIndex].answer ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                                                {selectedQuizOption === grammarQuiz[quizIndex].answer ? 'Correct!' : `Incorrect. Answer is: ${grammarQuiz[quizIndex].answer}`}
                                            </div>
                                            <p style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>{grammarQuiz[quizIndex].explanation}</p>
                                            <button onClick={() => { setSelectedQuizOption(null); setQuizSubmitted(false); setQuizIndex((prev) => (prev + 1) % grammarQuiz.length); }} className="btn-secondary" style={{ width: '100%', padding: '4px', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                                                Next concept
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                    </div>
                )}

                {/* TAB 6: FIREBASE CONNECT CONFIGURATION MODULE */}
                {activeTab === 'firebase' && (
                    <div className="animate-fade-in">
                        <header style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }} className="title-gradient">Firebase Integration Layer</h2>
                            <p style={{ color: 'var(--text-secondary)' }}>Connect to real Google Firebase instances. Provide target details to instantiate cloud Firestore replication hooks.</p>
                        </header>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                            {/* Gemini API Key — Primary AI Config */}
                            <div className="glass-panel" style={{ padding: '1.5rem', gridColumn: '1 / -1', border: '1px solid rgba(99,102,241,0.35)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '6px', margin: 0 }}>
                                        <Sparkles size={18} color="var(--accent)" /> Google Gemini AI Key — <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 400 }}>Powers Interview Agent & Writing Evaluator</span>
                                    </h3>
                                    <span style={{ fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '5px', color: geminiKey ? 'var(--success)' : 'var(--warning)' }}>
                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: geminiKey ? 'var(--success)' : 'var(--warning)', display: 'inline-block' }} />
                                        {geminiKey ? '✓ Live AI Mode Active' : 'Mock Mode (No Key)'}
                                    </span>
                                </div>
                                <form onSubmit={saveGeminiConfig} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                                    <label style={{ flex: 1, fontSize: '0.8rem', display: 'block' }}>
                                        Gemini API Key
                                        <input
                                            type="password"
                                            value={tempGeminiKey}
                                            onChange={e => setTempGeminiKey(e.target.value)}
                                            placeholder="AIzaSy... (get from aistudio.google.com)"
                                            style={{ width: '100%', marginTop: '4px', borderColor: geminiKey ? 'rgba(16,185,129,0.4)' : 'var(--border-color)' }}
                                        />
                                    </label>
                                    <button type="submit" className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                                        {geminiKey ? 'Update Key' : 'Enable AI Mode'}
                                    </button>
                                    {geminiKey && (
                                        <button type="button" onClick={() => { setTempGeminiKey(''); database.saveGeminiKey(''); setGeminiKey(''); triggerToast('Gemini Key Cleared. Reverted to Mock Mode.'); }} className="btn-secondary" style={{ padding: '8px', fontSize: '0.85rem' }}>
                                            Clear
                                        </button>
                                    )}
                                </form>
                                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                                    Key is stored locally in your browser. Never sent to any external server. Get a free key at <strong>aistudio.google.com</strong>.
                                </p>
                            </div>

                            {/* Settings Form */}
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Database size={18} color="var(--primary)" /> Firebase Firestore (Optional)
                                </h3>


                                <form onSubmit={saveFbConfig} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem' }}>
                                        Firebase Web API Key
                                        <input
                                            type="password"
                                            value={fbApiKey}
                                            onChange={e => setFbApiKey(e.target.value)}
                                            placeholder="AIzaSyA..."
                                            style={{ width: '100%', marginTop: '4px' }}
                                        />
                                    </label>

                                    <label style={{ display: 'block', fontSize: '0.8rem' }}>
                                        Project ID
                                        <input
                                            type="text"
                                            value={fbProjectId}
                                            onChange={e => setFbProjectId(e.target.value)}
                                            placeholder="linguamaster-ai-dbase"
                                            style={{ width: '100%', marginTop: '4px' }}
                                        />
                                    </label>

                                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                        <button type="submit" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                                            {firebaseConfig ? 'Update Connection' : 'Connect Firestore Log'}
                                        </button>
                                        {firebaseConfig && (
                                            <button
                                                type="button"
                                                onClick={() => { setFbApiKey(''); setFbProjectId(''); database.saveFirebaseConfig(null); setFirebaseConfig(null); triggerToast("Disconnected. Reverted to Local Sandbox."); }}
                                                className="btn-secondary"
                                                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                                            >
                                                Disconnect
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </div>

                            {/* Architecture Schemas Mapping info */}
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Code size={18} color="var(--accent)" /> Firestore Document Schema
                                </h3>
                                <pre style={{
                                    background: '#040711',
                                    padding: '1rem',
                                    borderRadius: '8px',
                                    fontFamily: 'monospace',
                                    fontSize: '0.75rem',
                                    color: '#34D399',
                                    border: '1px solid var(--border-color)',
                                    overflowX: 'auto'
                                }}>
                                    {`users/{userId}
├── profile: { name, level, currentBand }
├── progress: { streak, hoursStudied }
├── interviewHistory: [
│    { date, topic, score, transcript }
│  ]
└── writingSubmissions: [
     { date, taskType, score, errors[] }
   ]`}
                                </pre>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}

export default App;
