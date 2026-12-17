# AI Powered Resume Analyzer and Placement Preparation

An AI-powered platform designed to analyze resumes, evaluate candidate skills, match resumes with job descriptions, optimize resumes for Applicant Tracking Systems (ATS), and assist students in placement preparation.

## Project Overview

The AI Powered Resume Analyzer and Placement Preparation System aims to simplify the job application and placement preparation process through Artificial Intelligence (AI) and Natural Language Processing (NLP).

The platform will help users understand their resume strengths, identify skill gaps, improve resume quality, and prepare for job opportunities.

## Objectives

- Automate resume parsing and information extraction.
- Identify technical and non-technical skills from resumes.
- Evaluate resumes using an intelligent scoring mechanism.
- Match candidate profiles with relevant job descriptions.
- Provide ATS optimization suggestions.
- Generate personalized interview preparation questions.
- Identify skill gaps and recommend improvements.

## Key Features

1. Resume Parsing
2. Skill Extraction
3. Resume Scoring
4. Job–Resume Matching
5. ATS Optimization
6. Interview Preparation
7. Skill Gap Analysis

## Technology Stack

*Programming Languages:* Python, JavaScript

*Frontend:* HTML, CSS, JavaScript / React

*Backend:* Python / Flask or FastAPI

*AI & NLP:* NLP, Machine Learning, Resume Parsing and Text Processing

*Database:* To be finalized

*Version Control:* Git and GitHub

## Repository Structure

- `frontend/` – User interface and frontend components.
- `backend/` – Backend APIs and application logic.
- `ai-engine/` – AI and NLP modules.
- `data/` – Sample datasets and job descriptions.
- `docs/` – Project documentation.
- `tests/` – Testing modules.

## Project Team

**Group No.: 7**

- Sujain Shah
- Pratham Airara
- Mayank Pandey
- Sarthak Pandey

## Project Guide

Dr. P.K. Mishra

## Associated Teaching Personnel

Mr. Dheeraj Pandey

## Gemini Resume Analysis Integration

The frontend integrates the Google Gemini API using model `gemini-3.5-flash-lite`.

### Analysis workflow
1. Select a resume in PDF or DOCX format.
2. Enter a Gemini API key in the upload screen.
3. Paste or edit the target job description.
4. Select **Analyze resume**. The browser sends the PDF file as PDF data, or extracts DOCX text in the browser, together with the job description and evaluation prompt to Gemini.
5. Gemini returns structured JSON used to populate the dashboard and skill-gap analysis.

### Results returned
- Overall resume score out of 100.
- Skill match score out of 100.
- Section completeness score, present sections, and missing/weak sections.
- Keyword relevance score, matched keywords with evidence, missing keywords, and additional relevant keywords.
- Formatting and ATS score, compatibility assessment, checks, and issues.
- Skills found vs required, separated into matched, partial/weak evidence, and missing.
- Resume feedback including strengths, prioritized improvements, a role-targeted summary suggestion, and suggested bullet rewrites.
- Gemini-generated interview preparation with 4–6 questions tailored to the uploaded resume and job description, including why each question is relevant and an answer-preparation outline.

### API key and privacy
- Enter the Gemini API key in the UI when using the app. The key is not written to local storage or included in project files.
- This is a frontend-only integration. A key entered in the browser can be inspected by the browser user and should be used only for local testing or a controlled demo. For production, route requests through a backend and keep the key in a server-side environment variable.
- Resume content and the job description are sent to Google's Gemini API for analysis.
- PDF is sent as a PDF document. DOCX is converted to text in the browser before being sent. Legacy `.doc` files are not supported.
- The DOCX reader is loaded from a CDN, so an internet connection is required.
- The application does not save analysis history or upload files to a project database.

## Project Status

Frontend prototype with live Gemini-powered resume analysis and personalized interview question generation. After resume analysis, the same uploaded resume and job description are sent in a second Gemini request to generate 4–6 targeted interview questions. The interview section also supports retrying question generation independently if that request fails. Progress tracking remains a prototype/demo feature.

---

*Final Year B.Tech Computer Engineering Project*
