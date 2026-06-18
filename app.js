const STORAGE_KEY = "personal-life-dashboard-v2";
const LEGACY_KEY = "personal-life-dashboard-v1";
const money = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("vi-VN", { notation: "compact", maximumFractionDigits: 1 });

const ids = () => globalThis.crypto?.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const todayISO = () => new Date().toISOString().slice(0, 10);

const seed = {
  profile: {
    title: "Personal Life Dashboard",
    subtitle: "Quản lý lịch trình, thu chi, mục tiêu và việc cần làm",
    theme: "light"
  },
  weekStart: "2026-06-15",
  budget: [
    { id: ids(), cat: "Ăn uống", plan: 3000000, actual: 2950000 },
    { id: ids(), cat: "Đi lại", plan: 1500000, actual: 1680000 },
    { id: ids(), cat: "Giải trí", plan: 1000000, actual: 1100000 },
    { id: ids(), cat: "Mua sắm", plan: 1200000, actual: 1390000 },
    { id: ids(), cat: "Học tập", plan: 700000, actual: 740000 },
    { id: ids(), cat: "Sức khoẻ", plan: 800000, actual: 830000 },
    { id: ids(), cat: "Khác", plan: 500000, actual: 510000 }
  ],
  daily: [320000, 180000, 450000, 290000, 510000, 380000, 230000],
  monthly: {
    labels: ["T1","T2","T3","T4","T5","T6","T7","T8","T9","T10","T11","T12"],
    income: [14000000,14500000,15000000,13800000,15200000,15500000,0,0,0,0,0,0],
    expense: [10100000,9800000,10500000,9200000,8900000,9200000,0,0,0,0,0,0]
  },
  schedule: {
    slots: ["Sáng","Chiều","Tối"],
    days: ["T.2","T.3","T.4","T.5","T.6","T.7","CN"],
    cells: [
      ["Thể dục","Thể dục","Thể dục","Thể dục","Thể dục","Nghỉ","Nghỉ"],
      ["Làm việc","Làm việc","Họp","Làm việc","Làm việc","Dự án","Gia đình"],
      ["Học JS","Đọc sách","Học JS","Gym","Học JS","Giải trí","Nghỉ"]
    ]
  },
  projects: [
    { id: ids(), name: "Mua xe", budget: 50000000, spent: 12000000, deadline: "2026-12-31", status: "Đang làm", risk: "green" },
    { id: ids(), name: "Tiết kiệm mua nhà", budget: 500000000, spent: 45000000, deadline: "2028-12-31", status: "Đang làm", risk: "amber" },
    { id: ids(), name: "Học chứng chỉ", budget: 5000000, spent: 4200000, deadline: "2026-06-30", status: "Đang làm", risk: "green" },
    { id: ids(), name: "Sức khoẻ", budget: 3000000, spent: 1500000, deadline: "2026-12-31", status: "Đang làm", risk: "green" },
    { id: ids(), name: "Dự án công việc A", budget: 20000000, spent: 8000000, deadline: "2026-09-30", status: "Hoàn thành", risk: "green" }
  ],
  todos: [
    { id: ids(), text: "Hoàn thiện báo cáo tháng 6", pri: "high", done: true },
    { id: ids(), text: "Đặt lịch gym tuần này", pri: "mid", done: true },
    { id: ids(), text: "Chuyển khoản tiết kiệm tháng", pri: "high", done: false },
    { id: ids(), text: "Review code dự án A", pri: "mid", done: false },
    { id: ids(), text: "Gọi cho gia đình", pri: "low", done: false }
  ],
  transactions: [
    { id: ids(), date: todayISO(), type: "expense", category: "Ăn uống", note: "Ăn trưa", amount: 85000, method: "Tiền mặt" },
    { id: ids(), date: todayISO(), type: "expense", category: "Đi lại", note: "Xăng xe", amount: 120000, method: "Thẻ" },
    { id: ids(), date: todayISO(), type: "income", category: "Freelance", note: "Thanh toán dự án nhỏ", amount: 1500000, method: "Chuyển khoản" }
  ]
};

let state = loadState();
let charts = {};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
    return raw ? migrate(JSON.parse(raw), false) : migrate(clone(seed), true);
  } catch {
    return clone(seed);
  }
}

function migrate(value, fresh = false) {
  const base = clone(seed);
  const next = { ...base, ...value };
  next.profile = { ...base.profile, ...(value.profile || {}) };
  next.budget = normalizeList(value.budget || base.budget);
  next.projects = normalizeList(value.projects || base.projects);
  next.todos = normalizeList(value.todos || base.todos);
  next.transactions = normalizeList(value.transactions || (fresh ? base.transactions : [])).map(t => ({
    id: t.id || ids(),
    date: t.date || todayISO(),
    type: t.type === "income" ? "income" : "expense",
    category: t.category || "Khác",
    note: t.note || "",
    amount: Number(t.amount || 0),
    method: t.method || "Tiền mặt"
  }));
  next.monthly = {
    labels: value.monthly?.labels || base.monthly.labels,
    income: normalizeMonths(value.monthly?.income || base.monthly.income),
    expense: normalizeMonths(value.monthly?.expense || base.monthly.expense)
  };
  next.daily = normalizeDaily(value.daily || base.daily);
  next.schedule = value.schedule || base.schedule;
  return next;
}

function normalizeList(list) {
  return list.map(item => ({ id: item.id || ids(), ...item }));
}

function normalizeMonths(list) {
  return Array.from({ length: 12 }, (_, i) => Number(list[i] || 0));
}

function normalizeDaily(list) {
  return Array.from({ length: 7 }, (_, i) => Number(list[i] || 0));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function fmtMoney(value) {
  return `${compact.format(Number(value || 0))} ₫`;
}

function fullMoney(value) {
  return `${money.format(Number(value || 0))} ₫`;
}

function pct(actual, plan) {
  return plan > 0 ? Math.round((actual / plan) * 100) : 0;
}

function statusColor(value) {
  if (value > 110) return "var(--red)";
  if (value > 100) return "var(--amber)";
  return "var(--green)";
}

function visibleTransactions() {
  const search = document.getElementById("transactionSearch")?.value?.trim().toLowerCase() || "";
  const type = document.getElementById("transactionTypeFilter")?.value || "all";
  return [...state.transactions]
    .filter(t => type === "all" || t.type === type)
    .filter(t => !search || `${t.category} ${t.note} ${t.method}`.toLowerCase().includes(search))
    .sort((a, b) => b.date.localeCompare(a.date));
}

function currentMonthIndex() {
  return Math.min(11, Math.max(0, new Date().getMonth()));
}

function transactionsForMonth(monthIndex = currentMonthIndex()) {
  const year = new Date().getFullYear();
  return state.transactions.filter(t => {
    const date = new Date(`${t.date}T00:00:00`);
    return date.getFullYear() === year && date.getMonth() === monthIndex;
  });
}

function calcMonth(type, monthIndex = currentMonthIndex()) {
  return transactionsForMonth(monthIndex)
    .filter(t => t.type === type)
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
}

function syncFromTransactions() {
  const weekStart = new Date(`${state.weekStart}T00:00:00`);
  if (!Number.isNaN(weekStart.getTime())) {
    state.daily = state.schedule.days.map((_, index) => {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + index);
      const iso = d.toISOString().slice(0, 10);
      return state.transactions
        .filter(t => t.type === "expense" && t.date === iso)
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    });
  }
}

function applyTransactionRollups(month = currentMonthIndex()) {
  state.monthly.income[month] = calcMonth("income", month);
  state.monthly.expense[month] = calcMonth("expense", month);
  const byCategory = new Map();
  transactionsForMonth(month).filter(t => t.type === "expense").forEach(t => {
    byCategory.set(t.category, (byCategory.get(t.category) || 0) + Number(t.amount || 0));
  });
  state.budget.forEach(item => {
    if (byCategory.has(item.cat)) item.actual = byCategory.get(item.cat);
  });
}

function applyTheme() {
  document.documentElement.dataset.theme = state.profile.theme || "light";
  const icon = state.profile.theme === "dark" ? "sun" : "moon";
  document.getElementById("themeToggle").innerHTML = `<i data-lucide="${icon}"></i>`;
}

function render() {
  syncFromTransactions();
  applyTheme();
  saveState();
  renderProfile();
  renderKpis();
  renderSchedule();
  renderBudget();
  renderProjects();
  renderTodos();
  renderDaily();
  renderInsights();
  renderEditors();
  renderCharts();
  lucide.createIcons();
}

function renderProfile() {
  document.getElementById("appTitle").textContent = state.profile.title;
  document.getElementById("appSubtitle").textContent = state.profile.subtitle;
  document.getElementById("profileTitle").value = state.profile.title;
  document.getElementById("profileSubtitle").value = state.profile.subtitle;
  document.getElementById("profileWeekStart").value = state.weekStart;
  document.getElementById("profileTheme").value = state.profile.theme;
}

function renderKpis() {
  const income = state.monthly.income.reduce((a,b) => a + b, 0);
  const expense = state.monthly.expense.reduce((a,b) => a + b, 0);
  const balance = income - expense;
  const plan = state.budget.reduce((a,b) => a + Number(b.plan || 0), 0);
  const actual = state.budget.reduce((a,b) => a + Number(b.actual || 0), 0);
  const savingRate = income ? Math.round((balance / income) * 1000) / 10 : 0;
  const doneGoals = state.projects.filter(p => p.status === "Hoàn thành").length;
  const items = [
    ["Thu nhập", income, "Tổng năm đang theo dõi", "var(--green)", "trending-up"],
    ["Chi tiêu", expense, "Tổng chi tiêu", "var(--red)", "trending-down"],
    ["Số dư", balance, balance >= 0 ? "Dòng tiền dương" : "Cần giảm chi", "var(--blue)", "wallet"],
    ["Lệch ngân sách", actual - plan, actual <= plan ? "Trong kế hoạch" : "Vượt kế hoạch", "var(--amber)", "alert-triangle"],
    ["Tỷ lệ tiết kiệm", `${savingRate}%`, "Mục tiêu gợi ý: 30%+", "var(--teal)", "piggy-bank"],
    ["Mục tiêu HT", `${doneGoals}/${state.projects.length}`, "Theo dõi tiến độ", "var(--purple)", "target"]
  ];
  document.getElementById("kpiGrid").innerHTML = items.map(([label,value,note,color,icon]) => `
    <article class="kpi-card" style="--accent:${color}">
      <div class="kpi-label"><i data-lucide="${icon}"></i>${label}</div>
      <div class="kpi-value">${typeof value === "number" ? fmtMoney(value) : value}</div>
      <div class="kpi-note">${note}</div>
    </article>
  `).join("");
}

function renderSchedule() {
  const colors = ["#1565C0","#00796B","#6A1B9A","#E65100","#C62828","#00838F","#546E7A"];
  const grid = document.getElementById("scheduleGrid");
  grid.innerHTML = `<div></div>${state.schedule.days.map((d,i) => `<div class="sched-day" style="background:${colors[i]}">${d}</div>`).join("")}`;
  state.schedule.slots.forEach((slot, row) => {
    grid.insertAdjacentHTML("beforeend", `<div class="sched-time">${slot}</div>`);
    state.schedule.cells[row].forEach((text, col) => {
      const filled = text && text !== "Nghỉ";
      grid.insertAdjacentHTML("beforeend", `<div class="sched-cell ${filled ? "filled" : ""}" style="${filled ? `background:${colors[col]};border-color:${colors[col]}` : ""}">${escapeHtml(text || "-")}</div>`);
    });
  });
  const start = new Date(`${state.weekStart}T00:00:00`);
  document.getElementById("weekLabel").textContent = Number.isNaN(start.getTime()) ? "" : `Tuần ${getWeekNumber(start)} / ${start.getFullYear()}`;
}

function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function renderBudget() {
  const plan = state.budget.reduce((a,b) => a + Number(b.plan || 0), 0);
  const actual = state.budget.reduce((a,b) => a + Number(b.actual || 0), 0);
  const totalPct = pct(actual, plan);
  document.getElementById("budgetHealth").textContent = `${totalPct}% kế hoạch`;
  document.getElementById("weeklySpend").textContent = fmtMoney(state.daily.reduce((a,b) => a + b, 0));
  document.getElementById("budgetList").innerHTML = state.budget.map(item => {
    const p = pct(Number(item.actual || 0), Number(item.plan || 0));
    return `
      <div class="budget-row">
        <div class="budget-main">
          <div class="budget-name"><i data-lucide="circle-dot"></i>${escapeHtml(item.cat)}</div>
          <div class="budget-meta">KH ${fmtMoney(item.plan)} · TT ${fmtMoney(item.actual)}</div>
          <div class="bar" style="--status:${statusColor(p)};--w:${Math.min(p,100)}%"><span></span></div>
        </div>
        <div class="budget-pct" style="--status:${statusColor(p)}">${p}%</div>
      </div>
    `;
  }).join("");
}

function renderProjects() {
  const doneGoals = state.projects.filter(p => p.status === "Hoàn thành").length;
  document.getElementById("goalSummary").textContent = `${doneGoals}/${state.projects.length} hoàn thành`;
  document.getElementById("projectTable").innerHTML = `
    <div class="project-row header"><span>Tên mục tiêu</span><span>Ngân sách</span><span>Đã dùng</span><span>% HT</span><span>Trạng thái</span></div>
    ${state.projects.map(project => {
      const progress = pct(project.spent, project.budget);
      return `<div class="project-row">
        <span><div class="project-name">${escapeHtml(project.name)}</div><div class="project-sub">Hạn: ${formatDate(project.deadline)}</div></span>
        <span>${fmtMoney(project.budget)}</span>
        <span>${fmtMoney(project.spent)}</span>
        <span>${progress}%</span>
        <span><b class="status-badge ${badgeClass(project)}">${project.status}</b></span>
      </div>`;
    }).join("")}
  `;
}

function badgeClass(project) {
  if (project.status === "Hoàn thành" || project.risk === "green") return "status-good";
  if (project.risk === "amber") return "status-mid";
  return "status-bad";
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("vi-VN");
}

function renderTodos() {
  const done = state.todos.filter(t => t.done).length;
  document.getElementById("todoSummary").textContent = `${done}/${state.todos.length}`;
  document.getElementById("todoList").innerHTML = state.todos.map(todo => `
    <div class="todo-item">
      <button class="check-btn ${todo.done ? "done" : ""}" data-action="toggleTodo" data-id="${todo.id}">${todo.done ? `<i data-lucide="check"></i>` : ""}</button>
      <span class="todo-text ${todo.done ? "done" : ""}">${escapeHtml(todo.text)}</span>
      <span class="priority ${todo.pri}">${priorityText(todo.pri)}</span>
    </div>
  `).join("");
}

function priorityText(pri) {
  return { high: "Cao", mid: "TB", low: "Thấp" }[pri] || "TB";
}

function renderDaily() {
  document.getElementById("entryDate").value ||= todayISO();
  document.getElementById("dailyEntryDateLabel").textContent = formatDate(document.getElementById("entryDate").value);
  const categories = [...new Set([...state.budget.map(b => b.cat), ...state.transactions.map(t => t.category)])].sort();
  document.getElementById("categoryList").innerHTML = categories.map(cat => `<option value="${escapeAttr(cat)}"></option>`).join("");

  const selectedDate = document.getElementById("entryDate").value || todayISO();
  const dayItems = state.transactions.filter(t => t.date === selectedDate);
  const income = dayItems.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const expense = dayItems.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
  document.getElementById("dailySummary").innerHTML = `
    <div class="summary-card green"><span>Thu nhập ngày</span><strong>${fullMoney(income)}</strong></div>
    <div class="summary-card red"><span>Chi tiêu ngày</span><strong>${fullMoney(expense)}</strong></div>
    <div class="summary-card blue"><span>Số dư ngày</span><strong>${fullMoney(income - expense)}</strong></div>
    <div class="summary-card purple"><span>Số khoản</span><strong>${dayItems.length}</strong></div>
  `;
  renderTransactions();
}

function renderTransactions() {
  const rows = visibleTransactions();
  document.getElementById("transactionTable").innerHTML = `
    <div class="transaction-row header"><span>Ngày</span><span>Loại</span><span>Danh mục</span><span>Mô tả</span><span>Số tiền</span><span>Thanh toán</span><span></span></div>
    ${rows.map(t => `<div class="transaction-row">
      <span>${formatDate(t.date)}</span>
      <span><b class="status-badge ${t.type === "income" ? "status-good" : "status-bad"}">${t.type === "income" ? "Thu" : "Chi"}</b></span>
      <span>${escapeHtml(t.category)}</span>
      <span>${escapeHtml(t.note)}</span>
      <span class="${t.type === "income" ? "amount-in" : "amount-out"}">${fullMoney(t.amount)}</span>
      <span>${escapeHtml(t.method)}</span>
      <span class="row-actions">
        <button class="delete-btn" data-action="editTransaction" data-id="${t.id}" title="Sửa"><i data-lucide="pencil"></i></button>
        <button class="delete-btn" data-action="deleteTransaction" data-id="${t.id}" title="Xóa"><i data-lucide="trash-2"></i></button>
      </span>
    </div>`).join("")}
  `;
}

function renderInsights() {
  const over = state.budget
    .map(item => ({ ...item, p: pct(item.actual, item.plan), delta: item.actual - item.plan }))
    .filter(item => item.p > 100)
    .sort((a,b) => b.delta - a.delta);
  const saving = state.monthly.income.reduce((a,b)=>a+b,0) - state.monthly.expense.reduce((a,b)=>a+b,0);
  const nearest = [...state.projects].sort((a,b) => new Date(a.deadline) - new Date(b.deadline)).slice(0,3);
  const insights = [
    over[0] ? [`Giảm chi ở ${over[0].cat}`, `Đang vượt ${fmtMoney(over[0].delta)} so với kế hoạch.`] : ["Ngân sách ổn", "Chưa có danh mục nào vượt kế hoạch."],
    saving > 0 ? ["Dòng tiền dương", `Số dư lũy kế ${fmtMoney(saving)}. Có thể phân bổ thêm vào mục tiêu ưu tiên.`] : ["Dòng tiền âm", "Cần rà lại chi tiêu cố định và các khoản vượt ngân sách."],
    ["Mục tiêu gần hạn", nearest.map(p => `${p.name}: ${formatDate(p.deadline)}`).join(" · ")]
  ];
  document.getElementById("insightList").innerHTML = insights.map(([title, body]) => `<div class="insight"><strong>${escapeHtml(title)}</strong><span>${escapeHtml(body)}</span></div>`).join("");
  document.getElementById("riskList").innerHTML = nearest.map(p => `<div class="risk-item"><strong>${escapeHtml(p.name)}</strong><span>${p.status} · ${formatDate(p.deadline)} · ${pct(p.spent,p.budget)}% ngân sách</span></div>`).join("");
}

function renderEditors() {
  renderBudgetEditor();
  renderMonthlyEditor();
  renderGoalEditor();
  renderScheduleEditor();
  renderTodoEditor();
}

function renderBudgetEditor() {
  document.getElementById("budgetEditor").innerHTML = `
    <div class="edit-row header"><span>Danh mục</span><span>Kế hoạch</span><span>Thực tế</span><span>%</span><span>Trạng thái</span><span></span></div>
    ${state.budget.map(item => {
      const p = pct(item.actual, item.plan);
      return `<div class="edit-row">
        <input value="${escapeAttr(item.cat)}" data-kind="budget" data-field="cat" data-id="${item.id}">
        <input type="number" min="0" step="10000" value="${item.plan}" data-kind="budget" data-field="plan" data-id="${item.id}">
        <input type="number" min="0" step="10000" value="${item.actual}" data-kind="budget" data-field="actual" data-id="${item.id}">
        <span>${p}%</span>
        <span class="status-badge ${p > 110 ? "status-bad" : p > 100 ? "status-mid" : "status-good"}">${p > 100 ? "Vượt" : "Ổn"}</span>
        <button class="delete-btn" data-action="deleteBudget" data-id="${item.id}"><i data-lucide="trash-2"></i></button>
      </div>`;
    }).join("")}
  `;
}

function renderMonthlyEditor() {
  document.getElementById("monthlyEditor").innerHTML = `
    <div class="month-row header"><span>Tháng</span><span>Thu nhập</span><span>Chi tiêu</span><span>Số dư</span></div>
    ${state.monthly.labels.map((label, index) => `<div class="month-row">
      <span>${label}</span>
      <input type="number" min="0" step="10000" value="${state.monthly.income[index]}" data-kind="month" data-field="income" data-index="${index}">
      <input type="number" min="0" step="10000" value="${state.monthly.expense[index]}" data-kind="month" data-field="expense" data-index="${index}">
      <strong>${fmtMoney(state.monthly.income[index] - state.monthly.expense[index])}</strong>
    </div>`).join("")}
  `;
}

function renderGoalEditor() {
  document.getElementById("goalEditor").innerHTML = `
    <div class="edit-row header"><span>Mục tiêu</span><span>Ngân sách</span><span>Đã dùng</span><span>Hạn</span><span>Trạng thái</span><span>Risk</span><span></span></div>
    ${state.projects.map(item => `<div class="edit-row">
      <input value="${escapeAttr(item.name)}" data-kind="project" data-field="name" data-id="${item.id}">
      <input type="number" min="0" step="10000" value="${item.budget}" data-kind="project" data-field="budget" data-id="${item.id}">
      <input type="number" min="0" step="10000" value="${item.spent}" data-kind="project" data-field="spent" data-id="${item.id}">
      <input type="date" value="${item.deadline}" data-kind="project" data-field="deadline" data-id="${item.id}">
      <select data-kind="project" data-field="status" data-id="${item.id}">
        ${["Đang làm","Hoàn thành","Chưa bắt đầu","Trễ hạn"].map(v => `<option ${item.status === v ? "selected" : ""}>${v}</option>`).join("")}
      </select>
      <select data-kind="project" data-field="risk" data-id="${item.id}">
        ${["green","amber","red"].map(v => `<option value="${v}" ${item.risk === v ? "selected" : ""}>${v}</option>`).join("")}
      </select>
      <button class="delete-btn" data-action="deleteGoal" data-id="${item.id}"><i data-lucide="trash-2"></i></button>
    </div>`).join("")}
  `;
}

function renderScheduleEditor() {
  document.getElementById("scheduleEditor").innerHTML = `
    <div class="schedule-edit-grid">
      <div class="label">Khi</div>${state.schedule.days.map(d => `<div class="label">${d}</div>`).join("")}
      ${state.schedule.slots.map((slot, r) => `
        <div class="label">${slot}</div>
        ${state.schedule.days.map((_, c) => `<input value="${escapeAttr(state.schedule.cells[r][c] || "")}" data-kind="schedule" data-row="${r}" data-col="${c}">`).join("")}
      `).join("")}
    </div>
  `;
}

function renderTodoEditor() {
  document.getElementById("todoEditor").innerHTML = state.todos.map(todo => `
    <div class="todo-edit-row">
      <input value="${escapeAttr(todo.text)}" data-kind="todo" data-field="text" data-id="${todo.id}">
      <select data-kind="todo" data-field="pri" data-id="${todo.id}">
        <option value="high" ${todo.pri === "high" ? "selected" : ""}>Cao</option>
        <option value="mid" ${todo.pri === "mid" ? "selected" : ""}>TB</option>
        <option value="low" ${todo.pri === "low" ? "selected" : ""}>Thấp</option>
      </select>
      <select data-kind="todo" data-field="done" data-id="${todo.id}">
        <option value="false" ${!todo.done ? "selected" : ""}>Chưa làm</option>
        <option value="true" ${todo.done ? "selected" : ""}>Xong</option>
      </select>
      <button class="delete-btn" data-action="deleteTodo" data-id="${todo.id}"><i data-lucide="trash-2"></i></button>
    </div>
  `).join("");
}

function renderCharts() {
  const gridColor = state.profile.theme === "dark" ? "rgba(226,232,240,.12)" : "rgba(27,42,74,.08)";
  const labelColor = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim();
  const common = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "bottom", labels: { color: labelColor, boxWidth: 12, usePointStyle: true } } },
    scales: { x: { grid: { display: false }, ticks: { color: labelColor } }, y: { grid: { color: gridColor }, ticks: { color: labelColor, callback: v => compact.format(v) } } }
  };
  drawChart("dailyChart", "line", {
    labels: state.schedule.days,
    datasets: [{ label: "Chi tiêu", data: state.daily, borderColor: "#C62828", backgroundColor: "rgba(198,40,40,.08)", fill: true, tension: .35, pointRadius: 4 }]
  }, common);
  drawChart("donutChart", "doughnut", {
    labels: state.budget.map(b => b.cat),
    datasets: [{ data: state.budget.map(b => b.actual), backgroundColor: ["#1565C0","#00796B","#E65100","#6A1B9A","#2E7D32","#C62828","#546E7A"] }]
  }, { responsive:true, maintainAspectRatio:false, cutout:"62%", plugins:common.plugins });
  drawChart("monthlyChart", "line", {
    labels: state.monthly.labels,
    datasets: [
      { label: "Thu nhập", data: state.monthly.income, borderColor: "#2E7D32", backgroundColor: "rgba(46,125,50,.08)", fill: true, tension:.35 },
      { label: "Chi tiêu", data: state.monthly.expense, borderColor: "#C62828", backgroundColor: "rgba(198,40,40,.06)", fill: true, tension:.35 }
    ]
  }, common);
  const statusCounts = ["Hoàn thành","Đang làm","Chưa bắt đầu","Trễ hạn"].map(label => state.projects.filter(p => p.status === label).length);
  drawChart("goalChart", "doughnut", {
    labels: ["Hoàn thành","Đang làm","Chưa bắt đầu","Trễ hạn"],
    datasets: [{ data: statusCounts, backgroundColor: ["#2E7D32","#1565C0","#546E7A","#C62828"] }]
  }, { responsive:true, maintainAspectRatio:false, cutout:"58%", plugins:common.plugins });
}

function drawChart(id, type, data, options) {
  if (!document.getElementById(id)) return;
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart(document.getElementById(id), { type, data, options });
}

function clearEntryForm() {
  document.getElementById("entryId").value = "";
  document.getElementById("entryDate").value = todayISO();
  document.getElementById("entryType").value = "expense";
  document.getElementById("entryCategory").value = "";
  document.getElementById("entryNote").value = "";
  document.getElementById("entryAmount").value = "";
  document.getElementById("entryMethod").value = "Tiền mặt";
}

function upsertTransaction(event) {
  event.preventDefault();
  const id = document.getElementById("entryId").value || ids();
  const item = {
    id,
    date: document.getElementById("entryDate").value || todayISO(),
    type: document.getElementById("entryType").value,
    category: document.getElementById("entryCategory").value.trim() || "Khác",
    note: document.getElementById("entryNote").value.trim(),
    amount: Number(document.getElementById("entryAmount").value || 0),
    method: document.getElementById("entryMethod").value
  };
  const index = state.transactions.findIndex(t => t.id === id);
  if (index >= 0) state.transactions[index] = item;
  else state.transactions.push(item);
  applyTransactionRollups(new Date(`${item.date}T00:00:00`).getMonth());
  clearEntryForm();
  render();
}

function editTransaction(id) {
  const item = state.transactions.find(t => t.id === id);
  if (!item) return;
  document.getElementById("entryId").value = item.id;
  document.getElementById("entryDate").value = item.date;
  document.getElementById("entryType").value = item.type;
  document.getElementById("entryCategory").value = item.category;
  document.getElementById("entryNote").value = item.note;
  document.getElementById("entryAmount").value = item.amount;
  document.getElementById("entryMethod").value = item.method;
  document.querySelector('[data-tab="daily"]').click();
}

function updateFromInput(el) {
  const kind = el.dataset.kind;
  if (!kind) return false;
  if (kind === "schedule") {
    state.schedule.cells[Number(el.dataset.row)][Number(el.dataset.col)] = el.value;
    return true;
  }
  if (kind === "month") {
    state.monthly[el.dataset.field][Number(el.dataset.index)] = Number(el.value || 0);
    return true;
  }
  if (kind === "profile") {
    if (el.dataset.field === "weekStart") state.weekStart = el.value;
    else state.profile[el.dataset.field] = el.value;
    return true;
  }
  const list = kind === "budget" ? state.budget : kind === "project" ? state.projects : state.todos;
  const item = list.find(x => x.id === el.dataset.id);
  if (!item) return false;
  let value = el.value;
  if (["plan","actual","budget","spent"].includes(el.dataset.field)) value = Number(value || 0);
  if (el.dataset.field === "done") value = value === "true";
  item[el.dataset.field] = value;
  return true;
}

document.addEventListener("change", event => {
  if (updateFromInput(event.target)) render();
});

document.addEventListener("click", event => {
  const btn = event.target.closest("[data-action]");
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (action === "toggleTodo") {
    const todo = state.todos.find(t => t.id === id);
    if (todo) todo.done = !todo.done;
  }
  if (action === "deleteBudget") state.budget = state.budget.filter(x => x.id !== id);
  if (action === "deleteGoal") state.projects = state.projects.filter(x => x.id !== id);
  if (action === "deleteTodo") state.todos = state.todos.filter(x => x.id !== id);
  if (action === "deleteTransaction") {
    const item = state.transactions.find(x => x.id === id);
    state.transactions = state.transactions.filter(x => x.id !== id);
    if (item) applyTransactionRollups(new Date(`${item.date}T00:00:00`).getMonth());
  }
  if (action === "editTransaction") {
    editTransaction(id);
    return;
  }
  render();
});

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab,.view").forEach(el => el.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
    setTimeout(renderCharts, 20);
  });
});

document.getElementById("addBudgetBtn").addEventListener("click", () => {
  state.budget.push({ id: ids(), cat: "Danh mục mới", plan: 0, actual: 0 });
  render();
});
document.getElementById("addGoalBtn").addEventListener("click", () => {
  state.projects.push({ id: ids(), name: "Mục tiêu mới", budget: 0, spent: 0, deadline: "2026-12-31", status: "Chưa bắt đầu", risk: "green" });
  render();
});
document.getElementById("addTodoBtn").addEventListener("click", () => {
  state.todos.push({ id: ids(), text: "Việc mới", pri: "mid", done: false });
  render();
});

document.getElementById("themeToggle").addEventListener("click", () => {
  state.profile.theme = state.profile.theme === "dark" ? "light" : "dark";
  render();
});
document.getElementById("entryForm").addEventListener("submit", upsertTransaction);
document.getElementById("clearEntryBtn").addEventListener("click", () => {
  clearEntryForm();
  renderDaily();
  lucide.createIcons();
});
document.getElementById("entryDate").addEventListener("change", () => {
  renderDaily();
  lucide.createIcons();
});
document.getElementById("transactionSearch").addEventListener("input", () => {
  renderTransactions();
  lucide.createIcons();
});
document.getElementById("transactionTypeFilter").addEventListener("change", () => {
  renderTransactions();
  lucide.createIcons();
});

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `personal-dashboard-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importData(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      state = migrate(JSON.parse(reader.result));
      render();
    } catch {
      alert("File JSON không hợp lệ.");
    }
  };
  reader.readAsText(file);
}

document.getElementById("exportBtn").addEventListener("click", exportData);
document.getElementById("settingsExportBtn").addEventListener("click", exportData);
document.getElementById("importInput").addEventListener("change", e => importData(e.target.files[0]));
document.getElementById("settingsImportInput").addEventListener("change", e => importData(e.target.files[0]));
document.getElementById("resetBtn").addEventListener("click", () => {
  if (confirm("Khôi phục dữ liệu mẫu? Dữ liệu hiện tại trên trình duyệt này sẽ bị thay thế.")) {
    state = clone(seed);
    render();
  }
});

function escapeAttr(value) {
  return String(value).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
}

function escapeHtml(value) {
  return String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}

document.getElementById("dateBadge").textContent = new Date().toLocaleDateString("vi-VN", {
  weekday: "long", day: "2-digit", month: "2-digit", year: "numeric"
});

clearEntryForm();
render();
