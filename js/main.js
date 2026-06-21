let courses = JSON.parse(localStorage.getItem('platziCourses')) || [];
let editingChapter = null;

function saveData() { localStorage.setItem('platziCourses', JSON.stringify(courses)); render(); }

function exportData() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(courses));
    const a = document.createElement('a'); a.href = dataStr; a.download = "mis-cursos-platzi.json";
    a.click();
}

function importData(event) {
    const reader = new FileReader();
    reader.onload = (e) => { courses = JSON.parse(e.target.result); saveData(); };
    reader.readAsText(event.target.files[0]);
}

function addCourse() {
    const t = document.getElementById('courseTitle').value;
    const te = document.getElementById('courseTeacher').value;
    if(!t) return;
    courses.push({ id: Date.now(), number: courses.length + 1, title: t, teacher: te, chapters: [], hasCertificate: false });
    document.getElementById('courseTitle').value = '';
    document.getElementById('courseTeacher').value = '';
    saveData();
}

function toggleCertificate(id) {
    courses = courses.map(c => c.id === id ? {...c, hasCertificate: !c.hasCertificate} : c);
    saveData();
}

function deleteCourse(id) { courses = courses.filter(c => c.id !== id); saveData(); }

function addChapter(courseId) {
    const title = document.getElementById(`ch-title-${courseId}`).value;
    const dur = document.getElementById(`ch-dur-${courseId}`).value;
    const note = document.getElementById(`ch-note-${courseId}`).value;
    if(!title) return;
    courses = courses.map(c => c.id === courseId ? {...c, chapters: [...c.chapters, {id: Date.now(), title, dur, note}]} : c);
    saveData();
}

function deleteChapter(courseId, chId) {
    courses = courses.map(c => c.id === courseId ? {...c, chapters: c.chapters.filter(ch => ch.id !== chId)} : c);
    saveData();
}

function editChapter(courseId, chId) {
    const course = courses.find(c => c.id === courseId);
    const chapter = course.chapters.find(ch => ch.id === chId);
    document.getElementById(`ch-title-${courseId}`).value = chapter.title;
    document.getElementById(`ch-dur-${courseId}`).value = chapter.dur;
    document.getElementById(`ch-note-${courseId}`).value = chapter.note;
    
    const btn = document.querySelector(`button[onclick="addChapter(${courseId})"]`);
    if(btn) {
        btn.textContent = "Guardar Cambios";
        btn.setAttribute("onclick", `saveEditChapter(${courseId}, ${chId})`);
        btn.classList.replace("btn-primary", "btn-warning");
    }
}

function saveEditChapter(courseId, chId) {
    const title = document.getElementById(`ch-title-${courseId}`).value;
    const dur = document.getElementById(`ch-dur-${courseId}`).value;
    const note = document.getElementById(`ch-note-${courseId}`).value;
    if(!title) return;
    
    courses = courses.map(c => {
        if(c.id === courseId) {
            return {
                ...c,
                chapters: c.chapters.map(ch => ch.id === chId ? {...ch, title, dur, note} : ch)
            };
        }
        return c;
    });
    saveData();
}

function render() {
    const container = document.getElementById('coursesContainer');
    container.innerHTML = courses.map(course => `
        <div class="col-12 col-md-6 col-lg-4">
            <div class="card card-custom h-100 ${course.hasCertificate ? 'border-yellow' : 'border-green'}">
                <div class="card-body">
                    <div class="d-flex justify-content-between mb-2">
                        <small class="text-muted fw-bold">CURSO N° ${course.number}</small>
                        <button class="btn btn-sm" onclick="toggleCertificate(${course.id})">
                            <i data-lucide="${course.hasCertificate ? 'check-circle' : 'circle'}"></i>
                        </button>
                    </div>
                    <h5 class="card-title">${course.title}</h5>
                    <p class="text-muted small mb-3">${course.teacher}</p>
                    
                    <div class="mb-3">
                        ${course.chapters.map((ch, i) => `
                            <div class="mb-2 border-bottom pb-2">
                                <div class="d-flex justify-content-between align-items-start">
                                    <strong>${i + 1}. ${ch.title} <small class="text-muted">(${ch.dur})</small></strong>
                                    <div>
                                        <button class="btn btn-link btn-sm text-primary p-0 me-2" onclick="editChapter(${course.id}, ${ch.id})"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                                        <button class="btn btn-link btn-sm text-danger p-0" onclick="deleteChapter(${course.id}, ${ch.id})"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                                    </div>
                                </div>
                                <p class="chapter-note mt-1">${ch.note}</p>
                            </div>
                        `).join('')}
                    </div>

                    <div class="mt-auto border-top pt-3">
                        <input id="ch-title-${course.id}" class="form-control form-control-sm mb-1" placeholder="Capítulo">
                        <input id="ch-dur-${course.id}" class="form-control form-control-sm mb-1" placeholder="Duración">
                        <textarea id="ch-note-${course.id}" class="form-control form-control-sm mb-1" placeholder="Notas..."></textarea>
                        <button onclick="addChapter(${course.id})" class="btn btn-primary btn-sm w-100">Agregar</button>
                    </div>

                    <button onclick="deleteCourse(${course.id})" class="btn btn-link text-danger btn-sm mt-3 w-100">Eliminar Curso</button>
                </div>
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

render();
