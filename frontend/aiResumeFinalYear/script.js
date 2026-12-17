const $ = s => document.querySelector(s),
    $$ = s => [...document.querySelectorAll(s)];

function show(id) {
    $$('.scr').forEach(e => e.classList.toggle('on', e.id === id));
    $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.s === id));
    window.scrollTo(0, 0)
}
$$('#nav button').forEach(b => b.onclick = () => show(b.dataset.s));

const TPL = {
    'Python Developer (Intern)': 'Python Developer Intern. Requirements: Python, SQL, HTML, Flask, Git, REST APIs. Good communication and problem solving. Preferred: basic knowledge of testing and databases.',
    'Data Analyst (Fresher)': 'Data Analyst Fresher. Requirements: Python, SQL, Excel, Pandas, Data Visualization, Statistics. Good communication and analytical thinking. Preferred: Power BI or Tableau, basic knowledge of machine learning.',
    'Web Developer (Intern)': 'Web Developer Intern. Requirements: HTML, CSS, JavaScript, React, Git, Responsive Design. Good communication and problem solving. Preferred: basic knowledge of REST APIs and Node.js.'
};
const fillJD = () => { $('#jd').value = TPL[$('#role').value] || '' };
$('#role').onchange = fillJD;
$('#rst').onclick = fillJD;
fillJD();

const fi = $('#file'), dr = $('#drop');
fi.onchange = () => {
    const f = fi.files[0];
    if (f) {
        dr.classList.add('has');
        $('#fn').textContent = 'Selected: ' + f.name;
        $('#fh').textContent = (f.size / 1024).toFixed(1) + ' KB · ready for Gemini analysis';
    } else {
        dr.classList.remove('has');
        $('#fn').textContent = 'Choose a resume file';
        $('#fh').textContent = 'PDF or DOCX · uploaded directly for AI analysis';
    }
};
dr.ondragover = e => e.preventDefault();
dr.ondrop = e => {
    e.preventDefault();
    if (e.dataTransfer.files.length) {
        fi.files = e.dataTransfer.files;
        fi.onchange();
    }
};

const MODEL = 'gemini-3.5-flash-lite';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const ANALYSIS_PROMPT = `
You are an expert resume evaluator, technical recruiter, and ATS resume reviewer.
Analyze the attached resume against the job description below. Evaluate only evidence actually present in the resume. Never invent experience, skills, qualifications, metrics, employers, projects, or achievements. Distinguish an explicit skill from a skill merely implied by a project. Do not penalize a candidate for not having optional/preferred skills as heavily as mandatory skills.

JOB DESCRIPTION:
<<<JOB_DESCRIPTION>>>

Return ONLY valid JSON. Do not use Markdown fences or text outside JSON. Follow this exact structure:
{
  "overall_score": 0,
  "overall_summary": "Concise explanation of the score",
  "skill_match_score": 0,
  "section_completeness": {
    "score": 0,
    "present_sections": [{"name":"", "comment":""}],
    "missing_or_weak_sections": [{"name":"", "importance":"High|Medium|Low", "recommendation":""}]
  },
  "keyword_analysis": {
    "score": 0,
    "matched": [{"keyword":"", "evidence":""}],
    "missing": [{"keyword":"", "importance":"Required|Preferred"}],
    "additional_relevant": [{"keyword":"", "reason":""}]
  },
  "formatting_ats": {
    "score": 0,
    "ats_compatibility": "Good|Fair|Poor",
    "checks": [{"name":"", "status":"Pass|Warning|Fail|Not assessable", "details":""}],
    "issues": [{"severity":"High|Medium|Low", "issue":"", "recommendation":""}]
  },
  "skills_found_vs_required": {
    "matched": [{"skill":"", "evidence":"", "strength":"Strong|Moderate"}],
    "partial": [{"skill":"", "evidence":"", "what_is_missing":""}],
    "missing": [{"skill":"", "importance":"Required|Preferred", "recommendation":""}]
  },
  "resume_feedback": {
    "strengths": [""],
    "improvements": [{"priority":"High|Medium|Low", "issue":"", "actionable_feedback":""}],
    "summary_rewrite": "Suggested role-targeted professional summary based only on facts in resume, or empty string if insufficient evidence",
    "bullet_improvements": [{"original_point_or_topic":"", "suggested_rewrite":"", "note":"Do not invent numbers or outcomes"}]
  }
}

SCORING RULES:
- Every score must be an integer from 0 to 100.
- Overall score is a weighted evaluation: skill match 50%, section completeness 20%, keyword relevance 20%, formatting/ATS 10%. Calculate it consistently from those component scores.
- Skill match is based on required and preferred skills, weighting required skills more heavily.
- Section completeness checks common resume sections such as contact details, summary/objective, education, skills, experience/internships, projects, certifications/achievements where relevant. Do not require irrelevant sections.
- ATS checks should assess readable structure, conventional headings, dates, contact information, consistency, likely parsing obstacles, and keyword alignment. If visual formatting cannot be reliably assessed from extracted text, say Not assessable instead of guessing.
- Keyword evidence must identify where a matched term appears. Missing keywords must come from the job description.
- Skills must be classified as matched, partial/weak evidence, or missing. Do not classify an absent skill as matched.
- Feedback must be specific, constructive, and grounded in the resume and job description. Do not advise adding a skill unless the candidate has actually acquired it.
- If a field has no findings, return an empty array or empty string, not fabricated content.
`;


const INTERVIEW_PROMPT = `
You are an experienced technical interviewer and placement coach.
Generate exactly 4 to 6 high-value interview questions for this candidate, using BOTH the attached resume and the job description. Questions must be specific to this candidate and role, not generic question-bank content.

Prioritize questions that an interviewer is likely to ask based on:
- Skills and technologies explicitly present in the resume and required by the job.
- The candidate's named projects, internship/work experience, responsibilities, and technical decisions.
- Important job requirements that are missing or only weakly evidenced in the resume.
- A small number of relevant behavioral/HR questions, grounded in the candidate's actual background.

Do not invent resume details, projects, experience, achievements, or skills. Do not ask the candidate to defend an experience that is not in the resume. Avoid duplicate questions and overly broad questions. Include a concise answer-preparation outline, not a full scripted answer. For project questions, refer to the actual project name when available. Balance technical depth with role relevance. Return 4–6 questions total; normally 3–4 technical/project questions and 1–2 behavioral questions, adjusted to the job.

JOB DESCRIPTION:
<<<JOB_DESCRIPTION>>>

Return ONLY valid JSON, with no Markdown fences or surrounding text, using this structure:
{
  "role_focus": "One concise sentence describing what the interview is likely to focus on",
  "questions": [
    {
      "category": "Technical|Project|Behavioral|Role-specific",
      "topic": "Short topic label",
      "question": "The interview question",
      "why_asked": "Why this question is relevant to this resume and job description",
      "answer_outline": ["Key point 1", "Key point 2", "Key point 3"]
    }
  ]
}
`;

let latestInterviewContext = null;

function renderInterviewPrep(data) {
    const container = $('#interviewQuestions');
    container.replaceChildren();
    const questions = Array.isArray(data.questions) ? data.questions.slice(0, 6) : [];
    if (questions.length < 4) {
        $('#interviewStatus').textContent = 'Gemini returned fewer than 4 usable questions. Please generate them again.';
        container.textContent = 'No complete question set was returned.';
        return;
    }
    setText('interviewSubtitle', data.role_focus || 'Questions tailored to the uploaded resume and job description.');
    questions.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'q';
        const category = document.createElement('em');
        category.textContent = `${index + 1}. ${item.category || 'Interview'} · ${item.topic || 'General'}`;
        const question = document.createElement('b');
        question.textContent = item.question || 'Question unavailable';
        const why = document.createElement('p');
        why.textContent = item.why_asked ? 'Why this may be asked: ' + item.why_asked : '';
        const outline = document.createElement('p');
        const points = Array.isArray(item.answer_outline) ? item.answer_outline : [];
        outline.textContent = points.length ? 'Answer preparation: ' + points.join(' · ') : 'Prepare a concise answer using relevant examples from your experience.';
        card.append(category, question, why, outline);
        card.addEventListener('click', () => card.classList.toggle('open'));
        container.append(card);
    });
    $('#interviewStatus').textContent = `${questions.length} personalized questions generated by Gemini.`;
}

async function generateInterviewPrep(context) {
    if (!context) throw new Error('Run resume analysis first.');
    const button = $('#retryInterview');
    button.disabled = true;
    button.textContent = 'Generating…';
    $('#interviewStatus').textContent = 'Gemini is reviewing the resume and job description to prepare tailored questions…';
    $('#interviewQuestions').textContent = 'Generating interview questions…';
    try {
        const prompt = INTERVIEW_PROMPT.replace('<<<JOB_DESCRIPTION>>>', context.jd);
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': context.apiKey },
            body: JSON.stringify({
                contents: [{ role: 'user', parts: [...context.resume.parts, { text: prompt }] }],
                generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 5000 }
            })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error?.message || `Gemini interview request failed (${response.status}).`);
        const responseText = extractResponseText(result);
        if (!responseText) throw new Error('Gemini returned an empty interview-preparation response.');
        renderInterviewPrep(parseModelJson(responseText));
    } catch (error) {
        console.error('Interview preparation error:', error);
        $('#interviewStatus').textContent = 'Interview questions could not be generated: ' + error.message;
        $('#interviewQuestions').textContent = 'Your resume analysis is complete. You can retry interview question generation.';
    } finally {
        button.disabled = !latestInterviewContext;
        button.textContent = 'Generate questions';
    }
}

$('#retryInterview').onclick = () => generateInterviewPrep(latestInterviewContext);

function clampScore(value) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 0;
}
function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value == null ? '' : String(value);
}
function addLine(parent, title, detail, status) {
    const item = document.createElement('div');
    item.className = 'item';
    const b = document.createElement('b');
    b.textContent = title || 'Item';
    const span = document.createElement('span');
    span.textContent = detail || '';
    item.append(b, span);
    if (status) {
        const chip = document.createElement('span');
        chip.className = 'chip ' + (status === 'Pass' || status === 'Good' || status === 'Strong' ? 'ok' : status === 'Fail' || status === 'Poor' ? 'bad' : 'wn');
        chip.textContent = status;
        item.append(chip);
    }
    parent.append(item);
}
function renderChips(id, items, field) {
    const el = document.getElementById(id);
    el.replaceChildren();
    (items || []).forEach(entry => {
        const value = typeof entry === 'string' ? entry : (entry[field] || entry.keyword || entry.skill || '');
        if (!value) return;
        const chip = document.createElement('span');
        chip.className = 'chip ' + (id.toLowerCase().includes('missing') ? 'bad' : 'ok');
        chip.textContent = value;
        chip.title = typeof entry === 'object' ? (entry.evidence || entry.reason || entry.importance || '') : '';
        el.append(chip);
    });
    if (!el.children.length) el.textContent = 'None identified.';
}
function renderList(id, items, getTitle, getDetail, statusFn) {
    const el = document.getElementById(id);
    el.replaceChildren();
    (items || []).forEach(item => addLine(el, getTitle(item), getDetail(item), statusFn ? statusFn(item) : null));
    if (!el.children.length) el.textContent = 'None identified.';
}
function updateScore(scoreId, barId, value) {
    const score = clampScore(value);
    setText(scoreId, score + ' / 100');
    document.getElementById(barId).style.width = score + '%';
}
function renderAnalysis(data, file, role) {
    const completeness = data.section_completeness || {};
    const keywords = data.keyword_analysis || {};
    const ats = data.formatting_ats || {};
    const skills = data.skills_found_vs_required || {};
    const feedback = data.resume_feedback || {};
    const overall = clampScore(data.overall_score);

    setText('dsub', role + ' · ' + file.name + ' · Gemini ' + MODEL);
    setText('overallScore', overall);
    $('#overallScore').innerHTML = `${overall}<small>out of 100</small>`;
    $('#overallArc').style.strokeDashoffset = 390 - (390 * overall / 100);
    setText('overallSummary', data.overall_summary || 'Analysis completed.');
    updateScore('skillScore', 'skillBar', data.skill_match_score);
    updateScore('sectionScore', 'sectionBar', completeness.score);
    updateScore('keywordScore', 'keywordBar', keywords.score);
    updateScore('atsScore', 'atsBar', ats.score);

    renderList('sectionDetails', completeness.present_sections, x => x.name, x => x.comment);
    (completeness.missing_or_weak_sections || []).forEach(x => addLine($('#sectionDetails'), x.name, x.recommendation, x.importance));
    renderList('atsDetails', ats.checks, x => x.name, x => x.details, x => x.status);
    (ats.issues || []).forEach(x => addLine($('#atsDetails'), x.issue, x.recommendation, x.severity));

    renderChips('matchedKeywords', keywords.matched, 'keyword');
    renderChips('missingKeywords', keywords.missing, 'keyword');
    renderChips('extraKeywords', keywords.additional_relevant, 'keyword');

    setText('matchedCount', (skills.matched || []).length);
    setText('partialCount', (skills.partial || []).length);
    setText('missingCount', (skills.missing || []).length);
    renderList('matchedSkills', skills.matched, x => x.skill, x => x.evidence + ' · ' + (x.strength || ''));
    renderList('partialSkills', skills.partial, x => x.skill, x => (x.evidence || '') + ' · ' + (x.what_is_missing || ''));
    renderList('missingSkills', skills.missing, x => x.skill, x => (x.recommendation || '') + ' · ' + (x.importance || ''));

    const fb = $('#resumeFeedback');
    fb.replaceChildren();
    (feedback.strengths || []).forEach(x => addLine(fb, 'Strength', x));
    (feedback.improvements || []).forEach(x => addLine(fb, x.issue, x.actionable_feedback, x.priority));
    if (feedback.summary_rewrite) addLine(fb, 'Suggested professional summary', feedback.summary_rewrite);
    (feedback.bullet_improvements || []).forEach(x => addLine(fb, x.original_point_or_topic, x.suggested_rewrite));
    if (!fb.children.length) fb.textContent = 'No feedback returned.';
}

async function readResume(file) {
    const ext = file.name.toLowerCase().split('.').pop();
    if (ext === 'pdf') {
        return {
            parts: [{ inline_data: { mime_type: 'application/pdf', data: await fileToBase64(file) } }]
        };
    }
    if (ext === 'docx') {
        if (!window.mammoth) throw new Error('DOCX reader did not load. Check your internet connection and reload the page.');
        const result = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
        const text = result.value.trim();
        if (!text) throw new Error('No readable text was found in this DOCX file.');
        return { parts: [{ text: 'RESUME DOCUMENT TEXT (extracted from uploaded DOCX):\n' + text }] };
    }
    throw new Error('Please upload a PDF or DOCX resume. Legacy .doc files are not supported.');
}
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = () => reject(new Error('Could not read the selected file.'));
        reader.readAsDataURL(file);
    });
}
function extractResponseText(result) {
    return (result.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('\n').trim();
}
function parseModelJson(text) {
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    try { return JSON.parse(cleaned); }
    catch {
        const first = cleaned.indexOf('{'), last = cleaned.lastIndexOf('}');
        if (first >= 0 && last > first) return JSON.parse(cleaned.slice(first, last + 1));
        throw new Error('Gemini returned an unreadable analysis response. Please try again.');
    }
}

$('#go').onclick = async () => {
    const file = fi.files[0];
    const jd = $('#jd').value.trim();
    if (!file) { alert('Please select your resume first.'); return; }
    if (!apiKey) { alert('Please enter your Gemini API key.'); $('#apiKey').focus(); return; }
    if (!jd) { alert('Please enter the job description.'); $('#jd').focus(); return; }
    if (file.size > 20 * 1024 * 1024) { alert('Please use a resume smaller than 20 MB.'); return; }

    const button = $('#go');
    button.disabled = true;
    $('#ld').classList.add('on');
    try {
        const resume = await readResume(file);
        const prompt = ANALYSIS_PROMPT.replace('<<<JOB_DESCRIPTION>>>', jd);
        const parts = [...resume.parts, { text: prompt }];
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey
            },
            body: JSON.stringify({
                contents: [{ role: 'user', parts }],
                generationConfig: {
                    responseMimeType: 'application/json',
                    maxOutputTokens: 12000
                }
            })
        });
        const result = await response.json();
        if (!response.ok) {
            const message = result.error?.message || `Gemini API request failed (${response.status}).`;
            throw new Error(message);
        }
        const responseText = extractResponseText(result);
        if (!responseText) throw new Error('Gemini returned an empty response. Please try again.');
        const analysis = parseModelJson(responseText);
        renderAnalysis(analysis, file, $('#role').value);
        latestInterviewContext = { resume, jd, apiKey };
        $('#retryInterview').disabled = false;
        show('dash');
        await generateInterviewPrep(latestInterviewContext);
    } catch (error) {
        console.error(error);
        alert('Resume analysis failed: ' + error.message);
    } finally {
        $('#ld').classList.remove('on');
        button.disabled = false;
    }
};

$$('.q').forEach(q => q.onclick = () => q.classList.toggle('open'));
$$('.sk').forEach(c => c.onchange = () => {
    const n = $$('.sk:checked').length, v = 68 + n * 6;
    $('#nv').textContent = v + '%';
    $('#nb').style.height = v + 'px';
    $('#nt').textContent = n ? 'Projected: +' + n * 6 + ' points once these skills appear in your updated resume. Estimate only.' : 'Mark a skill as learned to see the projected change.';
});
$('#re').onclick = () => show('upload');
