# LinguaMaster AI

A personalized English mastery coach powered by AI, designed to help users master IELTS, Cambridge English, and professional communication skills.

## Features

- **Vocabulary Builder**: Interactive flashcards with spaced repetition for effective vocabulary learning
- **Grammar Practice**: Comprehensive grammar rules with interactive quizzes
- **MTI (Mother Tongue Influence) Guide**: Audio-based pronunciation practice with real-time feedback
- **Writing Assessment**: AI-powered essay evaluation with detailed feedback on IELTS writing tasks
- **Mock Interviews**: Practice job interviews with AI interviewer that provides real-time feedback
- **Progress Tracking**: Persistent database to track your learning journey
- **Personalized Learning**: Customizable profile and learning preferences

## Tech Stack

- **Frontend**: React 18 with Vite
- **UI Components**: Lucide React for icons
- **AI Integration**: Google Generative AI (Gemini)
- **Storage**: Local database with localStorage persistence
- **Styling**: Custom CSS with modern design

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/siddharth446/linguamaster-ai.git
cd linguamaster-ai
```

2. Install dependencies:
```bash
npm install
```

3. Get a Google Generative AI API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5173`

### Configuration

On first launch, you'll need to configure your API key:
- Click on the Settings tab
- Enter your Google Generative AI API key
- The key will be stored locally in your browser

## Usage

### Dashboard
View your overall progress, streak, and quick access to all learning modules.

### Vocabulary
- Browse through curated vocabulary cards
- Flip cards to see definitions and examples
- Track your progress through the vocabulary list

### Grammar
- Learn essential grammar rules
- Take interactive quizzes to test your understanding
- Get immediate feedback on your answers

### MTI Practice
- Listen to native pronunciation
- Record your own pronunciation
- Get AI feedback on your accent and clarity

### Writing Assessment
- Choose from IELTS writing prompts
- Write your essay directly in the app
- Receive detailed AI feedback on grammar, coherence, and vocabulary

### Mock Interviews
- Select interview type (recruiter, technical, HR)
- Practice answering interview questions
- Get real-time feedback on your responses
- Review performance reports after each session

## Project Structure

```
linguamaster-ai/
├── src/
│   ├── App.jsx          # Main application component
│   ├── main.jsx         # React entry point
│   ├── index.css        # Global styles
│   ├── data.js          # Static data (vocabulary, grammar, etc.)
│   └── db.js            # Local database management
├── index.html           # HTML template
├── package.json         # Dependencies and scripts
└── vite.config.js       # Vite configuration
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Author

Siddharth - [GitHub](https://github.com/siddharth446)

## Acknowledgments

- Google Generative AI for powering the AI features
- Lucide React for beautiful icons
- The React and Vite communities
