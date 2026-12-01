import { jsPDF } from "jspdf";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.mjs",
  import.meta.url
).toString();

const $ = (id) => document.getElementById(id);
const form = $("analysisForm");
const fileInput = $("resumeFile");
const resumeText = $("resumeText");
const jobDescription = $("jobDescription");
const analyzeButton = $("analyzeButton");
const errorMessage = $("errorMessage");
const resultsSection = $("resultsSection");
const HISTORY_KEY = "careerly_analysis_history_v1";
const MAX_FILE_SIZE = 10 * 1024 * 1024;
let currentAnalysis = null;
let selectedFile = null;

function getHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveHistory(history) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
}

function escapeText(value) {
  return String(value ?? "");
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function hideError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function setLoading(loading) {
  analyzeButton.disabled = loading;
  analyzeButton.innerHTML = loading
    ? "Analyzing your resume <span>···</span>"
    : 'Analyze my resume <span>→</span>';
}

function updateFileDisplay(file) {
  selectedFile = file;
  $("fileInfo").hidden = !file;
  $("fileName").textContent = file ? file.name : "";
  $("uploadTitle").textContent = file ? "Resume selected" : "Drop your resume here";
  $("uploadDescription").textContent = file ? "Click to choose another file" : "or click to browse files";
}

async function extractPdfText(file) {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
  const pages = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map(item => item.str).join(" "));
  }

  return pages.join("\n\n").trim();
}

fileInput.addEventListener("change", async () => {
  hideError();
  const file = fileInput.files?.[0];
  if (!file) return;

  if (file.size > MAX_FILE_SIZE) {
    showError("This file is larger than 10 MB. Please choose a smaller resume.");
    fileInput.value = "";
    return;
  }

  const extension = file.name.split(".").pop().toLowerCase();
  if (!["pdf", "txt", "md"].includes(extension)) {
    showError("Please upload a PDF, TXT or MD file.");
    fileInput.value = "";
    return;
  }

  updateFileDisplay(file);

  try {
    if (extension === "pdf") {
      $("uploadDescription").textContent = "Extracting PDF text...";
      const extracted = await extractPdfText(file);
      if (!extracted) throw new Error("No selectable text was found in this PDF. Please paste your resume text manually.");
      resumeText.value = extracted;
    } else {
      resumeText.value = await file.text();
    }
    $("uploadDescription").textContent = "Resume text extracted successfully";
  } catch (error) {
    showError(error.message || "Could not read this file.");
    updateFileDisplay(null);
    fileInput.value = "";
  }
});

$("removeFile").addEventListener("click", () => {
  fileInput.value = "";
  updateFileDisplay(null);
  hideError();
});

const uploadZone = $("uploadZone");
uploadZone.addEventListener("dragover", event => {
  event.preventDefault();
  uploadZone.classList.add("dragging");
});
uploadZone.addEventListener("dragleave", () => uploadZone.classList.remove("dragging"));
uploadZone.addEventListener("drop", event => {
  event.preventDefault();
  uploadZone.classList.remove("dragging");
  const file = event.dataTransfer.files?.[0];
  if (!file) return;
  const transfer = new DataTransfer();
  transfer.items.add(file);
  fileInput.files = transfer.files;
  fileInput.dispatchEvent(new Event("change"));
});

function addListItems(elementId, items, emptyMessage) {
  const list = $(elementId);
  list.replaceChildren();

  if (!items.length) {
    const li = document.createElement("li");
    li.textContent = emptyMessage;
    list.append(li);
    return;
  }

  items.forEach(item => {
    const li = document.createElement("li");
    li.textContent = escapeText(item);
    list.append(li);
  });
}

function renderAnalysis(analysis) {
  currentAnalysis = analysis;
  const score = Math.max(0, Math.min(100, Number(analysis.ats_score) || 0));
  $("scoreValue").textContent = score;
  $("scoreRing").style.background =
    `conic-gradient(#a78bfa ${score * 3.6}deg, #302b42 ${score * 3.6}deg)`;

  $("scoreCaption").textContent =
    score >= 80 ? "Strong role alignment" :
    score >= 60 ? "Good potential match" :
    score >= 40 ? "Room to improve" : "Needs further tailoring";

  $("resultSummary").textContent = escapeText(analysis.summary);
  addListItems("strengthsList", analysis.strengths || [], "No strengths were returned.");
  addListItems("improvementsList", analysis.improvements || [], "No improvement suggestions were returned.");

  const keywords = $("keywordsList");
  keywords.replaceChildren();
  const missing = analysis.missing_keywords || [];

  if (!missing.length) {
    const note = document.createElement("span");
    note.className = "keyword-tag";
    note.textContent = "No major missing keywords identified";
    keywords.append(note);
  } else {
    missing.forEach(word => {
      const tag = document.createElement("span");
      tag.className = "keyword-tag";
      tag.textContent = escapeText(word);
      keywords.append(tag);
    });
  }

  const skills = $("skillsGapList");
  skills.replaceChildren();

  if (!(analysis.skills_gap || []).length) {
    const note = document.createElement("p");
    note.className = "panel-heading";
    note.textContent = "No significant skills gaps identified.";
    skills.append(note);
  } else {
    analysis.skills_gap.forEach(item => {
      const row = document.createElement("div");
      row.className = "skill-row";

      const details = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = escapeText(item.skill);
      const reason = document.createElement("p");
      reason.textContent = escapeText(item.reason);
      details.append(title, reason);

      const importance = document.createElement("span");
      const level = ["High", "Medium", "Low"].includes(item.importance) ? item.importance : "Medium";
      importance.className = `importance ${level.toLowerCase()}`;
      importance.textContent = level;

      row.append(details, importance);
      skills.append(row);
    });
  }

  resultsSection.hidden = false;
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderHistory() {
  const history = getHistory();
  $("totalAnalyses").textContent = history.length;
  const average = history.length
    ? Math.round(history.reduce((sum, item) => sum + item.score, 0) / history.length)
    : null;
  $("averageScore").textContent = average === null ? "—" : `${average}%`;
  $("latestScore").textContent = history.length ? `${history[0].score}%` : "—";

  const container = $("historyList");
  container.replaceChildren();

  if (!history.length) {
    const empty = document.createElement("div");
    empty.className = "empty-history";
    const icon = document.createElement("span");
    icon.textContent = "◷";
    const title = document.createElement("strong");
    title.textContent = "No analyses yet";
    const message = document.createElement("p");
    message.textContent = "Your completed resume analyses will appear here.";
    empty.append(icon, title, message);
    container.append(empty);
    return;
  }

  history.forEach(item => {
    const row = document.createElement("div");
    row.className = "history-item";

    const score = document.createElement("div");
    score.className = "history-score";
    score.textContent = item.score;

    const info = document.createElement("div");
    info.className = "history-info";
    const title = document.createElement("strong");
    title.textContent = item.fileName || "Resume analysis";
    const date = document.createElement("small");
    date.textContent = new Date(item.date).toLocaleString();
    info.append(title, date);

    const actions = document.createElement("div");
    actions.className = "history-actions";

    const view = document.createElement("button");
    view.textContent = "View";
    view.addEventListener("click", () => renderAnalysis(item.analysis));

    const download = document.createElement("button");
    download.textContent = "PDF";
    download.addEventListener("click", () => downloadPdf(item.analysis, item.fileName));

    actions.append(view, download);
    row.append(score, info, actions);
    container.append(row);
  });
}

function downloadPdf(analysis, fileName = "Resume analysis") {
  if (!analysis) return;

  const doc = new jsPDF();
  const left = 18;
  const width = 174;
  let y = 20;

  doc.setFillColor(18, 16, 38);
  doc.rect(0, 0, 210, 42, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(21);
  doc.text("Careerly AI", left, 19);
  doc.setFontSize(10);
  doc.text("RESUME MATCH ANALYSIS REPORT", left, 29);
  doc.setTextColor(40, 35, 55);
  y = 54;

  const writeSection = (heading, content) => {
    if (!content || (Array.isArray(content) && !content.length)) return;
    if (y > 255) { doc.addPage(); y = 20; }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(90, 65, 145);
    doc.text(heading, left, y);
    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(55, 52, 67);
    const text = Array.isArray(content)
      ? content.map(item => typeof item === "string"
        ? `• ${item}`
        : `• ${item.skill} (${item.importance}): ${item.reason}`).join("\n")
      : String(content);
    const lines = doc.splitTextToSize(text, width);
    for (const line of lines) {
      if (y > 278) { doc.addPage(); y = 20; }
      doc.text(line, left, y);
      y += 5;
    }
    y += 8;
  };

  writeSection("ATS Match Score", `${analysis.ats_score}/100 — Estimated resume and job description alignment.`);
  writeSection("Summary", analysis.summary);
  writeSection("Strengths", analysis.strengths);
  writeSection("Missing Keywords", analysis.missing_keywords);
  writeSection("Recommended Improvements", analysis.improvements);
  writeSection("Skills Gap Analysis", analysis.skills_gap);

  if (y > 265) { doc.addPage(); y = 20; }
  doc.setFontSize(8);
  doc.setTextColor(120, 115, 135);
  doc.text("This is an AI-generated estimate, not an employer's actual ATS score or hiring prediction.", left, y + 4);
  const safeName = String(fileName).replace(/[^a-z0-9_-]/gi, "_").slice(0, 45) || "resume";
  doc.save(`Careerly_AI_Report_${safeName}.pdf`);
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  hideError();

  const resume = resumeText.value.trim();
  const job = jobDescription.value.trim();

  if (!resume) {
    showError("Please upload a resume or paste your resume text before continuing.");
    return;
  }
  if (!job) {
    showError("Please paste the job description before analyzing.");
    jobDescription.focus();
    return;
  }
  if (resume.length > 30000 || job.length > 30000) {
    showError("Resume and job description must each be no longer than 30,000 characters.");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume, jobDescription: job })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success || !data.analysis) {
      throw new Error(data.error || `Analysis failed (HTTP ${response.status}). Please try again.`);
    }

    const analysis = data.analysis;
    const historyItem = {
      score: Math.round(Number(analysis.ats_score) || 0),
      date: new Date().toISOString(),
      fileName: selectedFile?.name || "Pasted resume",
      analysis
    };

    const history = getHistory();
    history.unshift(historyItem);
    saveHistory(history);
    renderAnalysis(analysis);
    renderHistory();
  } catch (error) {
    showError(error.message || "Unable to reach the AI service. Check that the backend is running and try again.");
  } finally {
    setLoading(false);
  }
});

$("downloadReport").addEventListener("click", () => {
  if (currentAnalysis) downloadPdf(currentAnalysis, selectedFile?.name || "resume");
});

$("clearHistory").addEventListener("click", () => {
  if (!confirm("Clear all saved analysis history from this browser?")) return;
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  });
});

renderHistory();
