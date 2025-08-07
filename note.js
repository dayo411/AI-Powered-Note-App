// AI-Powered Note App - Main JS Logic

// DOM Elements
const noteList = document.getElementById('noteList');
const noteForm = document.getElementById('noteForm');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const noteTags = document.getElementById('noteTags');
const saveBtn = document.getElementById('saveBtn');
const deleteBtn = document.getElementById('deleteBtn');
const summarizeBtn = document.getElementById('summarizeBtn');
const summaryBox = document.getElementById('summaryBox');
const newNoteBtn = document.getElementById('newNoteBtn');
const searchInput = document.getElementById('searchInput');
const themeToggle = document.getElementById('themeToggle');
const pinNoteBtn = document.getElementById('pinNoteBtn');
const exportBtn = document.getElementById('exportBtn');
const messageBox = document.getElementById('messageBox');

// App State
let notes = [];
let activeNoteId = null;

// --- Utility Functions ---

/**
 * Generate a unique ID for each note
 */
function generateId() {
    return '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Save notes array to localStorage
 */
function saveNotesToStorage() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

/**
 * Load notes array from localStorage
 */
function loadNotesFromStorage() {
    const stored = localStorage.getItem('notes');
    notes = stored ? JSON.parse(stored) : [];
}

/**
 * Save theme preference to localStorage
 */
function saveThemeToStorage(isDark) {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

/**
 * Load theme preference from localStorage
 */
function loadThemeFromStorage() {
    return localStorage.getItem('theme') || 'light';
}

// --- UI Functions ---

/**
 * Render the list of notes in the sidebar
 * @param {Array} filterNotes - Optional filtered notes array
 */
function renderNoteList(filterNotes = null) {
    const list = filterNotes || notes;
    noteList.innerHTML = '';
    if (list.length === 0) {
        noteList.innerHTML = '<li style="color:#888;">No notes yet.</li>';
        return;
    }
    list.forEach(note => {
        const li = document.createElement('li');
        li.textContent = note.title || 'Untitled';
        if (note.tags && note.tags.length) {
            const tagSpan = document.createElement('span');
            tagSpan.style.fontSize = '0.85em';
            tagSpan.style.color = '#4f8cff';
            tagSpan.style.marginLeft = '8px';
            tagSpan.textContent = `[${note.tags.join(', ')}]`;
            li.appendChild(tagSpan);
        }
        if (note.pinned) {
            li.style.fontWeight = 'bold';
            li.style.background = '#fffbe6';
        }
        li.className = note.id === activeNoteId ? 'active' : '';
        li.tabIndex = 0;
        li.setAttribute('data-id', note.id);
        li.addEventListener('click', () => selectNote(note.id));
        li.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') selectNote(note.id);
        });
        noteList.appendChild(li);
    });
}

/**
 * Show message in message box
 * @param {string} msg
 */
function showMessage(msg) {
    messageBox.textContent = msg;
    messageBox.classList.add('show');
    setTimeout(() => {
        messageBox.classList.remove('show');
        messageBox.textContent = '';
    }, 1800);
}

/**
 * Render the active note in the editor
 */
function renderActiveNote() {
    const note = notes.find(n => n.id === activeNoteId);
    if (note) {
        noteTitle.value = note.title;
        noteContent.value = note.content;
        noteTags.value = note.tags ? note.tags.join(', ') : '';
        summaryBox.textContent = '';
        // Update pin button text/icon
        pinNoteBtn.textContent = note.pinned ? '📌 Unpin' : '📌 Pin';
    } else {
        noteTitle.value = '';
        noteContent.value = '';
        noteTags.value = '';
        summaryBox.textContent = '';
        pinNoteBtn.textContent = '📌 Pin';
    }
}

/**
 * Reset the editor to blank for new note
 */
function resetEditor() {
    activeNoteId = null;
    noteTitle.value = '';
    noteContent.value = '';
    noteTags.value = '';
    summaryBox.textContent = '';
    renderNoteList();
}

/**
 * Show summary in summaryBox
 * @param {string} summary
 */
function showSummary(summary) {
    summaryBox.textContent = summary;
}

// --- CRUD Functions ---

/**
 * Create a new note and set as active
 */
function createNewNote() {
    const newNote = {
        id: generateId(),
        title: '',
        content: '',
        created: Date.now()
    };
    notes.unshift(newNote);
    activeNoteId = newNote.id;
    saveNotesToStorage();
    renderNoteList();
    renderActiveNote();
}

/**
 * Select a note from the sidebar
 * @param {string} id
 */
function selectNote(id) {
    activeNoteId = id;
    renderNoteList();
    renderActiveNote();
}

/**
 * Save (create or update) the current note
 */
function saveNote(e) {
    e.preventDefault();
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    const tags = noteTags.value.split(',').map(t => t.trim()).filter(Boolean);
    if (!title && !content) return;
    if (activeNoteId) {
        // Update existing note
        const note = notes.find(n => n.id === activeNoteId);
        if (note) {
            note.title = title;
            note.content = content;
            note.tags = tags;
        }
    } else {
        // Create new note
        const newNote = {
            id: generateId(),
            title,
            content,
            tags,
            created: Date.now()
        };
        notes.unshift(newNote);
        activeNoteId = newNote.id;
    }
    saveNotesToStorage();
    renderNoteList();
    renderActiveNote();
}

/**
 * Delete the current note
 */
function deleteNote() {
    if (!activeNoteId) return;
    notes = notes.filter(n => n.id !== activeNoteId);
    activeNoteId = notes.length ? notes[0].id : null;
    saveNotesToStorage();
    renderNoteList();
    renderActiveNote();
}

/**
 * Filter notes by search input (title or content)
 */
function filterNotes(query) {
    const q = query.toLowerCase();
    return notes.filter(note =>
        (note.title && note.title.toLowerCase().includes(q)) ||
        (note.content && note.content.toLowerCase().includes(q))
    );
}

// --- Summarization Function ---

/**
 * Summarize note content using simple JS logic:
 * - If content is short, show first sentence.
 * - Else, show the longest sentence or most frequent words.
 */
function summarizeContent() {
    const content = noteContent.value.trim();
    if (!content) {
        showSummary('No content to summarize.');
        return;
    }
    // Split into sentences
    const sentences = content.match(/[^\.!\?]+[\.!\?]+/g) || [content];
    if (content.length < 80) {
        showSummary(sentences[0]);
        return;
    }
    // Find longest sentence
    let longest = sentences.reduce((a, b) => a.length > b.length ? a : b, '');
    // Find most frequent words (excluding stopwords)
    const stopwords = ['the','and','is','to','a','of','in','it','for','on','with','as','at','by','an','be','this','that','are','was','from','or','but','not','have','has','had','you','i','we','they','he','she','his','her','their','our','my','your','so','if','then','than','which','who','what','when','where','how','can','will','just','do','does','did'];
    const words = content.toLowerCase().replace(/[^a-z\s]/g,'').split(/\s+/);
    const freq = {};
    words.forEach(w => {
        if (!stopwords.includes(w) && w.length > 2) {
            freq[w] = (freq[w] || 0) + 1;
        }
    });
    const sorted = Object.entries(freq).sort((a,b) => b[1]-a[1]);
    const topWords = sorted.slice(0,3).map(([w]) => w).join(', ');
    let summary = `Longest sentence: ${longest.trim()}`;
    if (topWords) summary += `\nTop keywords: ${topWords}`;
    showSummary(summary);
}

// --- Theme Functions ---

/**
 * Apply theme to body
 * @param {string} theme - 'light' or 'dark'
 */
function applyTheme(theme) {
    document.body.classList.toggle('dark', theme === 'dark');
    themeToggle.checked = theme === 'dark';
}

/**
 * Toggle theme and save preference
 */
function toggleTheme() {
    const isDark = themeToggle.checked;
    applyTheme(isDark ? 'dark' : 'light');
    saveThemeToStorage(isDark);
}

// --- Event Listeners ---

// Save note on form submit
noteForm.addEventListener('submit', saveNote);

// Delete note
deleteBtn.addEventListener('click', deleteNote);

// Summarize note
summarizeBtn.addEventListener('click', summarizeContent);

// New note button
newNoteBtn.addEventListener('click', resetEditor);

// Search notes in real time
searchInput.addEventListener('input', (e) => {
    const query = e.target.value;
    const filtered = filterNotes(query);
    renderNoteList(filtered);
});

// Theme toggle switch
themeToggle.addEventListener('change', toggleTheme);

// Toggle pin note
function togglePinNote() {
    if (!activeNoteId) return;
    const note = notes.find(n => n.id === activeNoteId);
    if (note) {
        note.pinned = !note.pinned;
        // Move pinned notes to top
        notes = [
            ...notes.filter(n => n.pinned),
            ...notes.filter(n => !n.pinned)
        ];
        saveNotesToStorage();
        renderNoteList();
        renderActiveNote();
        showMessage(note.pinned ? 'Note pinned!' : 'Note unpinned!');
    }
}

pinNoteBtn.addEventListener('click', togglePinNote);

// Export note
function exportNote() {
    if (!activeNoteId) return;
    const note = notes.find(n => n.id === activeNoteId);
    if (!note) return;
    const blob = new Blob([`Title: ${note.title}\nTags: ${note.tags ? note.tags.join(', ') : ''}\n\n${note.content}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.title || 'note'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

exportBtn.addEventListener('click', exportNote);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // N: New note
    if (e.ctrlKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        resetEditor();
    }
    // S: Save note
    if (e.ctrlKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveNote(new Event('submit'));
    }
    // D: Delete note
    if (e.ctrlKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        deleteNote();
    }
    // M: Summarize note
    if (e.ctrlKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        summarizeContent();
    }
});

// --- Initialization ---

/**
 * Initialize app: load notes, theme, render UI
 */
function init() {
    loadNotesFromStorage();
    const theme = loadThemeFromStorage();
    applyTheme(theme);
    if (notes.length) {
        activeNoteId = notes[0].id;
    }
    renderNoteList();
    renderActiveNote();
}

init();