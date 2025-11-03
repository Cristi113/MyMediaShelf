const API_LISTS = '/api/lists';
const API_ITEMS = '/api/items';

const listsUl = document.getElementById('lists');
const listTitle = document.getElementById('list-title');
const listContent = document.getElementById('list-content');
const emptyState = document.getElementById('empty-state');
const tbody = document.querySelector('#lt tbody');
const allItemsSelect = document.getElementById('all-items');

let currentListId = null;

async function fetchLists() {
  const r = await fetch(API_LISTS);
  return r.json();
}

async function fetchAllItems() {
  const r = await fetch(API_ITEMS);
  return r.json();
}

async function paintLists() {
  const data = await fetchLists();
  if (!data.length) {
    listsUl.innerHTML = '<li class="muted">No lists yet.</li>';
    return;
  }
  listsUl.innerHTML = data.map(l => `
    <li data-id="${l.id}" style="display:flex; justify-content:space-between; gap:.5rem; align-items:center;">
      <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
        <span contenteditable="true" data-field="name">${l.name}</span>
      </span>
      <span style="display:flex; gap:.35rem;">
        <button class="btn btn-success btn-sm" data-act="open" data-id="${l.id}" style="min-width:54px;">Open</button>
        <button class="btn btn-primary btn-sm" data-act="save" data-id="${l.id}">💾</button>
        <button class="btn btn-danger  btn-sm" data-act="del"  data-id="${l.id}">🗑</button>
      </span>
    </li>
  `).join('');
}

async function loadListItems(listId) {
  const r = await fetch(`${API_LISTS}/${listId}/items`);
  const data = await r.json();
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="muted">No items in this list.</td></tr>`;
  } else {
    tbody.innerHTML = data.map(it => `
      <tr>
        <td>${it.title}</td>
        <td>${it.type}</td>
        <td>${it.year ?? ''}</td>
        <td>
          <button class="btn btn-danger btn-sm" data-act="rm" data-id="${it.id}">Remove</button>
        </td>
      </tr>
    `).join('');
  }
}

async function selectList(listId, listName) {
  currentListId = listId;
  listTitle.innerHTML = `<span>List: <strong>${listName}</strong></span>`;
  listContent.style.display = '';
  emptyState.style.display = 'none';

  // refresh items in list
  await loadListItems(listId);

  // refresh selectable items
  const allItems = await fetchAllItems();
  allItemsSelect.innerHTML = '<option value="">Select item to add…</option>' +
    allItems.map(it => `<option value="${it.id}">${it.title} (${it.type})</option>`).join('');
}

// create new list
document.getElementById('add').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  if (!name) return;
  const r = await fetch(API_LISTS, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ name })
  });
  if (r.ok) {
    form.reset();
    await paintLists();
  } else {
    alert('Eroare la creare listă');
  }
});

// click on list actions
listsUl.addEventListener('click', async e => {
  const act = e.target.dataset.act;
  if (!act) return;
  const id = e.target.dataset.id;
  const li = e.target.closest('li');
  const nameSpan = li.querySelector('[data-field="name"]');
  const name = nameSpan.textContent.trim();

  if (act === 'open') {
    await selectList(id, name);
  } else if (act === 'save') {
    const r = await fetch(`${API_LISTS}/${id}`, {
      method: 'PUT',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ name })
    });
    if (!r.ok) alert('Eroare la salvare');
  } else if (act === 'del') {
    if (!confirm('Delete this list?')) return;
    const r = await fetch(`${API_LISTS}/${id}`, { method: 'DELETE' });
    if (r.ok) {
      if (currentListId == id) {
        currentListId = null;
        listTitle.innerHTML = 'No list selected';
        listContent.style.display = 'none';
        emptyState.style.display = '';
      }
      await paintLists();
    } else {
      alert('Eroare la ștergere');
    }
  }
});

// add item to selected list
document.getElementById('add-item-to-list').addEventListener('submit', async e => {
  e.preventDefault();
  if (!currentListId) return alert('Selectează mai întâi o listă');
  const itemId = allItemsSelect.value;
  if (!itemId) return;
  const r = await fetch(`${API_LISTS}/${currentListId}/items/${itemId}`, { method: 'POST' });
  if (!r.ok) {
    alert('Eroare sau itemul este deja în listă');
  }
  await loadListItems(currentListId);
});

// remove item from list
document.querySelector('#lt').addEventListener('click', async e => {
  const act = e.target.dataset.act;
  if (act !== 'rm') return;
  const itemId = e.target.dataset.id;
  if (!currentListId) return;
  const r = await fetch(`${API_LISTS}/${currentListId}/items/${itemId}`, { method: 'DELETE' });
  if (!r.ok) alert('Eroare la ștergere din listă');
  await loadListItems(currentListId);
});

// initial paint
paintLists();
