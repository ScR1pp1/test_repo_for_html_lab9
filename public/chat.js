document.addEventListener('DOMContentLoaded', () => {
    const socket = io();

    const loginModal = document.getElementById('login-modal');
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username-input');
    const loginError = document.getElementById('login-error');

    const chatForm = document.getElementById('chat-form');
    const messageInput = document.getElementById('message-input');
    const sendButton = document.getElementById('send-button');
    const messagesList = document.getElementById('messages-list');
    const usersList = document.getElementById('users-list');
    const userCount = document.getElementById('user-count');

    let currentUsername = null;

    socket.on('request name', () => {
        loginModal.style.display = 'flex';
    });

    socket.on('name accepted', (name) => {
        currentUsername = name;
        loginModal.style.display = 'none';
        messageInput.disabled = false;
        sendButton.disabled = false;
        messageInput.focus();
    });

    socket.on('name error', (msg) => {
        loginError.textContent = msg;
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = usernameInput.value;
        loginError.textContent = '';
        socket.emit('set name', name);
    });

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const message = messageInput.value.trim();
        if (message) {
            socket.emit('chat message', message);
            messageInput.value = '';
        }
    });

    socket.on('chat message', (data) => {
        const item = document.createElement('li');
        item.classList.add('message-item');
        
        if (data.system) {
            item.classList.add('system-message');
            item.innerHTML = `
                <span class="message-text">${escapeHtml(data.text)}</span>
            `;
        } else {
            const isOwnMessage = data.userName === currentUsername;
            item.classList.add(isOwnMessage ? 'own-message' : 'other-message');
            item.innerHTML = `
                <span class="message-author">${escapeHtml(data.userName)}</span>
                <span class="message-text">${escapeHtml(data.text)}</span>
            `;
        }
        messagesList.appendChild(item);
        messagesList.scrollTop = messagesList.scrollHeight;
    });

    socket.on('user list', (userArray) => {
        usersList.innerHTML = '';
        userArray.forEach(user => {
            const li = document.createElement('li');
            li.textContent = user;
            if (user === currentUsername) {
                li.classList.add('current-user');
            }
            usersList.appendChild(li);
        });
        userCount.textContent = userArray.length;
    });

    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
});