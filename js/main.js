class TodoApp {
  constructor() {
    // DOM 缓存
    this.toDoList = document.querySelector(".toDoList");
    this.haveDoneList = document.querySelector(".haveDoneList");
    this.progressCircle = document.getElementById("progressCircle");
    this.progressPercent = document.getElementById("progressPercent");
    this.progressStatus = document.getElementById("progressStatus");
    this.todoCountEl = document.getElementById("todoCount");
    this.doneCountEl = document.getElementById("doneCount");

    // 快速添加
    this.quickAddForm = document.getElementById("quickAddForm");
    this.quickAddInput = document.getElementById("quickAddInput");

    // 模态框：添加
    this.addDialog = document.getElementById("addDialog");
    this.openAddBtn = document.getElementById("openAddDialog");
    this.closeAddBtn = document.getElementById("closeAddDialog");
    this.confirmAddBtn = document.getElementById("confirmAdd");
    this.cancelAddBtn = document.getElementById("cancelAdd");
    this.modalInput = document.getElementById("modalTaskInput");
    this.charCountEl = document.getElementById("charCount");

    // 模态框：完成
    this.completeDialog = document.getElementById("completeDialog");
    this.completedTaskNameEl = document.getElementById("completedTaskName");
    this.confirmCompleteBtn = document.getElementById("confirmComplete");
    this.cancelCompleteBtn = document.getElementById("cancelComplete");

    // 按钮
    this.checkAllToDoBtn = document.getElementById("selectAllToDo");
    this.uncheckAllDoneBtn = document.getElementById("selectAllDone");

    // 数据
    this.tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    this.currentToggleIndex = null;

    this.init();
  }

  init() {
    this.bindEvents();
    this.render();
  }

  bindEvents() {
    // 快速添加
    this.quickAddForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleQuickAdd();
    });

    // 打开添加模态框
    this.openAddBtn.addEventListener("click", () => {
      this.openAddDialog();
    });

    // 关闭添加模态框
    this.closeAddBtn.addEventListener("click", () => this.closeAddDialog());
    this.cancelAddBtn.addEventListener("click", () => this.closeAddDialog());

    // 点击模态框外部关闭
    this.addDialog.addEventListener("click", (e) => {
      if (e.target === this.addDialog) this.closeAddDialog();
    });
    this.completeDialog.addEventListener("click", (e) => {
      if (e.target === this.completeDialog) this.cancelComplete();
    });

    // 模态框输入监听
    this.modalInput.addEventListener("input", () => this.updateCharCount());

    // 确认添加
    this.confirmAddBtn.addEventListener("click", () => this.handleModalAdd());
    this.modalInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.handleModalAdd();
    });

    // 完成模态框
    this.confirmCompleteBtn.addEventListener("click", () =>
      this.confirmComplete(),
    );
    this.cancelCompleteBtn.addEventListener("click", () =>
      this.cancelComplete(),
    );

    // 列表事件委托
    this.toDoList.addEventListener("click", (e) => this.handleTodoClick(e));
    this.haveDoneList.addEventListener("click", (e) => this.handleDoneClick(e));

    // 全选 / 全不选
    this.checkAllToDoBtn.addEventListener("click", () => this.toggleAll(true));
    this.uncheckAllDoneBtn.addEventListener("click", () =>
      this.toggleAll(false),
    );
  }

  openAddDialog() {
    this.modalInput.value = "";
    this.updateCharCount();
    this.addDialog.showModal();
    setTimeout(() => this.modalInput.focus(), 100);
  }

  closeAddDialog() {
    this.addDialog.close();
  }

  updateCharCount() {
    const length = this.modalInput.value.length;
    const max = 50;
    this.charCountEl.textContent = `${length} / ${max}`;
  }

  handleQuickAdd() {
    const content = this.quickAddInput.value.trim();
    if (!content) return;

    this.tasks.push({ content, done: false });
    this.saveAndRender();
    this.quickAddInput.value = "";
    this.quickAddInput.focus();
  }

  handleModalAdd() {
    const content = this.modalInput.value.trim();
    if (!content) return;

    this.tasks.push({ content, done: false });
    this.saveAndRender();
    this.closeAddDialog();
  }

  handleTodoClick(e) {
    const li = e.target.closest("li");
    if (!li) return;
    const index = parseInt(li.dataset.index, 10);

    // 复选框 -> 弹出完成确认模态框
    if (e.target.type === "checkbox") {
      this.currentToggleIndex = index;
      this.completedTaskNameEl.textContent = this.tasks[index].content;
      this.completeDialog.showModal();
      return;
    }

    // 删除
    if (e.target.closest(".delete")) {
      this.tasks.splice(index, 1);
      this.saveAndRender();
    }
  }

  handleDoneClick(e) {
    const li = e.target.closest("li");
    if (!li) return;
    const index = parseInt(li.dataset.index, 10);

    // 取消完成（直接切换，不弹框）
    if (e.target.type === "checkbox") {
      this.tasks[index].done = false;
      this.saveAndRender();
      return;
    }

    // 删除
    if (e.target.closest(".delete")) {
      this.tasks.splice(index, 1);
      this.saveAndRender();
    }
  }

  confirmComplete() {
    if (this.currentToggleIndex !== null) {
      this.tasks[this.currentToggleIndex].done = true;
      this.saveAndRender();
    }
    this.completeDialog.close();
    this.currentToggleIndex = null;
  }

  cancelComplete() {
    this.completeDialog.close();
    this.currentToggleIndex = null;
  }

  toggleAll(status) {
    this.tasks.forEach((t) => (t.done = status));
    this.saveAndRender();
  }

  saveAndRender() {
    localStorage.setItem("tasks", JSON.stringify(this.tasks));
    this.render();
  }

  render() {
    this.toDoList.innerHTML = "";
    this.haveDoneList.innerHTML = "";

    const todoTasks = this.tasks.filter((t) => !t.done);
    const doneTasks = this.tasks.filter((t) => t.done);

    // 空状态切换
    document
      .getElementById("emptyTodo")
      .classList.toggle("hidden", todoTasks.length > 0);
    document
      .getElementById("emptyDone")
      .classList.toggle("hidden", doneTasks.length > 0);

    // 渲染待办
    todoTasks.forEach((task) => {
      const realIndex = this.tasks.indexOf(task);
      const li = document.createElement("li");
      li.dataset.index = realIndex;
      li.innerHTML = `
                <input type="checkbox">
                <span>${task.content}</span>
                <button class="delete" title="删除任务"></button>
            `;
      this.toDoList.appendChild(li);
    });

    // 渲染已完成
    doneTasks.forEach((task) => {
      const realIndex = this.tasks.indexOf(task);
      const li = document.createElement("li");
      li.dataset.index = realIndex;
      li.innerHTML = `
                <input type="checkbox" checked>
                <span>${task.content}</span>
                <button class="delete" title="删除任务"></button>
            `;
      this.haveDoneList.appendChild(li);
    });

    this.updateStats();
  }

  updateStats() {
    const total = this.tasks.length;
    const done = this.tasks.filter((t) => t.done).length;
    const todo = total - done;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    this.todoCountEl.textContent = String(todo);
    this.doneCountEl.textContent = String(done);
    this.progressPercent.textContent = `${percent}%`;

    // 更新圆环进度 
    const circumference = 2 * Math.PI * 80;
    const offset = circumference - (percent / 100) * circumference;
    this.progressCircle.style.strokeDasharray = String(circumference);
    this.progressCircle.style.strokeDashoffset = String(offset);

    // 状态文案
    if (total === 0) {
      this.progressStatus.textContent = "添加任务开始新的一天吧";
    } else if (percent === 100) {
      this.progressStatus.textContent = "太棒了！所有任务已完成";
    } else {
      this.progressStatus.textContent = `已完成 ${done} / ${total} 个任务`;
    }
  }
}

// 启动应用
document.addEventListener("DOMContentLoaded", () => {
  new TodoApp();
});
