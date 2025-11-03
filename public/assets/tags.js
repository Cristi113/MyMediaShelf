const API = '/api/tags';
const tbody = document.querySelector('#t tbody');

async function load() {
  const data = await (await fetch(API)).json();
  tbody.innerHTML = data.map(t => `
    <tr>
      <td contenteditable data-f="name" data-id="${t.id}">${t.name}</td>
      <td>
        <button class="btn btn-primary btn-sm" data-act="save" data-id="${t.id}">💾 Save</button>
        <button class="btn btn-danger btn-sm"  data-act="del"  data-id="${t.id}">🗑 Delete</button>
      </td>

    </tr>
  `).join('');
}

document.getElementById('add').addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = Object.fromEntries(fd.entries());
  const res = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
  if (res.ok) { e.target.reset(); load(); } else alert('Eroare (tag duplicat?)');
});

tbody.addEventListener('click', async e => {
  const id = e.target.dataset.id;
  const act = e.target.dataset.act;
  if (!id) return;
  if (act === 'del') {
    if (!confirm('Ștergi tag-ul?')) return;
    const r = await fetch(`${API}/${id}`, { method:'DELETE' });
    if (r.status===204) load(); else alert('Eroare la ștergere');
  }
  if (act === 'save') {
    const row = e.target.closest('tr');
    const data = {};
    row.querySelectorAll('[data-f]').forEach(cell => data[cell.dataset.f] = cell.innerText.trim());
    const r = await fetch(`${API}/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) });
    if (r.ok) load(); else alert('Eroare la update');
  }
});

load();