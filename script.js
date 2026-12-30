const KEY='taskflow-tasks-v1';
const $=s=>document.querySelector(s);
const form=$('#taskForm'),input=$('#taskInput'),list=$('#taskList'),empty=$('#emptyState');
let tasks=loadTasks(),filter='all',editingId=null;
$('#todayLabel').textContent=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric'}).format(new Date());
function loadTasks(){try{const data=JSON.parse(localStorage.getItem(KEY));return Array.isArray(data)?data.filter(t=>t&&typeof t.id==='string'&&typeof t.text==='string'&&typeof t.completed==='boolean'):[]}catch(e){console.warn('Saved tasks could not be read',e);return[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks))}catch(e){message('Could not save tasks in this browser.');console.error(e)}}
function message(text){$('#statusMessage').textContent=text;clearTimeout(message.timer);message.timer=setTimeout(()=>$('#statusMessage').textContent='',2400)}
function render(){
 const visible=tasks.filter(t=>filter==='all'||(filter==='active'&&!t.completed)||(filter==='completed'&&t.completed));
 list.replaceChildren();
 visible.forEach(t=>{
  const li=document.createElement('li');li.className='task-item'+(t.completed?' completed':'');li.dataset.id=t.id;
  const check=document.createElement('input');check.type='checkbox';check.className='task-check';check.checked=t.completed;check.dataset.action='toggle';check.setAttribute('aria-label','Toggle task completion');
  const text=document.createElement('span');text.className='task-text';text.textContent=t.text;
  const actions=document.createElement('div');actions.className='task-actions';
  const edit=document.createElement('button');edit.type='button';edit.className='icon';edit.dataset.action='edit';edit.textContent='✎';edit.title='Edit task';edit.setAttribute('aria-label','Edit task');
  const del=document.createElement('button');del.type='button';del.className='icon delete';del.dataset.action='delete';del.textContent='×';del.title='Delete task';del.setAttribute('aria-label','Delete task');
  actions.append(edit,del);li.append(check,text,actions);list.append(li);
 });
 const done=tasks.filter(t=>t.completed).length,active=tasks.length-done,pct=tasks.length?Math.round(done/tasks.length*100):0;
 $('#allCount').textContent=tasks.length;$('#activeCount').textContent=active;$('#completedCount').textContent=done;
 $('#taskSummary').textContent=`${active} ${active===1?'task':'tasks'} to focus on`;
 $('#progressFill').style.width=pct+'%';$('#progressText').textContent=pct+'% complete';
 empty.hidden=visible.length>0;
 empty.querySelector('h3').textContent=tasks.length?(visible.length?'':`No ${filter} tasks`):'Nothing on your list yet';
 empty.querySelector('p').textContent=tasks.length?'Try another filter to see your tasks.':'Add a task above and it will show up here.';
 document.querySelectorAll('[data-filter]').forEach(b=>{const on=b.dataset.filter===filter;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});
 $('#clearCompleted').disabled=done===0;$('#clearCompleted').style.opacity=done===0?'.45':'1';
}
form.addEventListener('submit',e=>{e.preventDefault();const text=input.value.trim();if(!text){message('Please enter a task first.');input.focus();return}tasks.unshift({id:Date.now()+'-'+Math.random().toString(16).slice(2),text,completed:false});save();render();form.reset();input.focus();message('Task added.')});
// Event delegation handles edit and delete for all dynamically-created task rows.
list.addEventListener('click',e=>{const button=e.target.closest('button[data-action]');if(!button)return;const row=button.closest('.task-item'),task=tasks.find(t=>t.id===row?.dataset.id);if(!task)return;if(button.dataset.action==='edit'){editingId=task.id;$('#editInput').value=task.text;$('#editDialog').showModal();$('#editInput').focus()}if(button.dataset.action==='delete'){tasks=tasks.filter(t=>t.id!==task.id);save();render();message('Task deleted.')}});
list.addEventListener('change',e=>{if(!e.target.matches('[data-action="toggle"]'))return;const row=e.target.closest('.task-item'),task=tasks.find(t=>t.id===row?.dataset.id);if(!task)return;task.completed=e.target.checked;save();render();message(task.completed?'Task completed.':'Task marked active.')});
$('.filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;render()});
$('#clearCompleted').addEventListener('click',()=>{const n=tasks.filter(t=>t.completed).length;if(!n)return;tasks=tasks.filter(t=>!t.completed);save();render();message(`${n} completed ${n===1?'task':'tasks'} cleared.`)});
$('#editForm').addEventListener('submit',e=>{e.preventDefault();const task=tasks.find(t=>t.id===editingId),text=$('#editInput').value.trim();if(!task||!text)return;task.text=text;save();render();$('#editDialog').close();editingId=null;message('Task updated.')});
function closeEdit(){editingId=null;$('#editDialog').close()}
$('#cancelEdit').addEventListener('click',closeEdit);
$('#editDialog').addEventListener('click',e=>{if(e.target===$('#editDialog'))closeEdit()});
render();
