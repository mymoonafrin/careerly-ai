# Careerly AI – Your Intelligent Career Assistant

Careerly AI is an AI-powered career assistant designed to help job seekers evaluate their resumes, identify skill gaps, and improve their alignment with job descriptions using Google Gemini.

## ✨ Features

- **AI Resume Analysis:** Analyze resumes against specific job descriptions.
- **ATS Score Estimation:** Generate an estimated resume compatibility score.
- **Keyword Detection:** Identify missing keywords and relevant skills.
- **Strength Analysis:** Highlight the strengths of a candidate's resume.
- **Improvement Suggestions:** Provide actionable recommendations to improve resume quality.
- **Skill Gap Analysis:** Identify skills that could improve job suitability.
- **PDF Resume Upload:** Extract resume content directly from PDF files.
- **Multiple File Formats:** Supports PDF, TXT, and Markdown uploads.
- **PDF Report Generation:** Export analysis results as a PDF report.
- **Analysis History:** Access previously generated analysis results.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Responsive user interface |
| JavaScript | Frontend functionality |
| Vite | Development server and build tool |
| Google Gemini API | AI-powered resume analysis |
| PDF.js | PDF text extraction |
| jsPDF | PDF report generation |
| Node.js | Backend API runtime |

## 🏗️ Project Structure

```text
careerly-ai/
│
├── api/
│   └── analyze.js
│
├── public/
│   ├── script.js
│   └── style.css
│
├── src/
│   ├── main.js
│   └── style.css
│
├── index.html
├── server.js
├── vite.config.js
├── package.json
├── package-lock.json
├── .env.example
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/mymoonafrin/careerly-ai.git
cd careerly-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the Gemini API key

Create a `.env.local` file in the project root.

Add your Google Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Get an API key from [Google AI Studio](https://aistudio.google.com/apikey).

**Important:** Never upload your actual API key to GitHub.

### 4. Start the backend

```bash
npm run api
```

The local API server runs at:

`http://127.0.0.1:3001`

### 5. Start the frontend

Open another terminal and run:

```bash
npm run dev
```

Open the local development URL displayed by Vite, usually:

`http://localhost:5173`

## 🔍 How It Works

1. Upload a resume or paste resume content.
2. Enter the target job description.
3. Submit the information for AI analysis.
4. The backend sends the request to Google Gemini.
5. Gemini generates structured resume-analysis results.
6. Careerly AI displays the estimated ATS score, strengths, missing keywords, improvement suggestions, and skill gaps.
7. Export the results as a PDF report.

## 🔐 Security and Privacy

- API credentials are stored in environment variables.
- `.env.local` is excluded from Git using `.gitignore`.
- Resume analysis requests are processed through the backend API.
- Analysis history is stored locally in the browser.

## ⚠️ Disclaimer

Careerly AI provides AI-generated resume insights and estimated ATS compatibility scores. These scores are indicative and do not guarantee selection by an applicant tracking system or employer.

The application requires a valid Google Gemini API key and an available Gemini model to generate analysis results.

## 👩‍💻 Author

**Afrin**

GitHub: [@mymoonafrin](https://github.com/mymoonafrin)

---

*Built to make career preparation smarter with AI.*
