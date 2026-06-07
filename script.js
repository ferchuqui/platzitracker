let courses = [];
let addingChapter = {};
let editingChapter = null;

function escapeHTML(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function addCourse() {
    const title = document.getElementById('courseTitle').value;
    const teacher = document.getElementById('courseTeacher').value;
    if (!title) return;

    courses.push({
        id: Date.now(),
        number: courses.length + 1,
        title,
        teacher,
        chapters: [],
        hasCertificate: false
    });

    document.getElementById('courseTitle').value = '';
    document.getElementById('courseTeacher').value = '';
    render();
}

function addNewChapter(courseId) {
    const title = document.getElementById(`new-ch-title-${courseId}`).value;
    const duration = document.getElementById(`new-ch-dur-${courseId}`).value;
    const note = document.getElementById(`new-ch-note-${courseId}`).value;
    
    if (!title) return;

    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    course.chapters.push({ id: Date.now(), title, duration, note });
    render();
}

function toggleCertificate(id) {
    const course = courses.find(c => c.id === id);
    if (!course) return;
    course.hasCertificate = !course.hasCertificate;
    render();
}

function deleteCourse(id) {
    courses = courses.filter(c => c.id !== id);
    render();
}

function deleteChapter(courseId, chapterId) {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    course.chapters = course.chapters.filter(ch => ch.id !== chapterId);
    render();
}

function setEditMode(courseId, chapterId) {
    editingChapter = { courseId, chapterId };
    render();
}

function saveEditedChapter() {
    if (!editingChapter) return;
    const course = courses.find(c => c.id === editingChapter.courseId);
    if (!course) return;
    const chapter = course.chapters.find(ch => ch.id === editingChapter.chapterId);
    if (!chapter) return;
    
    chapter.title = document.getElementById('edit-title').value;
    chapter.duration = document.getElementById('edit-dur').value;
    chapter.note = document.getElementById('edit-note').value;
    
    editingChapter = null;
    render();
}

function render() {
    const container = document.getElementById('coursesContainer');
    container.innerHTML = courses.map(course => `
        <div class="bg-white p-6 rounded-2xl shadow-md border-l-4 ${course.hasCertificate ? 'border-yellow-500' : 'border-green-500'}">
            <div class="flex justify-between items-start mb-2">
                <div class="text-xs font-bold text-gray-400">CURSO N° ${course.number}</div>
                <button onclick="toggleCertificate(${course.id})">
                    ${course.hasCertificate ? '<i data-lucide="check-circle" class="text-yellow-500"></i>' : '<i data-lucide="x-circle" class="text-gray-300"></i>'}
                </button>
            </div>
            <h3 class="text-xl font-bold mb-4">${escapeHTML(course.title)}</h3>
            
            <div class="space-y-4">
                ${course.chapters.map((ch, index) => `
                    <div class="text-sm border-b pb-3">
                        ${editingChapter && editingChapter.chapterId === ch.id ? `
                            <div class="space-y-2">
                                <input id="edit-title" class="w-full border rounded p-2" value="${escapeHTML(ch.title)}">
                                <input id="edit-dur" class="w-full border rounded p-2" value="${escapeHTML(ch.duration)}">
                                <textarea id="edit-note" class="w-full border rounded p-2 h-24">${escapeHTML(ch.note)}</textarea>
                                <button type="button" onclick="saveEditedChapter()" class="bg-green-500 text-white p-2 rounded w-full">Guardar</button>
                            </div>
                        ` : `
                            <div class="flex justify-between items-center">
                                <span class="font-semibold">${index + 1}. ${escapeHTML(ch.title)} <span class="text-gray-400 font-normal">(${escapeHTML(ch.duration)})</span></span>
                                <div class="flex gap-2">
                                    <button type="button" onclick="setEditMode(${course.id}, ${ch.id})"><i data-lucide="edit-2" class="text-blue-500 w-4 h-4"></i></button>
                                    <button type="button" onclick="deleteChapter(${course.id}, ${ch.id})"><i data-lucide="trash-2" class="text-red-500 w-4 h-4"></i></button>
                                </div>
                            </div>
                            <p class="text-xs text-gray-700 mt-2 bg-gray-50 p-3 rounded border">${escapeHTML(ch.note)}</p>
                        `}
                    </div>
                `).join('')}
            </div>

            <div class="mt-6 pt-4 border-t">
                <h4 class="text-xs font-bold uppercase text-gray-400 mb-2">Añadir Capítulo</h4>
                <input id="new-ch-title-${course.id}" class="w-full border rounded p-2 mb-2 text-sm" placeholder="Título">
                <input id="new-ch-dur-${course.id}" class="w-full border rounded p-2 mb-2 text-sm" placeholder="Duración">
                <textarea id="new-ch-note-${course.id}" class="w-full border rounded p-2 mb-2 text-sm h-24" placeholder="Notas extensas..."></textarea>
                <button onclick="addNewChapter(${course.id})" class="w-full bg-blue-600 text-white p-2 rounded text-sm font-bold">Guardar capítulo</button>
            </div>

            <button onclick="deleteCourse(${course.id})" class="mt-4 text-red-500 text-xs hover:underline">Eliminar curso completo</button>
        </div>
    `).join('');
    
    lucide.createIcons();
}

// Initialize icons
lucide.createIcons();
