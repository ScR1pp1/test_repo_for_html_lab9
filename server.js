const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const bodyParser = require('body-parser');
const path = require('path');
const itemsRouter = require('./routes/items');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use('/api/items', itemsRouter);

function filterItems(items, search) {
    if (!search) return items;
    const lowerSearch = search.toLowerCase();
    return items.filter(item =>
        item.name.toLowerCase().includes(lowerSearch)
    );
}

function sortItems(items, sort, order) {
    if (sort !== 'name') return items;
    const sorted = [...items];
    sorted.sort((a, b) => {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        if (nameA < nameB) return order === 'asc' ? -1 : 1;
        if (nameA > nameB) return order === 'asc' ? 1 : -1;
        return 0;
    });
    return sorted;
}

function paginateItems(items, page, itemsPerPage = 5) {
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedItems = items.slice(start, end);
    const totalPages = Math.ceil(items.length / itemsPerPage);
    return { paginatedItems, totalPages };
}

app.get('/', (req, res) => {
    const store = require('./store.js');
    let items = store.readItems();
    let { page, search, sort, order } = req.query;
    page = parseInt(page) || 1;
    search = search || '';
    sort = sort || 'name';
    order = order === 'desc' ? 'desc' : 'asc';

    items = filterItems(items, search);
    items = sortItems(items, sort, order);
    const itemsPerPage = 5;
    const { paginatedItems, totalPages } = paginateItems(items, page, itemsPerPage);

    res.render('index', {
        items: paginatedItems,
        currentPage: page,
        totalPages: totalPages,
        searchQuery: search,
        sortField: sort,
        sortOrder: order,
        itemsPerPage: itemsPerPage
    });
});

app.get('/add', (req, res) => {
    res.render('edit', { item: null, action: '/add', method: 'POST' });
});

app.post('/add', (req, res) => {
    const store = require('./store.js');
    const { name, description } = req.body;
    if (name && description) {
        store.addItem({ name, description });
    }
    res.redirect('/');
});

app.get('/edit/:id', (req, res) => {
    const store = require('./store.js');
    const id = parseInt(req.params.id);
    const item = store.findItemById(id);
    if (!item) return res.status(404).send('Запись не найдена');
    res.render('edit', { item, action: `/edit/${id}`, method: 'POST' });
});

app.post('/edit/:id', (req, res) => {
    const store = require('./store.js');
    const id = parseInt(req.params.id);
    const { name, description } = req.body;
    store.updateItem(id, { name, description });
    res.redirect('/');
});

app.get('/delete/:id', (req, res) => {
    const store = require('./store.js');
    const id = parseInt(req.params.id);
    store.deleteItem(id);
    res.redirect('/');
});

app.get('/chat', (req, res) => {
    res.render('chat');
});

const users = new Set();

io.on('connection', (socket) => {
    console.log(`Новое подключение: ${socket.id}`);

    socket.emit('request name');

    socket.on('set name', (name) => {
        const trimmedName = name.trim();
        if (trimmedName && !users.has(trimmedName)) {
            users.add(trimmedName);
            socket.userName = trimmedName;
            socket.emit('name accepted', trimmedName);
            
            io.emit('user list', Array.from(users));
            
            io.emit('chat message', {
                userName: 'Система',
                text: `Пользователь ${trimmedName} присоединился к чату.`,
                system: true
            });
        } else if (!trimmedName) {
            socket.emit('name error', 'Имя не может быть пустым.');
        } else {
            socket.emit('name error', 'Это имя уже используется. Выберите другое.');
        }
    });

    socket.on('chat message', (msg) => {
        if (socket.userName) {
            io.emit('chat message', {
                userName: socket.userName,
                text: msg,
                system: false
            });
        }
    });

    socket.on('disconnect', () => {
        console.log(`Отключение: ${socket.id}`);
        if (socket.userName) {
            users.delete(socket.userName);
            io.emit('user list', Array.from(users));
            io.emit('chat message', {
                userName: 'Система',
                text: `Пользователь ${socket.userName} покинул чат.`,
                system: true
            });
        }
    });
});

server.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});