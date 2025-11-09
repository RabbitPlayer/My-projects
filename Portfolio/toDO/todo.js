function addTask() {
    const input = document.getElementById('taskInput');
    const ul = document.getElementById('list');
    const li = document.createElement('li')
    const text = input.value;
    if (text === '') return;
    li.textContent = text;
    li.onclick = function(){
        li.classList.toggle('completed');
    };
    const deleteBtn = document.createElement('span');
    deleteBtn.textContent = '✕';
    deleteBtn.className = 'delete-Btn';
    deleteBtn.onclick = function(){
        ul.removeChild(li);
    };
    li.appendChild(deleteBtn);
    ul.appendChild(li);
    input.value = '';
}
document.getElementById('addTask').onclick = addTask;
document.getElementById('taskInput').addEventListener('keydown', function(event) {
    if (event.key === 'Enter') addTask();
});