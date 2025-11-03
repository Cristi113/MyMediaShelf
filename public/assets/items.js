
const API_ITEMS = '/api/items';
const API_TAGS  = '/api/tags';
const tbody = document.querySelector('#t tbody');

let ALL_TAGS = [];

async function fetchAllTags() {
  const res = await fetch(API_TAGS);
  ALL_TAGS = await res.json();
}

function tagPills(tags, itemId) {
  if (!tags || !tags.length) return '<span class="muted">none</span>';
  return tags.map(t => `
    <span class="pill" data-tag-id="${t.id}">
      ${t.name}
      <button class="x" title="Remove" data-act="untag" data-id="${itemId}" data-tag-id="${t.id}">×</button>
    </span>
  `).join(' ');
}

function addTagSelect(currentTags, itemId) {
  const currentIds = new Set((currentTags||[]).map(t => t.id));
  const available = ALL_TAGS.filter(t => !currentIds.has(t.id));
  if (available.length === 0) return '<span class="muted">—</span>';
  const opts = ['<option value="">+ add tag…</option>'].concat(
    available.map(t => `<option value="${t.id}">${t.name}</option>`)
  ).join('');
  return `<select class="tag-add" data-id="${itemId}">${opts}</select>`;
}

async function load() {
  if (!ALL_TAGS.length) await fetchAllTags();

  const q = document.getElementById('q')?.value.trim() || '';
  const type = document.getElementById('type')?.value || '';
  const status = document.getElementById('status')?.value || '';
  const favorite = document.getElementById('favorite')?.checked ? 1 : '';

  const url = new URL(API_ITEMS, location.origin);
  if (q) url.searchParams.set('q', q);
  if (type) url.searchParams.set('type', type);
  if (status) url.searchParams.set('status', status);
  if (favorite !== '') url.searchParams.set('favorite', favorite);

  const items = await (await fetch(url)).json();

  const withTags = await Promise.all(items.map(async it => {
    const r = await fetch(`${API_ITEMS}/${it.id}/tags`);
    const tags = await r.json();
    return { ...it, tags };
  }));

  tbody.innerHTML = withTags.map((it, idx) => `
    <tr data-row-id="${it.id}">
      <td>${idx+1}</td>
      <td contenteditable="true" data-f="title">${it.title}</td>
      <td contenteditable="true" data-f="type">${it.type}</td>
      <td contenteditable="true" data-f="year">${it.year ?? ''}</td>
      <td contenteditable="true" data-f="status">${it.status ?? ''}</td>
      <td><input type="checkbox" data-f="favorite" ${it.favorite ? 'checked' : ''}></td>
      <td contenteditable="true" data-f="rating">${it.rating ?? ''}</td>
      <td contenteditable="true" data-f="comment">${it.comment ?? ''}</td>
      <td>
        <div class="tagbox">
          ${tagPills(it.tags, it.id)}
          ${addTagSelect(it.tags, it.id)}
        </div>
      </td>
      <td>
        <button class="btn btn-primary btn-sm" data-act="save" data-id="${it.id}">💾 Save</button>
        <button class="btn btn-danger  btn-sm" data-act="del"  data-id="${it.id}">🗑 Delete</button>
      </td>
    </tr>
  `).join('');
}

document.addEventListener('input', (e) => {
});

document.addEventListener('change', async (e) => {
  if (e.target.matches('#q, #type, #status, #favorite')) {
    load();
  }
  if (e.target.matches('.tag-add')) {
    const itemId = e.target.dataset.id;
    const tagId = e.target.value;
    if (!tagId) return;
    const r = await fetch(`${API_ITEMS}/${itemId}/tags/${tagId}`, { method:'POST' });
    if (!r.ok) { alert('Nu s-a putut adăuga tag-ul (poate există deja).'); return; }
    await load();
  }
});

document.addEventListener('click', async (e) => {
  const act = e.target.dataset.act;
  const id  = e.target.dataset.id;
  if (!act) return;

  if (act === 'del') {
    if (!confirm('Ștergi acest item?')) return;
    const r = await fetch(`${API_ITEMS}/${id}`, { method:'DELETE' });
    if (r.status===204) load(); else alert('Eroare la ștergere');
    return;
  }

  if (act === 'save') {
    const row = e.target.closest('tr');
    const data = {};
    row.querySelectorAll('[data-f]').forEach(el => {
      const f = el.dataset.f;
      if (el.tagName === 'INPUT' && el.type === 'checkbox') data[f] = el.checked ? 1 : 0;
      else data[f] = el.innerText.trim();
    });
    if (data.year) data.year = Number(data.year);
    if (data.rating) data.rating = Number(data.rating);
    const r = await fetch(`${API_ITEMS}/${id}`, {
      method:'PUT',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(data)
    });
    if (r.ok) load(); else alert('Eroare la update');
    return;
  }

  if (act === 'untag') {
    const tagId = e.target.dataset.tagId;
    const r = await fetch(`${API_ITEMS}/${id}/tags/${tagId}`, { method:'DELETE' });
    if (r.status===204) load(); else alert('Eroare la ștergerea tag-ului');
    return;
  }
});

const addForm = document.getElementById('add');
if (addForm) {
  addForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(addForm);
    const payload = Object.fromEntries(form.entries());
    if (payload.year) payload.year = Number(payload.year);
    payload.favorite = addForm.querySelector('[name="favorite"]').checked ? 1 : 0;
    if (payload.rating) payload.rating = Number(payload.rating);
    const r = await fetch(API_ITEMS, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    if (r.ok) {
      addForm.reset();
      await load();
    } else {
      alert('Eroare la adăugare');
    }
  });
}

load();