
// 当页面加载时渲染任务列表
window.addEventListener('load', renderTasks);
// 获取页面元素
const taskInput = document.getElementById('taskInput');
const toDoList = document.querySelector('.toDoList');
const haveDoneList = document.querySelector('.haveDoneList');
const checkAllToDo = document.getElementById('selectAllToDo');
const uncheckAllDone = document.getElementById('selectAllDone');

// 从localStorage加载任务列表
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// 渲染任务列表
function renderTasks() {
tasks = JSON.parse(localStorage.getItem('tasks')) || [];

toDoList.innerHTML = '';
haveDoneList.innerHTML = '';

tasks.forEach((task, index) => {
 const li = document.createElement('li');
 li.innerHTML = `
     <input type="checkbox" ${task.done ? 'checked' : ''} onchange="toggleTask(${index})">
     <span>${task.content}</span>
     <button onclick="deleteTask(${index})" class="delete" title="删除按钮"></button>`;

 // 添加li并应用动画
 if (task.done) {
     haveDoneList.insertBefore(li, haveDoneList.firstChild);
 } else {
     toDoList.appendChild(li);
 }

 // 使用setTimeout来延迟动画的开始
 setTimeout(() => li.classList.add('show'), 666);
});

// 计算任务数量并更新计数器
updateCounter();
}

// 计数器
function updateCounter() {
const toDoCount = toDoList.querySelectorAll('li').length;
const doneCount = haveDoneList.querySelectorAll('li').length;
document.querySelectorAll('.count')[0].innerText = `${toDoCount}`;
document.querySelectorAll('.count')[1].innerText = `${doneCount}`;
// 禁用全选按钮
checkAllToDo.disabled = toDoCount === 0;
uncheckAllDone.disabled = doneCount === 0;
}

// 添加新任务
function addTask(content) {
tasks.push({ content, done: false });
localStorage.setItem('tasks', JSON.stringify(tasks));
renderTasks();
}

// 切换任务状态
function toggleTask(index) {
tasks[index].done = !tasks[index].done;
localStorage.setItem('tasks', JSON.stringify(tasks));
renderTasks();
}

// 删除任务
function deleteTask(index) {
const li = document.querySelectorAll('.toDoList li, .haveDoneList li')[index];
li.classList.add('remove');

// 等待动画完成后再从DOM和数组中移除元素
setTimeout(() => {
 tasks.splice(index, 1);
 localStorage.setItem('tasks', JSON.stringify(tasks));
 renderTasks();
}, 100); //500ms是动画持续时间加上一些额外时间
}

// 全选待办任务
function checkAllToDoTasks() {
tasks.forEach(task => {
 if (!task.done) {
     task.done = true;
 }
});
localStorage.setItem('tasks', JSON.stringify(tasks));
renderTasks();
alert("Congratulations to you for having successfully completed all tasks you want to do.");
}

// 取消全选已完成任务
function uncheckAllDoneTasks() {
tasks.forEach(task => {
 if (task.done) {
     task.done = false;
 }
});
localStorage.setItem('tasks', JSON.stringify(tasks));
renderTasks();
}

// 事件监听器
taskInput.addEventListener('keypress', event => {
if (event.keyCode === 13 && taskInput.value.trim() !== '') {
 addTask(taskInput.value.trim());
 alert("You have successfully added a new task.");
 taskInput.value = '';
}
});

// 为全选按钮添加事件监听器
checkAllToDo.addEventListener('click', checkAllToDoTasks);
uncheckAllDone.addEventListener('click', uncheckAllDoneTasks);

