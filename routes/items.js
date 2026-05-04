const express = require('express');
const router = express.Router();
const store = require('../store.js');

router.get('/', (req, res) => {
  const items = store.readItems();
  res.json(items);
});

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const item = store.findItemById(id);
  if (!item) return res.status(404).json({ error: 'Запись не найдена' });
  res.json(item);
});

router.post('/', (req, res) => {
  const { name, description } = req.body;
  if (!name || !description) {
    return res.status(400).json({ error: 'Не заполнены обязательные поля' });
  }
  const newItem = store.addItem({ name, description });
  res.status(201).json(newItem);
});

router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { name, description } = req.body;
  const updated = store.updateItem(id, { name, description });
  if (!updated) return res.status(404).json({ error: 'Запись не найдена' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const deleted = store.deleteItem(id);
  if (!deleted) return res.status(404).json({ error: 'Запись не найдена' });
  res.status(204).send();
});

module.exports = router;