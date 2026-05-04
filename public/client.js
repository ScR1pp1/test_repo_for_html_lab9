const apiUrl = '/api/items';

async function loadItems() {
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error('Ошибка загрузки');
    const items = await response.json();
    renderTable(items);
  } catch (err) {
    console.error(err);
    document.getElementById('items-table-body').innerHTML = 
      '<tr><td colspan="4">Ошибка загрузки данных</td></tr>';
  }
}

function renderTable(items) {
  const tbody = document.getElementById('items-table-body');
  if (!items.length) {
    tbody.innerHTML = '<tr><td colspan="4">Нет данных. Добавьте первую запчасть.</td></tr>';
    return;
  }
  tbody.innerHTML = items.map(item => `
    <tr>
      <td>${item.id}</td>
      <td><strong>${escapeHtml(item.name)}</strong></td>
      <td>${escapeHtml(item.description)}</td>
      <td class="actions">
        <button class="btn-edit" data-id="${item.id}">✏️ Редактировать</button>
        <button class="btn-delete" data-id="${item.id}">🗑️ Удалить</button>
      </td>
    </tr>
  `).join('');

  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => editItem(parseInt(btn.dataset.id)));
  });
  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteItem(parseInt(btn.dataset.id)));
  });
}

async function addItem(name, description) {
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description })
  });
  if (!response.ok) throw new Error('Ошибка добавления');
  await loadItems();
}

async function editItem(id) {
  const response = await fetch(`${apiUrl}/${id}`);
  if (!response.ok) throw new Error('Не найдено');
  const item = await response.json();
  document.getElementById('edit-id').value = item.id;
  document.getElementById('edit-name').value = item.name;
  document.getElementById('edit-description').value = item.description;
  document.getElementById('edit-form-container').style.display = 'block';
}

async function updateItem(id, name, description) {
  const response = await fetch(`${apiUrl}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description })
  });
  if (!response.ok) throw new Error('Ошибка обновления');
  await loadItems();
  document.getElementById('edit-form-container').style.display = 'none';
}

async function deleteItem(id) {
  if (!confirm('Удалить запчасть?')) return;
  const response = await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Ошибка удаления');
  await loadItems();
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

document.getElementById('add-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('add-name').value;
  const description = document.getElementById('add-description').value;
  await addItem(name, description);
  document.getElementById('add-name').value = '';
  document.getElementById('add-description').value = '';
});

document.getElementById('edit-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = parseInt(document.getElementById('edit-id').value);
  const name = document.getElementById('edit-name').value;
  const description = document.getElementById('edit-description').value;
  await updateItem(id, name, description);
});

loadItems();