document.addEventListener('DOMContentLoaded', () => {
    const infoForm = document.getElementById('info-form');
    const inputSection = document.getElementById('input-section');
    const resultSection = document.getElementById('result-section');
    const resetBtn = document.getElementById('reset-btn');
    
    const modal = document.getElementById('meal-modal');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalOverlay = modal.querySelector('.modal-overlay');
    const mealListEl = document.getElementById('meal-list');
    const modalTitle = document.getElementById('modal-title');

    const favoritesModal = document.getElementById('favorites-modal');
    const favoritesBtn = document.getElementById('favorites-btn');
    const favoritesCloseBtn = document.getElementById('favorites-close');
    const favoritesListEl = document.getElementById('favorites-list');
    const favCountEl = document.getElementById('fav-count');

    const dailyPlanEl = document.getElementById('daily-plan');
    const weeklyPlanEl = document.getElementById('weekly-plan');
    const weeklyGridEl = document.getElementById('weekly-grid');
    const weekLabelEl = document.getElementById('week-label');
    const prevWeekBtn = document.getElementById('prev-week');
    const nextWeekBtn = document.getElementById('next-week');

    const meals = {
        breakfast: [
            { id: 'b1', name: "燕麦粥 + 煮鸡蛋 + 苹果", baseCal: 350 },
            { id: 'b2', name: "全麦面包 + 牛奶 + 煎蛋", baseCal: 400 },
            { id: 'b3', name: "希腊酸奶 + 坚果 + 蓝莓", baseCal: 300 },
            { id: 'b4', name: "玉米段 + 豆浆 + 茶叶蛋", baseCal: 320 },
            { id: 'b5', name: "紫薯 + 无糖酸奶 + 橙子", baseCal: 280 },
            { id: 'b6', name: "小米粥 + 肉松 + 黄瓜", baseCal: 330 },
            { id: 'b7', name: "鸡蛋灌饼 + 豆浆 + 香蕉", baseCal: 380 }
        ],
        lunch: [
            { id: 'l1', name: "鸡胸肉沙拉 + 糙米饭", baseCal: 500 },
            { id: 'l2', name: "煎三文鱼 + 烤蔬菜 + 藜麦", baseCal: 600 },
            { id: 'l3', name: "牛肉片 + 荞麦面 + 西兰花", baseCal: 550 },
            { id: 'l4', name: "去皮鸡腿 + 杂粮饭 + 炒青菜", baseCal: 580 },
            { id: 'l5', name: "清蒸鳕鱼 + 蒸南瓜 + 菠菜汤", baseCal: 450 },
            { id: 'l6', name: "番茄牛肉意面 + 生菜沙拉", baseCal: 520 },
            { id: 'l7', name: "虾仁炒饭 + 冬瓜汤", baseCal: 480 }
        ],
        dinner: [
            { id: 'd1', name: "清蒸鱼 + 豆腐汤 + 杂粮粥", baseCal: 400 },
            { id: 'd2', name: "虾仁炒蛋 + 菠菜 + 玉米段", baseCal: 450 },
            { id: 'd3', name: "蔬菜瘦肉汤 + 蒸红薯", baseCal: 350 },
            { id: 'd4', name: "凉拌鸡丝 + 黄瓜 + 小米粥", baseCal: 380 },
            { id: 'd5', name: "番茄炖牛腩(少油) + 煮西兰花", baseCal: 420 },
            { id: 'd6', name: "蒜蓉蒸虾 + 炒时蔬 + 米饭", baseCal: 400 },
            { id: 'd7', name: "香菇炖鸡 + 清炒豆苗", baseCal: 380 }
        ]
    };

    const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const mealTypeNames = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐' };
    const mealIcons = { breakfast: 'ri-cup-line', lunch: 'ri-restaurant-line', dinner: 'ri-moon-line' };

    let currentCalories = 0;
    let currentPlan = { breakfast: null, lunch: null, dinner: null };
    let currentTargets = { breakfast: 0, lunch: 0, dinner: 0 };
    
    let weeklyPlan = [];
    let currentWeekIndex = 0;
    
    let favorites = [];
    let currentModalDay = 0;
    let currentModalType = 'breakfast';
    let currentPlanMode = 'daily';

    let userData = { height: 0, weight: 0, goal: 'maintain' };

    function init() {
        loadFavorites();
        updateFavoritesCount();
        bindEvents();
    }

    function bindEvents() {
        infoForm.addEventListener('submit', handleFormSubmit);
        resetBtn.addEventListener('click', resetForm);
        
        modalCloseBtn.addEventListener('click', closeModal);
        modalOverlay.addEventListener('click', closeModal);
        
        favoritesBtn.addEventListener('click', openFavoritesModal);
        favoritesCloseBtn.addEventListener('click', closeFavoritesModal);
        favoritesModal.querySelector('.modal-overlay').addEventListener('click', closeFavoritesModal);
        
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => switchPlanMode(e.currentTarget.dataset.mode));
        });

        prevWeekBtn.addEventListener('click', () => navigateWeek(-1));
        nextWeekBtn.addEventListener('click', () => navigateWeek(1));

        document.querySelectorAll('.btn-change').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                openMealModal(type, -1);
            });
        });

        document.querySelectorAll('.btn-favorite').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                toggleFavorite(type, -1);
            });
        });
    }

    function handleFormSubmit(e) {
        e.preventDefault();
        
        const height = parseFloat(document.getElementById('height').value);
        const weight = parseFloat(document.getElementById('weight').value);
        const goal = document.querySelector('input[name="goal"]:checked').value;

        if (!height || !weight || !goal) {
            alert('请填写完整信息');
            return;
        }

        userData = { height, weight, goal };

        const bmi = calculateBMI(height, weight);
        currentCalories = calculateCalories(height, weight, goal);

        updateBMI(bmi);
        updateCalories(currentCalories);
        calculateTargets(currentCalories);
        generateMealPlan();
        generateWeeklyPlan();
        switchView(inputSection, resultSection);
    }

    function resetForm() {
        infoForm.reset();
        switchView(resultSection, inputSection);
        currentPlan = { breakfast: null, lunch: null, dinner: null };
        weeklyPlan = [];
        currentWeekIndex = 0;
    }

    function switchView(hideEl, showEl) {
        hideEl.style.opacity = '0';
        hideEl.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            hideEl.classList.add('hidden');
            hideEl.classList.remove('active');
            
            showEl.classList.remove('hidden');
            showEl.style.display = 'block';
            void showEl.offsetWidth;
            showEl.classList.add('active');
            showEl.style.opacity = '1';
            showEl.style.transform = 'translateY(0)';
        }, 300);
    }

    function calculateBMI(h, w) {
        const hInMeters = h / 100;
        return (w / (hInMeters * hInMeters)).toFixed(1);
    }

    function calculateCalories(h, w, goal) {
        let bmr = 10 * w + 6.25 * h - 5 * 25 + 5; 
        let tdee = bmr * 1.375;

        if (goal === 'lose') return Math.round(tdee - 500);
        if (goal === 'gain') return Math.round(tdee + 500);
        return Math.round(tdee);
    }

    function updateBMI(bmi) {
        const bmiVal = document.getElementById('bmi-value');
        const bmiStatus = document.getElementById('bmi-status');
        
        bmiVal.textContent = bmi;
        
        let status = '';
        let color = '';
        
        if (bmi < 18.5) {
            status = '偏瘦';
            color = '#FF9800';
        } else if (bmi < 24.9) {
            status = '正常';
            color = '#4CAF50';
        } else if (bmi < 29.9) {
            status = '超重';
            color = '#FF5722';
        } else {
            status = '肥胖';
            color = '#F44336';
        }
        
        bmiStatus.textContent = status;
        bmiStatus.style.backgroundColor = color;
        bmiStatus.style.color = 'white';
    }

    function updateCalories(cal) {
        document.getElementById('calories-value').textContent = cal;
    }

    function calculateTargets(totalCal) {
        currentTargets.breakfast = Math.round(totalCal * 0.25);
        currentTargets.lunch = Math.round(totalCal * 0.40);
        currentTargets.dinner = Math.round(totalCal * 0.35);
    }

    function generateMealPlan() {
        currentPlan.breakfast = getRandomMeal('breakfast');
        currentPlan.lunch = getRandomMeal('lunch');
        currentPlan.dinner = getRandomMeal('dinner');

        renderDailyPlan();
    }

    function getRandomMeal(type) {
        const options = meals[type];
        return options[Math.floor(Math.random() * options.length)];
    }

    function renderDailyPlan() {
        ['breakfast', 'lunch', 'dinner'].forEach(type => {
            const el = document.getElementById(type);
            const meal = currentPlan[type];
            const targetCal = currentTargets[type];

            el.querySelector('.meal-desc').textContent = meal.name;
            el.querySelector('.cal-val').textContent = targetCal;

            const favBtn = el.querySelector('.btn-favorite');
            const isFav = isFavorite(meal.id);
            favBtn.classList.toggle('active', isFav);
            favBtn.innerHTML = isFav ? '<i class="ri-heart-fill"></i>' : '<i class="ri-heart-line"></i>';
        });
    }

    function generateWeeklyPlan() {
        weeklyPlan = [];
        for (let day = 0; day < 7; day++) {
            weeklyPlan.push({
                breakfast: getRandomMeal('breakfast'),
                lunch: getRandomMeal('lunch'),
                dinner: getRandomMeal('dinner')
            });
        }
        currentWeekIndex = 0;
        renderWeeklyPlan();
    }

    function renderWeeklyPlan() {
        weeklyGridEl.innerHTML = '';
        weekLabelEl.textContent = `第 ${currentWeekIndex + 1} 周`;

        weeklyPlan.forEach((dayPlan, dayIndex) => {
            const dayCard = document.createElement('div');
            dayCard.className = 'day-card';
            
            let totalCal = currentTargets.breakfast + currentTargets.lunch + currentTargets.dinner;

            dayCard.innerHTML = `
                <div class="day-header">
                    <span class="day-name"><i class="ri-calendar-line"></i> ${dayNames[dayIndex]}</span>
                    <span class="day-total"><i class="ri-fire-line"></i> ${totalCal} kcal</span>
                </div>
                <div class="day-meals">
                    ${renderDayMeal(dayIndex, 'breakfast', dayPlan.breakfast)}
                    ${renderDayMeal(dayIndex, 'lunch', dayPlan.lunch)}
                    ${renderDayMeal(dayIndex, 'dinner', dayPlan.dinner)}
                </div>
            `;

            weeklyGridEl.appendChild(dayCard);
        });

        bindWeeklyEvents();
    }

    function renderDayMeal(dayIndex, type, meal) {
        const isFav = isFavorite(meal.id);
        return `
            <div class="day-meal-item" data-day="${dayIndex}" data-type="${type}">
                <div class="day-meal-icon ${type}">
                    <i class="${mealIcons[type]}"></i>
                </div>
                <div class="day-meal-info">
                    <div class="day-meal-name">${meal.name}</div>
                    <div class="day-meal-cal">${currentTargets[type]} kcal</div>
                </div>
                <div class="day-meal-actions">
                    <button class="btn-day-favorite ${isFav ? 'active' : ''}" data-day="${dayIndex}" data-type="${type}" data-meal-id="${meal.id}" title="收藏">
                        <i class="${isFav ? 'ri-heart-fill' : 'ri-heart-line'}"></i>
                    </button>
                    <button class="btn-day-change" data-day="${dayIndex}" data-type="${type}" title="更换">
                        <i class="ri-arrow-left-right-line"></i>
                    </button>
                </div>
            </div>
        `;
    }

    function bindWeeklyEvents() {
        document.querySelectorAll('.btn-day-change').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const day = parseInt(e.currentTarget.dataset.day);
                const type = e.currentTarget.dataset.type;
                openMealModal(type, day);
            });
        });

        document.querySelectorAll('.btn-day-favorite').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const day = parseInt(e.currentTarget.dataset.day);
                const type = e.currentTarget.dataset.type;
                toggleFavorite(type, day);
            });
        });
    }

    function switchPlanMode(mode) {
        currentPlanMode = mode;
        
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        if (mode === 'daily') {
            dailyPlanEl.classList.add('active');
            dailyPlanEl.classList.remove('hidden');
            weeklyPlanEl.classList.add('hidden');
            weeklyPlanEl.classList.remove('active');
            renderDailyPlan();
        } else {
            weeklyPlanEl.classList.add('active');
            weeklyPlanEl.classList.remove('hidden');
            dailyPlanEl.classList.add('hidden');
            dailyPlanEl.classList.remove('active');
            renderWeeklyPlan();
        }
    }

    function navigateWeek(direction) {
        const newWeek = currentWeekIndex + direction;
        if (newWeek >= 0 && newWeek < 4) {
            currentWeekIndex = newWeek;
            if (direction > 0 && !weeklyPlan[currentWeekIndex]) {
                for (let i = weeklyPlan.length; i <= currentWeekIndex; i++) {
                    weeklyPlan.push({
                        breakfast: getRandomMeal('breakfast'),
                        lunch: getRandomMeal('lunch'),
                        dinner: getRandomMeal('dinner')
                    });
                }
            }
            renderWeeklyPlan();
        }
    }

    function openMealModal(type, day) {
        currentModalType = type;
        currentModalDay = day;

        const titleMap = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐' };

        modalTitle.innerHTML = `<i class="${mealIcons[type]}"></i> 选择${titleMap[type]}`;
        
        mealListEl.innerHTML = '';
        const options = meals[type];
        const currentMeal = day === -1 ? currentPlan[type] : weeklyPlan[day]?.[type];
        
        options.forEach(meal => {
            const isSelected = currentMeal && currentMeal.id === meal.id;
            
            const li = document.createElement('li');
            li.className = `meal-list-item ${isSelected ? 'selected' : ''}`;
            
            li.innerHTML = `
                <div class="item-icon-wrapper">
                    <i class="${mealIcons[type]}"></i>
                </div>
                <div class="item-info">
                    <span class="item-name">${meal.name}</span>
                    <span class="item-cal">
                        <i class="ri-fire-line"></i> 
                        推荐摄入: ${currentTargets[type]} kcal
                    </span>
                </div>
                <div class="item-check">
                    <i class="ri-check-line"></i>
                </div>
            `;
            
            li.addEventListener('click', () => selectMeal(type, meal, day));
            mealListEl.appendChild(li);
        });

        modal.classList.add('active');
        modal.classList.remove('hidden');
    }

    function closeModal() {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 300);
    }

    function selectMeal(type, meal, day) {
        if (day === -1) {
            currentPlan[type] = meal;
            renderDailyPlan();
        } else {
            weeklyPlan[day][type] = meal;
            renderWeeklyPlan();
        }
        closeModal();
    }

    function toggleFavorite(type, day) {
        const meal = day === -1 ? currentPlan[type] : weeklyPlan[day]?.[type];
        if (!meal) return;

        const index = favorites.findIndex(f => f.id === meal.id);
        
        if (index > -1) {
            favorites.splice(index, 1);
        } else {
            favorites.push({
                id: meal.id,
                name: meal.name,
                type: type,
                calories: currentTargets[type],
                addedAt: Date.now()
            });
        }

        saveFavorites();
        updateFavoritesCount();
        
        if (day === -1) {
            renderDailyPlan();
        } else {
            renderWeeklyPlan();
        }
    }

    function isFavorite(mealId) {
        return favorites.some(f => f.id === mealId);
    }

    function loadFavorites() {
        try {
            const saved = localStorage.getItem('nutriSelect_favorites');
            if (saved) {
                favorites = JSON.parse(saved);
            }
        } catch (e) {
            favorites = [];
        }
    }

    function saveFavorites() {
        try {
            localStorage.setItem('nutriSelect_favorites', JSON.stringify(favorites));
        } catch (e) {
            console.error('Failed to save favorites');
        }
    }

    function updateFavoritesCount() {
        favCountEl.textContent = favorites.length;
    }

    function openFavoritesModal() {
        renderFavoritesList();
        favoritesModal.classList.add('active');
        favoritesModal.classList.remove('hidden');
    }

    function closeFavoritesModal() {
        favoritesModal.classList.remove('active');
        setTimeout(() => {
            favoritesModal.classList.add('hidden');
        }, 300);
    }

    function renderFavoritesList() {
        if (favorites.length === 0) {
            favoritesListEl.innerHTML = `
                <div class="empty-state">
                    <i class="ri-heart-line"></i>
                    <p>暂无收藏餐食</p>
                    <span>点击餐食卡片上的心形图标即可收藏</span>
                </div>
            `;
            return;
        }

        favoritesListEl.innerHTML = favorites.map(fav => `
            <div class="favorite-item" data-id="${fav.id}">
                <div class="favorite-icon">
                    <i class="${mealIcons[fav.type]}"></i>
                </div>
                <div class="favorite-info">
                    <div class="favorite-name">${fav.name}</div>
                    <div class="favorite-meta">
                        <span class="meal-type">${mealTypeNames[fav.type]}</span>
                        <span><i class="ri-fire-line"></i> ${fav.calories} kcal</span>
                    </div>
                </div>
                <button class="btn-remove-favorite" data-id="${fav.id}" title="取消收藏">
                    <i class="ri-heart-fill"></i>
                </button>
            </div>
        `).join('');

        document.querySelectorAll('.btn-remove-favorite').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const mealId = e.currentTarget.dataset.id;
                removeFromFavorites(mealId);
            });
        });
    }

    function removeFromFavorites(mealId) {
        const index = favorites.findIndex(f => f.id === mealId);
        if (index > -1) {
            favorites.splice(index, 1);
            saveFavorites();
            updateFavoritesCount();
            renderFavoritesList();
            
            if (currentPlanMode === 'daily') {
                renderDailyPlan();
            } else {
                renderWeeklyPlan();
            }
        }
    }

    init();
});
