const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'db.json');

function readItems() {
  const data = fs.readFileSync(dbPath, 'utf8');
  const parsed = JSON.parse(data);
  return parsed.items;
}

function writeItems(items) {
  const data = JSON.stringify({ items }, null, 2);
  fs.writeFileSync(dbPath, data, 'utf8');
}

function findItemById(id) {
  const items = readItems();
  return items.find(item => item.id === id);
}

function addItem(newItem) {
  const items = readItems();
  const nextId = items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
  const item = { id: nextId, ...newItem };
  items.push(item);
  writeItems(items);
  return item;
}

function updateItem(id, updatedData) {
  const items = readItems();
  const index = items.findIndex(item => item.id === id);
  if (index === -1) return null;
  items[index] = { ...items[index], ...updatedData, id };
  writeItems(items);
  return items[index];
}

function deleteItem(id) {
  const items = readItems();
  const newItems = items.filter(item => item.id !== id);
  if (newItems.length === items.length) return false;
  writeItems(newItems);
  return true;
}

module.exports = {
  readItems,
  findItemById,
  addItem,
  updateItem,
  deleteItem
};