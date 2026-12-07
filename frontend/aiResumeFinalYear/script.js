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
let fname = 'resume_sample.pdf';
const fi = $('#file'),
    dr = $('#drop');
fi.onchange = () => {
    const f = fi.files[0];
    if (f) {
        fname = f.name;
        dr.classList.add('has');
        $('#fn').textContent = 'Selected: ' + f.name;
        $('#fh').textContent = (f.size / 1024).toFixed(1) + ' KB · ready to analyze (not parsed in this prototype)'
    } else {
        fname = 'resume_sample.pdf';
        dr.classList.remove('has');
        $('#fn').textContent = 'Choose a resume file';
        $('#fh').textContent = 'PDF or DOCX · demo interaction only'
    }
};
dr.ondragover = e => e.preventDefault();
dr.ondrop = e => {
    e.preventDefault();
    if (e.dataTransfer.files.length) {
        fi.files = e.dataTransfer.files;
        fi.onchange()
    }
};
$('#go').onclick = () => {
    $('#dsub').textContent = $('#role').value + ' · ' + fname;
    $('#ld').classList.add('on');
    setTimeout(() => {
        $('#ld').classList.remove('on');
        show('dash')
    }, 1200)
};
$$('.q').forEach(q => q.onclick = () => q.classList.toggle('open'));
$$('.sk').forEach(c => c.onchange = () => {
    const n = $$('.sk:checked').length,
        v = 68 + n * 6;
    $('#nv').textContent = v + '%';
    $('#nb').style.height = v + 'px';
    $('#nt').textContent = n ? 'Projected: +' + n * 6 + ' points once these skills appear in your updated resume. Estimate only.' : 'Mark a skill as learned to see the projected change.'
});
$('#re').onclick = () => show('upload');