const form = document.querySelector('#taskForm');
const taskInput = document.querySelector('#taskInput');
const subjectInput = document.querySelector('#subjectInput');
const taskList = document.querySelector('#taskList');
const emptyState = document.querySelector('#emptyState');
let tasks = JSON.parse(localStorage.getItem('focusflow-tasks') || '[]');
let currentFilter = 'all';

const today = new Date();
document.querySelector('#todayDate').textContent = today.toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'});
document.querySelector('#todayDay').textContent = today.toLocaleDateString(undefined, {weekday:'long'});
document.querySelector('#year').textContent = today.getFullYear();

function saveTasks() {
  localStorage.setItem('focusflow-tasks', JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = '';
  const visible = tasks.filter(task => currentFilter === 'all' ||
    (currentFilter === 'active' && !task.done) ||
    (currentFilter === 'done' && task.done));

  visible.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item ${task.done ? 'completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-check';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', `Mark ${task.title} as complete`);
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const info = document.createElement('div');
    info.className = 'task-info';
    const title = document.createElement('div');
    title.className = 'task-title';
    title.textContent = task.title;
    const subject = document.createElement('div');
    subject.className = 'task-subject';
    subject.textContent = task.subject;
    info.append(title, subject);

    const remove = document.createElement('button');
    remove.className = 'delete-btn';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', `Delete ${task.title}`);
    remove.addEventListener('click', () => {
      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    li.append(checkbox, info, remove);
    taskList.append(li);
  });

  emptyState.hidden = visible.length > 0;
  const done = tasks.filter(task => task.done).length;
  const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  document.querySelector('#totalCount').textContent = tasks.length;
  document.querySelector('#doneCount').textContent = done;
  document.querySelector('#progressPercent').textContent = `${percent}%`;
  document.querySelector('#progressLabel').textContent = `${percent}%`;
  document.querySelector('#progressBar').style.width = `${percent}%`;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;
  tasks.unshift({id: Date.now(), title, subject: subjectInput.value, done:false});
  taskInput.value = '';
  saveTasks();
  currentFilter = 'all';
  document.querySelectorAll('.filter').forEach(button => button.classList.toggle('active', button.dataset.filter === 'all'));
  renderTasks();
  taskInput.focus();
});

document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll('.filter').forEach(item => item.classList.toggle('active', item === button));
    renderTasks();
  });
});

document.querySelector('#clearDone').addEventListener('click', () => {
  tasks = tasks.filter(task => !task.done);
  saveTasks();
  renderTasks();
});

renderTasks();
