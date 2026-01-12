// Эмуляция базы данных
let usersDB = [
    { id: 1, name: "Александр Иванов", age: 28, email: "alex@example.com", status: "active" },
    { id: 2, name: "Мария Петрова", age: 34, email: "maria@example.com", status: "active" },
    { id: 3, name: "Дмитрий Сидоров", age: 22, email: "dmitry@example.com", status: "active" },
    { id: 4, name: "Елена Кузнецова", age: 41, email: "elena@example.com", status: "inactive" },
    { id: 5, name: "Сергей Васильев", age: 29, email: "sergey@example.com", status: "active" }
];

// Текущий ID для удаления
let currentDeleteId = null;

// DOM элементы
const usersTable = document.getElementById('users-table');
const searchInput = document.getElementById('search-input');
const refreshBtn = document.getElementById('refresh-btn');
const addForm = document.getElementById('add-form');
const editForm = document.getElementById('edit-form');
const clearFormBtn = document.getElementById('clear-form');
const deleteModal = document.getElementById('delete-modal');
const confirmDeleteBtn = document.getElementById('confirm-delete');
const cancelDeleteBtn = document.getElementById('cancel-delete');
const demoBtn = document.getElementById('demo-btn');
const addMessage = document.getElementById('add-message');
const editMessage = document.getElementById('edit-message');
const totalUsers = document.getElementById('total-users');

// Показать уведомление
function showNotification(title, text, type = 'info') {
    const container = document.getElementById('notification-container');
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <div class="notification-content">
            <p>${title}</p>
            <span>${text}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    container.appendChild(notification);
    
    // Закрытие уведомления
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Автоматическое закрытие
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => notification.remove(), 300);
        }
    }, 4000);
}

// Отобразить таблицу пользователей
function renderUsersTable(filter = '') {
    let filteredUsers = [...usersDB];
    
    // Применяем фильтр поиска
    if (filter.trim()) {
        const searchTerm = filter.toLowerCase();
        filteredUsers = filteredUsers.filter(user =>
            user.name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm) ||
            user.id.toString().includes(searchTerm)
        );
    }
    
    // Обновляем счетчик
    totalUsers.textContent = filteredUsers.length;
    
    // Очищаем таблицу
    usersTable.innerHTML = '';
    
    if (filteredUsers.length === 0) {
        usersTable.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px; color: var(--gray);">
                    <i class="fas fa-search" style="font-size: 48px; margin-bottom: 20px; display: block; opacity: 0.5;"></i>
                    <h3 style="margin-bottom: 10px;">Пользователи не найдены</h3>
                    <p>Попробуйте изменить параметры поиска</p>
                </td>
            </tr>
        `;
        return;
    }
    
    // Заполняем таблицу данными
    filteredUsers.forEach(user => {
        const row = document.createElement('tr');
        
        // Определяем цвет статуса
        const statusClass = user.status === 'active' ? 'active' : 'inactive';
        const statusText = user.status === 'active' ? 'Активен' : 'Неактивен';
        
        row.innerHTML = `
            <td>
                <span class="user-id">#${user.id}</span>
            </td>
            <td>
                <div class="user-info">
                    <div class="user-avatar-small">
                        <i class="fas fa-user"></i>
                    </div>
                    <div>
                        <div class="user-name">${user.name}</div>
                        <div class="user-email">${user.email}</div>
                    </div>
                </div>
            </td>
            <td>
                <span class="user-age">${user.age} лет</span>
            </td>
            <td>
                <a href="mailto:${user.email}" class="email-link">${user.email}</a>
            </td>
            <td>
                <span class="status ${statusClass}">${statusText}</span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-table btn-edit" data-id="${user.id}">
                        <i class="fas fa-edit"></i>
                        Изменить
                    </button>
                    <button class="btn-table btn-delete" data-id="${user.id}">
                        <i class="fas fa-trash"></i>
                        Удалить
                    </button>
                </div>
            </td>
        `;
        
        usersTable.appendChild(row);
    });
    
    // Добавляем стили для элементов таблицы
    addTableStyles();
    
    // Добавляем обработчики событий
    attachTableEventListeners();
}

// Добавить стили для таблицы
function addTableStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .user-id {
            background: rgba(99, 102, 241, 0.1);
            color: var(--primary);
            padding: 5px 12px;
            border-radius: 20px;
            font-weight: 600;
            font-size: 12px;
        }
        
        .user-info {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        
        .user-avatar-small {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 16px;
        }
        
        .user-name {
            font-weight: 600;
            color: var(--dark);
        }
        
        .user-email {
            font-size: 12px;
            color: var(--gray);
        }
        
        .user-age {
            font-weight: 600;
            color: var(--dark);
        }
        
        .email-link {
            color: var(--primary);
            text-decoration: none;
            transition: var(--transition);
        }
        
        .email-link:hover {
            color: var(--primary-dark);
            text-decoration: underline;
        }
    `;
    
    if (!document.querySelector('#table-styles')) {
        style.id = 'table-styles';
        document.head.appendChild(style);
    }
}

// Привязать обработчики событий к таблице
function attachTableEventListeners() {
    // Кнопки редактирования
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const userId = parseInt(e.currentTarget.dataset.id);
            fillEditForm(userId);
            
            // Плавная прокрутка к форме
            document.querySelector('.form-card:nth-child(2)').scrollIntoView({ 
                behavior: 'smooth',
                block: 'center'
            });
        });
    });
    
    // Кнопки удаления
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const userId = parseInt(e.currentTarget.dataset.id);
            openDeleteModal(userId);
        });
    });
}

// Заполнить форму редактирования
function fillEditForm(userId) {
    const user = usersDB.find(u => u.id === userId);
    
    if (user) {
        document.getElementById('edit-id').value = user.id;
        document.getElementById('edit-name').value = user.name;
        document.getElementById('edit-age').value = user.age;
        document.getElementById('edit-email').value = user.email;
        
        // Скрываем предыдущие сообщения
        editMessage.style.display = 'none';
        
        // Анимация подсветки формы
        const formCard = editForm.closest('.form-card');
        formCard.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.3)';
        
        setTimeout(() => {
            formCard.style.boxShadow = '';
        }, 1000);
    }
}

// Открыть модальное окно удаления
function openDeleteModal(userId) {
    const user = usersDB.find(u => u.id === userId);
    
    if (user) {
        currentDeleteId = userId;
        document.getElementById('delete-message').textContent = 
            `Вы действительно хотите удалить пользователя "${user.name}"?`;
        
        deleteModal.style.display = 'flex';
    }
}

// Закрыть модальное окно удаления
function closeDeleteModal() {
    deleteModal.style.display = 'none';
    currentDeleteId = null;
}

// Добавить пользователя (эмуляция AJAX)
async function addUser(userData) {
    return new Promise((resolve, reject) => {
        // Эмуляция задержки сети
        setTimeout(() => {
            try {
                // Валидация данных
                if (!userData.name || !userData.age || !userData.email) {
                    throw new Error('Все поля обязательны для заполнения');
                }
                
                if (userData.age < 1 || userData.age > 120) {
                    throw new Error('Возраст должен быть от 1 до 120 лет');
                }
                
                // Генерация нового ID
                const newId = usersDB.length > 0 
                    ? Math.max(...usersDB.map(u => u.id)) + 1 
                    : 1;
                
                // Создание нового пользователя
                const newUser = {
                    id: newId,
                    name: userData.name,
                    age: parseInt(userData.age),
                    email: userData.email,
                    status: 'active'
                };
                
                // Добавление в базу
                usersDB.push(newUser);
                
                // Успешный результат
                resolve(newUser);
            } catch (error) {
                reject(error);
            }
        }, 800); // Задержка 800ms
    });
}

// Обновить пользователя (эмуляция AJAX)
async function updateUser(userId, userData) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                // Поиск пользователя
                const index = usersDB.findIndex(u => u.id === parseInt(userId));
                
                if (index === -1) {
                    throw new Error(`Пользователь с ID ${userId} не найден`);
                }
                
                // Валидация данных
                if (!userData.name || !userData.age || !userData.email) {
                    throw new Error('Все поля обязательны для заполнения');
                }
                
                if (userData.age < 1 || userData.age > 120) {
                    throw new Error('Возраст должен быть от 1 до 120 лет');
                }
                
                // Обновление данных
                usersDB[index] = {
                    ...usersDB[index],
                    name: userData.name,
                    age: parseInt(userData.age),
                    email: userData.email
                };
                
                resolve(usersDB[index]);
            } catch (error) {
                reject(error);
            }
        }, 800);
    });
}

// Удалить пользователя (эмуляция AJAX)
async function deleteUser(userId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const index = usersDB.findIndex(u => u.id === userId);
                
                if (index === -1) {
                    throw new Error('Пользователь не найден');
                }
                
                const deletedUser = usersDB.splice(index, 1)[0];
                resolve(deletedUser);
            } catch (error) {
                reject(error);
            }
        }, 800);
    });
}

// Загрузить демо-данные
function loadDemoData() {
    usersDB = [
        { id: 1, name: "Александр Иванов", age: 28, email: "alex@example.com", status: "active" },
        { id: 2, name: "Мария Петрова", age: 34, email: "maria@example.com", status: "active" },
        { id: 3, name: "Дмитрий Сидоров", age: 22, email: "dmitry@example.com", status: "active" },
        { id: 4, name: "Елена Кузнецова", age: 41, email: "elena@example.com", status: "inactive" },
        { id: 5, name: "Сергей Васильев", age: 29, email: "sergey@example.com", status: "active" },
        { id: 6, name: "Анна Васнецова", age: 31, email: "anna@example.com", status: "active" },
        { id: 7, name: "Михаил Орлов", age: 45, email: "mikhail@example.com", status: "inactive" },
        { id: 8, name: "Ольга Николаева", age: 27, email: "olga@example.com", status: "active" }
    ];
    
    renderUsersTable(searchInput.value);
    showNotification('Демо-данные загружены', 'В таблицу добавлены тестовые данные', 'success');
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    // Инициализация таблицы
    renderUsersTable();
    
    // Поиск
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            renderUsersTable(e.target.value);
        }, 300);
    });
    
    // Обновление данных
    refreshBtn.addEventListener('click', () => {
        // Анимация кнопки
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        refreshBtn.disabled = true;
        
        // Эмуляция обновления данных
        setTimeout(() => {
            renderUsersTable(searchInput.value);
            
            // Возвращаем кнопку в исходное состояние
            setTimeout(() => {
                refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i>';
                refreshBtn.disabled = false;
            }, 500);
            
            showNotification('Данные обновлены', 'Таблица успешно обновлена', 'success');
        }, 1000);
    });
    
    // Добавление пользователя
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const userData = Object.fromEntries(formData.entries());
        
        try {
            // Показываем состояние загрузки
            const submitBtn = addForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Добавление...';
            submitBtn.disabled = true;
            
            // Добавляем пользователя
            const newUser = await addUser(userData);
            
            // Обновляем таблицу
            renderUsersTable(searchInput.value);
            
            // Показываем сообщение об успехе
            addMessage.textContent = `Пользователь "${newUser.name}" успешно добавлен`;
            addMessage.className = 'message success';
            addMessage.style.display = 'block';
            
            // Очищаем форму
            addForm.reset();
            
            // Показываем уведомление
            showNotification('Пользователь добавлен', `Добавлен новый пользователь: ${newUser.name}`, 'success');
            
            // Восстанавливаем кнопку
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }, 500);
            
            // Скрываем сообщение через 5 секунд
            setTimeout(() => {
                addMessage.style.display = 'none';
            }, 5000);
            
        } catch (error) {
            addMessage.textContent = error.message;
            addMessage.className = 'message error';
            addMessage.style.display = 'block';
            
            // Восстанавливаем кнопку
            const submitBtn = addForm.querySelector('button[type="submit"]');
            submitBtn.innerHTML = '<i class="fas fa-plus-circle"></i> Добавить пользователя';
            submitBtn.disabled = false;
        }
    });
    
    // Редактирование пользователя
    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const userData = Object.fromEntries(formData.entries());
        
        try {
            // Показываем состояние загрузки
            const submitBtn = editForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Сохранение...';
            submitBtn.disabled = true;
            
            // Обновляем пользователя
            const updatedUser = await updateUser(userData.id, userData);
            
            // Обновляем таблицу
            renderUsersTable(searchInput.value);
            
            // Показываем сообщение об успехе
            editMessage.textContent = `Данные пользователя "${updatedUser.name}" обновлены`;
            editMessage.className = 'message success';
            editMessage.style.display = 'block';
            
            // Показываем уведомление
            showNotification('Данные обновлены', `Информация о пользователе обновлена`, 'success');
            
            // Восстанавливаем кнопку
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }, 500);
            
            // Скрываем сообщение через 5 секунд
            setTimeout(() => {
                editMessage.style.display = 'none';
            }, 5000);
            
        } catch (error) {
            editMessage.textContent = error.message;
            editMessage.className = 'message error';
            editMessage.style.display = 'block';
            
            // Восстанавливаем кнопку
            const submitBtn = editForm.querySelector('button[type="submit"]');
            submitBtn.innerHTML = '<i class="fas fa-save"></i> Сохранить изменения';
            submitBtn.disabled = false;
        }
    });
    
    // Очистка формы редактирования
    clearFormBtn.addEventListener('click', () => {
        editForm.reset();
        editMessage.style.display = 'none';
    });
    
    // Удаление пользователя
    confirmDeleteBtn.addEventListener('click', async () => {
        if (currentDeleteId !== null) {
            try {
                // Показываем состояние загрузки
                confirmDeleteBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
                confirmDeleteBtn.disabled = true;
                
                // Удаляем пользователя
                const deletedUser = await deleteUser(currentDeleteId);
                
                // Закрываем модальное окно
                closeDeleteModal();
                
                // Обновляем таблицу
                renderUsersTable(searchInput.value);
                
                // Показываем уведомление
                showNotification('Пользователь удалён', `Пользователь "${deletedUser.name}" удалён из базы данных`, 'success');
                
            } catch (error) {
                showNotification('Ошибка удаления', error.message, 'error');
                closeDeleteModal();
            }
        }
    });
    
    // Отмена удаления
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    
    // Закрытие модального окна
    document.querySelector('.modal-close').addEventListener('click', closeDeleteModal);
    
    // Клик вне модального окна
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) {
            closeDeleteModal();
        }
    });
    
    // Демо-данные
    demoBtn.addEventListener('click', loadDemoData);
    
    // Эмуляция изменения статуса подключения
    const statusIndicator = document.querySelector('.status-indicator');
    const statusTitle = document.querySelector('.status-title');
    
    setInterval(() => {
        // 95% времени показываем онлайн статус
        if (Math.random() < 0.95) {
            statusIndicator.style.background = 'var(--success)';
            statusIndicator.style.boxShadow = '0 0 10px var(--success)';
            statusTitle.textContent = 'Подключено';
        } else {
            // 5% времени показываем проблему с подключением
            statusIndicator.style.background = 'var(--warning)';
            statusIndicator.style.boxShadow = '0 0 10px var(--warning)';
            statusTitle.textContent = 'Нестабильно';
            
            // Через 2 секунды возвращаем онлайн статус
            setTimeout(() => {
                statusIndicator.style.background = 'var(--success)';
                statusIndicator.style.boxShadow = '0 0 10px var(--success)';
                statusTitle.textContent = 'Подключено';
            }, 2000);
        }
    }, 10000);
    
    // Добавляем анимации для загрузки
    document.querySelectorAll('.form-card').forEach((card, index) => {
        card.style.animation = `fadeInUp 0.5s ease ${index * 0.1}s both`;
    });
});