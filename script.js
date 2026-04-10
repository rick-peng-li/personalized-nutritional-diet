document.addEventListener('DOMContentLoaded', () => {
    const infoForm = document.getElementById('info-form');
    const inputSection = document.getElementById('input-section');
    const resultSection = document.getElementById('result-section');
    const resetBtn = document.getElementById('reset-btn');
    
    const modal = document.getElementById('meal-modal');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalOverlay = document.querySelector('.modal-overlay');
    const mealListEl = document.getElementById('meal-list');
    const modalTitle = document.getElementById('modal-title');

    const favoritesBtn = document.getElementById('favorites-btn');
    const favoritesModal = document.getElementById('favorites-modal');
    const favoritesModalClose = document.getElementById('favorites-modal-close');
    const favoritesListEl = document.getElementById('favorites-list');
    const favoritesEmpty = document.getElementById('favorites-empty');
    const favoritesCountBadge = document.getElementById('favorites-count');

    const tabBtns = document.querySelectorAll('.tab-btn');
    const singleDayView = document.getElementById('single-day-view');
    const weeklyView = document.getElementById('weekly-view');
    const weeklyContainer = document.getElementById('weekly-container');

    const meals = {
        breakfast: [
            { id: 'b1', name: "燕麦粥 + 煮鸡蛋 + 苹果", baseCal: 350, type: 'breakfast' },
            { id: 'b2', name: "全麦面包 + 牛奶 + 煎蛋", baseCal: 400, type: 'breakfast' },
            { id: 'b3', name: "希腊酸奶 + 坚果 + 蓝莓", baseCal: 300, type: 'breakfast' },
            { id: 'b4', name: "玉米段 + 豆浆 + 茶叶蛋", baseCal: 320, type: 'breakfast' },
            { id: 'b5', name: "紫薯 + 无糖酸奶 + 橙子", baseCal: 280, type: 'breakfast' },
            { id: 'b6', name: "小米粥 + 小笼包 + 凉拌黄瓜", baseCal: 380, type: 'breakfast' },
            { id: 'b7', name: "南瓜粥 + 水煮蛋 + 小番茄", baseCal: 290, type: 'breakfast' }
        ],
        lunch: [
            { id: 'l1', name: "鸡胸肉沙拉 + 糙米饭", baseCal: 500, type: 'lunch' },
            { id: 'l2', name: "煎三文鱼 + 烤蔬菜 + 藜麦", baseCal: 600, type: 'lunch' },
            { id: 'l3', name: "牛肉片 + 荞麦面 + 西兰花", baseCal: 550, type: 'lunch' },
            { id: 'l4', name: "去皮鸡腿 + 杂粮饭 + 炒青菜", baseCal: 580, type: 'lunch' },
            { id: 'l5', name: "清蒸鳕鱼 + 蒸南瓜 + 菠菜汤", baseCal: 450, type: 'lunch' },
            { id: 'l6', name: "虾仁滑蛋 + 杂粮饭 + 清炒芦笋", baseCal: 520, type: 'lunch' },
            { id: 'l7', name: "瘦牛肉 + 糙米饭 + 秋葵", baseCal: 560, type: 'lunch' }
        ],
        dinner: [
            { id: 'd1', name: "清蒸鱼 + 豆腐汤 + 杂粮粥", baseCal: 400, type: 'dinner' },
            { id: 'd2', name: "虾仁炒蛋 + 菠菜 + 玉米段", baseCal: 450, type: 'dinner' },
            { id: 'd3', name: "蔬菜瘦肉汤 + 蒸红薯", baseCal: 350, type: 'dinner' },
            { id: 'd4', name: "凉拌鸡丝 + 黄瓜 + 小米粥", baseCal: 380, type: 'dinner' },
            { id: 'd5', name: "番茄炖牛腩(少油) + 煮西兰花", baseCal: 420, type: 'dinner' },
            { id: 'd6', name: "冬瓜丸子汤 + 凉拌木耳", baseCal: 340, type: 'dinner' },
            { id: 'd7', name: "菌菇鸡汤 + 荞麦面", baseCal: 390, type: 'dinner' }
        ]
    };

    const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

    let currentCalories = 0;
    let userGoal = '';
    let currentPlan = {
        breakfast: null,
        lunch: null,
        dinner: null
    };
    let weeklyPlan = [];
    let currentTargets = {
        breakfast: 0,
        lunch: 0,
        dinner: 0
    };
    let favorites = JSON.parse(localStorage.getItem('nutriselect_favorites')) || [];
    let currentMealType = '';

    updateFavoritesBadge();

    infoForm.addEventListener('submit', handleFormSubmit);
    resetBtn.addEventListener('click', resetForm);
    
    modalCloseBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    
    document.querySelectorAll('.btn-change').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const type = e.currentTarget.dataset.type;
            currentMealType = type;
            openMealModal(type);
        });
    });

    document.querySelectorAll('.btn-favorite').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const type = e.currentTarget.dataset.type;
            toggleFavorite(currentPlan[type]);
        });
    });

    favoritesBtn.addEventListener('click', openFavoritesModal);
    favoritesModalClose.addEventListener('click', closeFavoritesModal);
    favoritesModal.querySelector('.modal-overlay').addEventListener('click', closeFavoritesModal);

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            switchTab(view);
        });
    });

    function handleFormSubmit(e) {
        e.preventDefault();
        
        const height = parseFloat(document.getElementById('height').value);
        const weight = parseFloat(document.getElementById('weight').value);
        const goal = document.querySelector('input[name="goal"]:checked').value;
        userGoal = goal;

        if (!height || !weight || !goal) {
            alert('请填写完整信息');
            return;
        }

        const bmi = calculateBMI(height, weight);
        currentCalories = calculateCalories(height, weight, goal);

        updateBMI(bmi);
        updateCalories(currentCalories);
        generateMealPlan(currentCalories);
        generateWeeklyPlan(currentCalories, goal);
        switchView(inputSection, resultSection);
    }

    function resetForm() {
        infoForm.reset();
        switchView(resultSection, inputSection);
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

    function generateMealPlan(totalCal) {
        currentTargets.breakfast = Math.round(totalCal * 0.25);
        currentTargets.lunch = Math.round(totalCal * 0.40);
        currentTargets.dinner = Math.round(totalCal * 0.35);

        currentPlan.breakfast = getRandomMeal('breakfast');
        currentPlan.lunch = getRandomMeal('lunch');
        currentPlan.dinner = getRandomMeal('dinner');

        renderMealCard('breakfast');
        renderMealCard('lunch');
        renderMealCard('dinner');
    }

    function generateWeeklyPlan(totalCal, goal) {
        weeklyPlan = [];
        const targetRatio = { breakfast: 0.25, lunch: 0.40, dinner: 0.35 };
        
        for (let day = 0; day < 7; day++) {
            const dayMeals = {
                dayIndex: day,
                dayName: dayNames[day],
                goal: goal,
                targetCalories: totalCal,
                meals: {
                    breakfast: getVariedMeal('breakfast', day),
                    lunch: getVariedMeal('lunch', day),
                    dinner: getVariedMeal('dinner', day)
                },
                targets: {
                    breakfast: Math.round(totalCal * targetRatio.breakfast),
                    lunch: Math.round(totalCal * targetRatio.lunch),
                    dinner: Math.round(totalCal * targetRatio.dinner)
                }
            };
            weeklyPlan.push(dayMeals);
        }
        
        renderWeeklyPlan();
    }

    function getVariedMeal(type, dayIndex) {
        const options = meals[type];
        const index = (dayIndex + Math.floor(Math.random() * options.length)) % options.length;
        return options[index];
    }

    function getRandomMeal(type) {
        const options = meals[type];
        return options[Math.floor(Math.random() * options.length)];
    }

    function renderMealCard(type) {
        const el = document.getElementById(type);
        const meal = currentPlan[type];
        const targetCal = currentTargets[type];
        const favBtn = el.querySelector('.btn-favorite');

        el.querySelector('.meal-desc').textContent = meal.name;
        el.querySelector('.cal-val').textContent = targetCal;
        
        const isFavorited = isFavorite(meal.id);
        favBtn.innerHTML = isFavorited ? '<i class="ri-heart-fill"></i>' : '<i class="ri-heart-line"></i>';
        favBtn.classList.toggle('favorited', isFavorited);
    }

    function renderWeeklyPlan() {
        weeklyContainer.innerHTML = '';
        
        weeklyPlan.forEach((dayPlan, index) => {
            const dayCard = document.createElement('div');
            dayCard.className = 'day-card';
            
            const goalLabel = { lose: '减脂', maintain: '维持', gain: '增肌' };
            
            dayCard.innerHTML = `
                <div class="day-header">
                    <span class="day-name">${dayPlan.dayName}</span>
                    <span class="day-goal-tag">${goalLabel[dayPlan.goal]}</span>
                    <span class="day-cal">${dayPlan.targetCalories} kcal</span>
                </div>
                <div class="day-meals">
                    ${renderMiniMeal('breakfast', dayPlan.meals.breakfast, dayPlan.targets.breakfast, index)}
                    ${renderMiniMeal('lunch', dayPlan.meals.lunch, dayPlan.targets.lunch, index)}
                    ${renderMiniMeal('dinner', dayPlan.meals.dinner, dayPlan.targets.dinner, index)}
                </div>
            `;
            weeklyContainer.appendChild(dayCard);
        });

        weeklyContainer.querySelectorAll('.mini-favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const mealId = btn.dataset.mealId;
                const meal = findMealById(mealId);
                if (meal) toggleFavorite(meal);
            });
        });
    }

    function renderMiniMeal(type, meal, targetCal, dayIndex) {
        const iconMap = {
            breakfast: 'ri-cup-line',
            lunch: 'ri-restaurant-line',
            dinner: 'ri-moon-line'
        };
        const nameMap = {
            breakfast: '早',
            lunch: '午',
            dinner: '晚'
        };
        const isFavorited = isFavorite(meal.id);
        
        return `
            <div class="mini-meal">
                <div class="mini-meal-icon">
                    <i class="${iconMap[type]}"></i>
                    <span>${nameMap[type]}</span>
                </div>
                <div class="mini-meal-content">
                    <p>${meal.name}</p>
                    <span>${targetCal} kcal</span>
                </div>
                <button class="mini-favorite-btn ${isFavorited ? 'favorited' : ''}" data-meal-id="${meal.id}">
                    <i class="${isFavorited ? 'ri-heart-fill' : 'ri-heart-line'}"></i>
                </button>
            </div>
        `;
    }

    function findMealById(id) {
        return [...meals.breakfast, ...meals.lunch, ...meals.dinner].find(m => m.id === id);
    }

    function openMealModal(type) {
        const titleMap = {
            breakfast: '早餐',
            lunch: '午餐',
            dinner: '晚餐'
        };
        const iconMap = {
            breakfast: 'ri-cup-line',
            lunch: 'ri-restaurant-line',
            dinner: 'ri-moon-line'
        };

        modalTitle.innerHTML = `<i class="${iconMap[type]}"></i> 选择${titleMap[type]}`;
        
        mealListEl.innerHTML = '';
        const options = meals[type];
        
        options.forEach(meal => {
            const isSelected = currentPlan[type] && currentPlan[type].id === meal.id;
            
            const li = document.createElement('li');
            li.className = `meal-list-item ${isSelected ? 'selected' : ''}`;
            
            li.innerHTML = `
                <div class="item-icon-wrapper">
                    <i class="${iconMap[type]}"></i>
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
            
            li.addEventListener('click', () => {
                selectMeal(type, meal);
            });
            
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

    function selectMeal(type, meal) {
        currentPlan[type] = meal;
        renderMealCard(type);
        closeModal();
    }

    function switchTab(view) {
        tabBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.view === view));
        
        if (view === 'single') {
            singleDayView.classList.remove('hidden');
            singleDayView.classList.add('active');
            weeklyView.classList.add('hidden');
            weeklyView.classList.remove('active');
        } else {
            weeklyView.classList.remove('hidden');
            weeklyView.classList.add('active');
            singleDayView.classList.add('hidden');
            singleDayView.classList.remove('active');
        }
    }

    function isFavorite(mealId) {
        return favorites.some(f => f.id === mealId);
    }

    function toggleFavorite(meal) {
        if (!meal) return;
        const willBeFavorited = !isFavorite(meal.id);
        
        if (willBeFavorited) {
            favorites.push({...meal, addedAt: new Date().toISOString()});
        } else {
            favorites = favorites.filter(f => f.id !== meal.id);
        }
        
        localStorage.setItem('nutriselect_favorites', JSON.stringify(favorites));
        updateFavoritesBadge();
        renderMealCard('breakfast');
        renderMealCard('lunch');
        renderMealCard('dinner');
        updateFavoriteButtons(meal.id, willBeFavorited);
        renderFavoritesList();
    }

    function updateFavoriteButtons(mealId, isFavorited) {
        document.querySelectorAll(`[data-meal-id="${mealId}"]`).forEach(btn => {
            btn.classList.toggle('favorited', isFavorited);
            btn.querySelector('i').className = isFavorited ? 'ri-heart-fill' : 'ri-heart-line';
        });
    }

    function updateFavoritesBadge() {
        favoritesCountBadge.textContent = favorites.length;
        favoritesCountBadge.style.display = favorites.length > 0 ? 'flex' : 'none';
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
        favoritesEmpty.classList.toggle('hidden', favorites.length > 0);
        favoritesListEl.classList.toggle('hidden', favorites.length === 0);
        
        if (favorites.length === 0) return;

        const iconMap = {
            breakfast: 'ri-cup-line',
            lunch: 'ri-restaurant-line',
            dinner: 'ri-moon-line'
        };

        favoritesListEl.innerHTML = '';
        favorites.forEach(meal => {
            const li = document.createElement('li');
            li.className = 'meal-list-item favorited-item';
            
            li.innerHTML = `
                <div class="item-icon-wrapper">
                    <i class="${iconMap[meal.type]}"></i>
                </div>
                <div class="item-info">
                    <span class="item-name">${meal.name}</span>
                    <span class="item-cal">
                        <i class="ri-fire-line"></i> 
                        约 ${meal.baseCal} kcal
                    </span>
                </div>
                <button class="btn-remove-favorite" data-meal-id="${meal.id}" title="取消收藏">
                    <i class="ri-heart-fill"></i>
                </button>
            `;
            
            li.querySelector('.btn-remove-favorite').addEventListener('click', (e) => {
                e.stopPropagation();
                toggleFavorite(meal);
            });
            
            favoritesListEl.appendChild(li);
        });
    }
});
