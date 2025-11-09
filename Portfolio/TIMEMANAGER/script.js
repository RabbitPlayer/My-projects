document.addEventListener('DOMContentLoaded', function () {
    function $ (id) { return document.getElementById(id); }

    var liveClock = $('liveClock');
    if (liveClock) {
        function updateClock() {
            var d = new Date();
            liveClock.innerHTML = 'Сейчас: ' +
                String(d.getHours()).padStart(2,'0') + ':' +
                String(d.getMinutes()).padStart(2,'0') + ':' +
                String(d.getSeconds()).padStart(2,'0') + ' — ' +
                d.toLocaleDateString();
        }
        updateClock();
        setInterval(updateClock, 1000);
    }

    var getStartedBtn = $('getStartedBtn');
    var plannerSection = $('planner');
    if (getStartedBtn && plannerSection) {
        getStartedBtn.addEventListener('click', function () {
            plannerSection.scrollIntoView({ behavior: 'smooth' });
        });
    }

    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) e.target.classList.add('visible');
            });
        }, { threshold: 0.1 });
        document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    } else {
        document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
    }

    var TASK_KEY = 'tm_tasks';
    var tasks = [];
    try { tasks = JSON.parse(localStorage.getItem(TASK_KEY) || '[]'); } catch (e) { tasks = []; }

    var taskList = $('taskList');
    var titleIn = $('taskTitle');
    var catIn = $('taskCategory');
    var priIn = $('taskPriority');
    var addBtn = $('addTaskBtn');

    function saveTasks() {
        try { localStorage.setItem(TASK_KEY, JSON.stringify(tasks)); } catch (e) {}
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, function (s) {
            return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[s];
        });
    }

    function renderTasks() {
        if (!taskList) return;
        taskList.innerHTML = '';
        tasks.forEach(function (t, idx) {
            var li = document.createElement('li');
            li.className = 'task-item' + (t.done ? ' done' : '');
            var left = document.createElement('div');
            left.innerHTML = '<strong>' + escapeHtml(t.title) + '</strong><div class="task-meta">' +
                escapeHtml(t.category) + ' • ' + escapeHtml(t.priority) + '</div>';
            var right = document.createElement('div');
            var doneBtn = document.createElement('button');
            doneBtn.textContent = t.done ? 'Отменить' : 'Готово';
            doneBtn.addEventListener('click', function () {
                tasks[idx].done = !tasks[idx].done; saveTasks(); renderTasks();
            });
            var delBtn = document.createElement('button');
            delBtn.textContent = 'Удалить';
            delBtn.addEventListener('click', function () {
                tasks.splice(idx, 1); saveTasks(); renderTasks();
            });
            right.appendChild(doneBtn);
            right.appendChild(delBtn);
            li.appendChild(left);
            li.appendChild(right);
            taskList.appendChild(li);
        });
    }

    if (addBtn && titleIn && catIn && priIn) {
        addBtn.addEventListener('click', function () {
            var v = titleIn.value.trim();
            if (!v) { titleIn.focus(); return; }
            tasks.push({ title: v, category: catIn.value, priority: priIn.value, done: false });
            titleIn.value = '';
            saveTasks();
            renderTasks();
        });
    }

    renderTasks();

    var calcBtn = $('calcProductivity');
    var hoursWork = $('hoursWork');
    var hoursStudy = $('hoursStudy');
    var hoursRest = $('hoursRest');
    var hoursFun = $('hoursFun');
    var calcResult = $('calcResult');
    var barProductive = $('prodBarProductive');
    var barUnproductive = $('prodBarUnproductive');
    var percProd = $('prodPercProductive');
    var percUnprod = $('prodPercUnproductive');

    function updateBars(prod, unprod) {
        if (!calcResult) return;
        var total = prod + unprod || 1;
        var p = Math.round((prod / total) * 100);
        var u = Math.round((unprod / total) * 100);
        calcResult.innerHTML = 'Продуктивно: <strong>' + p + '%</strong>, Непродуктивно: <strong>' + u + '%</strong>';
        if (barProductive) barProductive.style.width = p + '%';
        if (barUnproductive) barUnproductive.style.width = u + '%';
        if (percProd) percProd.textContent = p + '%';
        if (percUnprod) percUnprod.textContent = u + '%';
    }

    if (calcBtn && hoursWork && hoursStudy && hoursRest && hoursFun) {
        calcBtn.addEventListener('click', function () {
            var w = Number(hoursWork.value) || 0;
            var s = Number(hoursStudy.value) || 0;
            var r = Number(hoursRest.value) || 0;
            var f = Number(hoursFun.value) || 0;
            updateBars(w + s, r + f);
        });
    }

    updateBars(6, 5);

    var workMinIn = $('workMin');
    var breakMinIn = $('breakMin');
    var timerDisplay = $('timerDisplay');
    var startPom = $('startPom');
    var pausePom = $('pausePom');
    var resetPom = $('resetPom');

    var intervalId = null;
    var remaining = (workMinIn && Number(workMinIn.value) > 0) ? Number(workMinIn.value) * 60 : 1500;
    var mode = 'work';

    function formatTime(s) { return String(Math.floor(s/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0'); }
    function updateTimerDisplay() { if (timerDisplay) timerDisplay.textContent = formatTime(remaining); }

    function startTimer() {
        if (intervalId) return;
        intervalId = setInterval(function () {
            if (remaining > 0) { remaining--; updateTimerDisplay(); }
            else {
                clearInterval(intervalId); intervalId = null;
                mode = (mode === 'work') ? 'break' : 'work';
                var mins = mode === 'work' ? (workMinIn ? Number(workMinIn.value) : 25) : (breakMinIn ? Number(breakMinIn.value) : 5);
                remaining = (mins && !Number.isNaN(mins)) ? mins * 60 : 60;
                document.body.classList.add('body-focus');
                setTimeout(function () { document.body.classList.remove('body-focus'); }, 1500);
                startTimer();
            }
        }, 1000);
    }

    function pauseTimer() { if (intervalId) { clearInterval(intervalId); intervalId = null; } }
    function resetTimer() { pauseTimer(); mode = 'work'; remaining = (workMinIn && Number(workMinIn.value)) ? Number(workMinIn.value) * 60 : 1500; updateTimerDisplay(); }

    if (startPom) startPom.addEventListener('click', startTimer);
    if (pausePom) pausePom.addEventListener('click', pauseTimer);
    if (resetPom) resetPom.addEventListener('click', resetTimer);

    updateTimerDisplay();

    var contactForm = $('contactForm');
    var nameField = $('nameField');
    var emailField = $('emailField');
    var messageField = $('messageField');
    var contactMsg = $('contactMsg');

    function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            if (!contactMsg) return;
            contactMsg.textContent = '';
            if (!nameField || !emailField || !messageField || !nameField.value.trim() || !emailField.value.trim() || !messageField.value.trim()) {
                contactMsg.textContent = 'Заполните все поля.';
                return;
            }
            if (!isEmail(emailField.value)) {
                contactMsg.textContent = 'Неверный email.';
                return;
            }
            contactMsg.textContent = 'Спасибо — сообщение принято (симуляция).';
            contactForm.reset();
            setTimeout(function () { if (contactMsg) contactMsg.textContent = ''; }, 3000);
        });
    }

    var yearEl = $('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
});