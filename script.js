document.addEventListener('DOMContentLoaded', () => {
    const infoForm = document.getElementById('info-form');
    const inputSection = document.getElementById('input-section');
    const resultSection = document.getElementById('result-section');
    const resetBtn = document.getElementById('reset-btn');
    
    // View Mode Elements
    const viewTabs = document.querySelectorAll('.view-tab');
    const viewContents = document.querySelectorAll('.view-content');
    
    // Daily View Elements
    const prevDayBtn = document.getElementById('prev-day');
    const nextDayBtn = document.getElementById('next-day');
    const currentDayLabel = document.getElementById('current-day-label');
    
    // Modal Elements
    const modal = document.getElementById('meal-modal');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalOverlay = document.querySelector('.modal-overlay');
    const mealListEl = document.getElementById('meal-list');
    const modalTitle = document.getElementById('modal-title');

    // Expanded Meal Database
    const meals = {
        breakfast: [
            { id: 'b1', name: "燕麦粥 + 煮鸡蛋 + 苹果", baseCal: 350 },
            { id: 'b2', name: "全麦面包 + 牛奶 + 煎蛋", baseCal: 400 },
            { id: 'b3', name: "希腊酸奶 + 坚果 + 蓝莓", baseCal: 300 },
            { id: 'b4', name: "玉米段 + 豆浆 + 茶叶蛋", baseCal: 320 },
            { id: 'b5', name: "紫薯 + 无糖酸奶 + 橙子", baseCal: 280 },
            { id: 'b6', name: "小米粥 + 蒸蛋 + 小番茄", baseCal: 330 },
            { id: 'b7', name: "全麦三明治 + 黑咖啡", baseCal: 380 }
        ],
        lunch: [
            { id: 'l1', name: "鸡胸肉沙拉 + 糙米饭", baseCal: 500 },
            { id: 'l2', name: "煎三文鱼 + 烤蔬菜 + 藜麦", baseCal: 600 },
            { id: 'l3', name: "牛肉片 + 荞麦面 + 西兰花", baseCal: 550 },
            { id: 'l4', name: "去皮鸡腿 + 杂粮饭 + 炒青菜", baseCal: 580 },
            { id: 'l5', name: "清蒸鳕鱼 + 蒸南瓜 + 菠菜汤", baseCal: 450 },
            { id: 'l6', name: "瘦猪肉炒青椒 + 红薯饭", baseCal: 520 },
            { id: 'l7', name: "虾仁豆腐 + 杂粮饭 + 凉拌黄瓜", baseCal: 480 }
        ],
        dinner: [
            { id: 'd1', name: "清蒸鱼 + 豆腐汤 + 杂粮粥", baseCal: 400 },
            { id: 'd2', name: "虾仁炒蛋 + 菠菜 + 玉米段", baseCal: 450 },
            { id: 'd3', name: "蔬菜瘦肉汤 + 蒸红薯", baseCal: 350 },
            { id: 'd4', name: "凉拌鸡丝 + 黄瓜 + 小米粥", baseCal: 380 },
            { id: 'd5', name: "番茄炖牛腩(少油) + 煮西兰花", baseCal: 420 },
            { id: 'd6', name: "蒸蛋羹 + 炒时蔬 + 紫薯", baseCal: 360 },
            { id: 'd7', name: "白灼虾 + 冬瓜汤 + 杂粮饭", baseCal: 400 }
        ]
    };

    const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

    // State
    let currentCalories = 0;
    let currentUserData = null;
    let weeklyPlan = [];
    let currentDayIndex = 0;
    let currentViewMode = 'daily';
    let favorites = [];
    let currentModalTarget = { day: 0, type: null };

    function loadFavorites() {
        try {
            const saved = localStorage.getItem('nutriSelect_favorites');
            if (saved) {
                favorites = JSON.parse(saved);
            }
        } catch (e) {
            console.warn('无法读取本地存储:', e);
            favorites = [];
        }
    }

    function saveFavorites() {
        try {
            localStorage.setItem('nutriSelect_favorites', JSON.stringify(favorites));
        } catch (e) {
            console.warn('无法保存到本地存储:', e);
        }
    }

    function updateFavoritesTabCount() {
        const favoritesTab = document.querySelector('.view-tab[data-mode="favorites"]');
        if (favoritesTab) {
            const count = favorites.length;
            favoritesTab.innerHTML = `<i class="ri-heart-3-line"></i> 我的收藏${count > 0 ? ` (${count})` : ''}`;
        }
    }

    loadFavorites();
    updateFavoritesTabCount();

    infoForm.addEventListener('submit', handleFormSubmit);
    resetBtn.addEventListener('click', resetForm);
    
    viewTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const mode = tab.dataset.mode;
            switchViewMode(mode);
        });
    });
    
    prevDayBtn.addEventListener('click', () => navigateDay(-1));
    nextDayBtn.addEventListener('click', () => navigateDay(1));
    
    modalCloseBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    
    document.getElementById('daily-meal-plan').addEventListener('click', (e) => {
        const favBtn = e.target.closest('.btn-favorite');
        if (favBtn) {
            const mealCard = favBtn.closest('.meal-card');
            const mealType = mealCard.dataset.mealType;
            const day = parseInt(mealCard.dataset.day);
            toggleFavorite(day, mealType, favBtn);
        }
        
        const changeBtn = e.target.closest('.btn-change');
        if (changeBtn) {
            const type = changeBtn.dataset.type;
            openMealModal(type, currentDayIndex);
        }
    });

    document.getElementById('weekly-meal-plan').addEventListener('click', (e) => {
        const favBtn = e.target.closest('.btn-favorite-weekly');
        if (favBtn) {
            const day = parseInt(favBtn.dataset.day);
            const mealType = favBtn.dataset.mealType;
            toggleWeeklyFavorite(day, mealType, favBtn);
        }
    });

    document.getElementById('favorites-list').addEventListener('click', (e) => {
        const favBtn = e.target.closest('.btn-favorite');
        if (favBtn) {
            const mealId = favBtn.dataset.mealId;
            removeFavoriteByMealId(mealId);
        }
    });

    function handleFormSubmit(e) {
        e.preventDefault();
        
        const height = parseFloat(document.getElementById('height').value);
        const weight = parseFloat(document.getElementById('weight').value);
        const goal = document.querySelector('input[name="goal"]:checked').value;

        if (!height || !weight || !goal) {
            alert('请填写完整信息');
            return;
        }

        currentUserData = { height, weight, goal };
        const bmi = calculateBMI(height, weight);
        currentCalories = calculateCalories(height, weight, goal);

        updateBMI(bmi);
        updateCalories(currentCalories);
        generateWeeklyPlan(currentCalories);
        
        currentDayIndex = 0;
        switchViewMode('daily');
        
        switchView(inputSection, resultSection);
    }

    function resetForm() {
        infoForm.reset();
        currentUserData = null;
        weeklyPlan = [];
        currentDayIndex = 0;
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

    function switchViewMode(mode) {
        currentViewMode = mode;
        
        viewTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.mode === mode);
        });
        
        viewContents.forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${mode}-view`).classList.add('active');
        
        if (mode === 'daily') {
            renderDailyView();
        } else if (mode === 'weekly') {
            renderWeeklyView();
        } else if (mode === 'favorites') {
            renderFavoritesView();
        }
    }

    function navigateDay(direction) {
        const newIndex = currentDayIndex + direction;
        if (newIndex >= 0 && newIndex < 7) {
            currentDayIndex = newIndex;
            renderDailyView();
        }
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

    function generateWeeklyPlan(totalCal) {
        const targets = {
            breakfast: Math.round(totalCal * 0.25),
            lunch: Math.round(totalCal * 0.40),
            dinner: Math.round(totalCal * 0.35)
        };

        weeklyPlan = [];
        
        for (let day = 0; day < 7; day++) {
            const dayPlan = {
                day: day,
                dayName: dayNames[day],
                meals: {
                    breakfast: getRandomMeal('breakfast'),
                    lunch: getRandomMeal('lunch'),
                    dinner: getRandomMeal('dinner')
                },
                targets: { ...targets }
            };
            weeklyPlan.push(dayPlan);
        }
    }

    function getRandomMeal(type) {
        const options = meals[type];
        return options[Math.floor(Math.random() * options.length)];
    }

    function renderDailyView() {
        const dayPlan = weeklyPlan[currentDayIndex];
        if (!dayPlan) return;

        prevDayBtn.disabled = currentDayIndex === 0;
        nextDayBtn.disabled = currentDayIndex === 6;
        
        const today = new Date().getDay();
        const adjustedToday = today === 0 ? 6 : today - 1;
        let label = dayPlan.dayName;
        if (currentDayIndex === adjustedToday) {
            label += ' (今日)';
        }
        currentDayLabel.textContent = label;

        const mealTypes = ['breakfast', 'lunch', 'dinner'];
        const mealCards = document.querySelectorAll('#daily-meal-plan .meal-card');
        
        mealCards.forEach((card, index) => {
            const type = mealTypes[index];
            const meal = dayPlan.meals[type];
            const targetCal = dayPlan.targets[type];
            
            card.dataset.mealType = type;
            card.dataset.day = currentDayIndex;
            
            card.querySelector('.meal-desc').textContent = meal.name;
            card.querySelector('.cal-val').textContent = targetCal;
            
            const favBtn = card.querySelector('.btn-favorite');
            const isFav = isFavorite(meal.id);
            favBtn.classList.toggle('active', isFav);
            favBtn.innerHTML = isFav ? '<i class="ri-heart-fill"></i>' : '<i class="ri-heart-line"></i>';
            
            const changeBtn = card.querySelector('.btn-change');
            changeBtn.dataset.type = type;
        });
    }

    function renderWeeklyView() {
        const container = document.getElementById('weekly-meal-plan');
        container.innerHTML = '';
        
        const today = new Date().getDay();
        const adjustedToday = today === 0 ? 6 : today - 1;
        
        weeklyPlan.forEach((dayPlan, index) => {
            const isCurrent = index === adjustedToday;
            const totalCal = dayPlan.targets.breakfast + dayPlan.targets.lunch + dayPlan.targets.dinner;
            
            const dayEl = document.createElement('div');
            dayEl.className = `weekly-day ${isCurrent ? 'current' : ''}`;
            
            const isFavBreakfast = isFavorite(dayPlan.meals.breakfast.id);
            const isFavLunch = isFavorite(dayPlan.meals.lunch.id);
            const isFavDinner = isFavorite(dayPlan.meals.dinner.id);
            
            dayEl.innerHTML = `
                <div class="weekly-day-header">
                    <span class="weekly-day-title">
                        <i class="ri-calendar-line"></i>
                        ${dayPlan.dayName}${isCurrent ? ' (今日)' : ''}
                    </span>
                    <span class="weekly-day-total">
                        <i class="ri-fire-line"></i> ${totalCal} kcal
                    </span>
                </div>
                <div class="weekly-meals">
                    <div class="weekly-meal-item">
                        <i class="ri-cup-line"></i>
                        <span class="meal-type">早餐</span>
                        <span class="meal-name">${dayPlan.meals.breakfast.name}</span>
                        <span class="meal-cal">${dayPlan.targets.breakfast} kcal</span>
                        <button class="btn-favorite-weekly ${isFavBreakfast ? 'active' : ''}" data-day="${index}" data-meal-type="breakfast" title="${isFavBreakfast ? '取消收藏' : '收藏'}">
                            <i class="${isFavBreakfast ? 'ri-heart-fill' : 'ri-heart-line'}"></i>
                        </button>
                    </div>
                    <div class="weekly-meal-item">
                        <i class="ri-restaurant-line"></i>
                        <span class="meal-type">午餐</span>
                        <span class="meal-name">${dayPlan.meals.lunch.name}</span>
                        <span class="meal-cal">${dayPlan.targets.lunch} kcal</span>
                        <button class="btn-favorite-weekly ${isFavLunch ? 'active' : ''}" data-day="${index}" data-meal-type="lunch" title="${isFavLunch ? '取消收藏' : '收藏'}">
                            <i class="${isFavLunch ? 'ri-heart-fill' : 'ri-heart-line'}"></i>
                        </button>
                    </div>
                    <div class="weekly-meal-item">
                        <i class="ri-moon-line"></i>
                        <span class="meal-type">晚餐</span>
                        <span class="meal-name">${dayPlan.meals.dinner.name}</span>
                        <span class="meal-cal">${dayPlan.targets.dinner} kcal</span>
                        <button class="btn-favorite-weekly ${isFavDinner ? 'active' : ''}" data-day="${index}" data-meal-type="dinner" title="${isFavDinner ? '取消收藏' : '收藏'}">
                            <i class="${isFavDinner ? 'ri-heart-fill' : 'ri-heart-line'}"></i>
                        </button>
                    </div>
                </div>
            `;
            
            container.appendChild(dayEl);
        });
    }

    function renderFavoritesView() {
        const container = document.getElementById('favorites-list');
        updateFavoritesTabCount();
        
        if (favorites.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="ri-heart-3-line"></i>
                    <p>暂无收藏的餐食</p>
                    <span>点击单日计划或周计划中的爱心图标收藏喜欢的餐食</span>
                </div>
            `;
            return;
        }
        
        container.innerHTML = '';
        
        favorites.forEach((fav) => {
            const item = document.createElement('div');
            item.className = 'favorite-item';
            
            const iconMap = {
                breakfast: 'ri-cup-line',
                lunch: 'ri-restaurant-line',
                dinner: 'ri-moon-line'
            };
            
            const typeMap = {
                breakfast: '早餐',
                lunch: '午餐',
                dinner: '晚餐'
            };
            
            item.innerHTML = `
                <div class="favorite-icon">
                    <i class="${iconMap[fav.mealType]}"></i>
                </div>
                <div class="favorite-content">
                    <h4>${fav.meal.name}</h4>
                    <p>${typeMap[fav.mealType]} · 约 ${fav.calories} kcal</p>
                </div>
                <span class="favorite-cal">
                    <i class="ri-fire-line"></i> ${fav.meal.baseCal} kcal
                </span>
                <button class="btn-favorite active" data-meal-id="${fav.meal.id}" title="取消收藏">
                    <i class="ri-heart-fill"></i>
                </button>
            `;
            
            container.appendChild(item);
        });
    }

    function isFavorite(mealId) {
        return favorites.some(fav => fav.meal.id === mealId);
    }

    function toggleFavorite(day, mealType, btn) {
        const dayPlan = weeklyPlan[day];
        const meal = dayPlan.meals[mealType];
        const existingIndex = favorites.findIndex(fav => fav.meal.id === meal.id);
        
        if (existingIndex >= 0) {
            favorites.splice(existingIndex, 1);
            btn.classList.remove('active');
            btn.innerHTML = '<i class="ri-heart-line"></i>';
        } else {
            favorites.push({
                meal: meal,
                mealType: mealType,
                calories: dayPlan.targets[mealType],
                addedAt: new Date().toISOString()
            });
            btn.classList.add('active');
            btn.innerHTML = '<i class="ri-heart-fill"></i>';
        }
        
        saveFavorites();
        updateFavoritesTabCount();
        
        if (currentViewMode === 'favorites') {
            renderFavoritesView();
        } else if (currentViewMode === 'weekly') {
            renderWeeklyView();
        }
    }

    function toggleWeeklyFavorite(day, mealType, btn) {
        const dayPlan = weeklyPlan[day];
        const meal = dayPlan.meals[mealType];
        const existingIndex = favorites.findIndex(fav => fav.meal.id === meal.id);
        
        if (existingIndex >= 0) {
            favorites.splice(existingIndex, 1);
            btn.classList.remove('active');
            btn.innerHTML = '<i class="ri-heart-line"></i>';
            btn.title = '收藏';
        } else {
            favorites.push({
                meal: meal,
                mealType: mealType,
                calories: dayPlan.targets[mealType],
                addedAt: new Date().toISOString()
            });
            btn.classList.add('active');
            btn.innerHTML = '<i class="ri-heart-fill"></i>';
            btn.title = '取消收藏';
        }
        
        saveFavorites();
        updateFavoritesTabCount();
        
        if (currentViewMode === 'favorites') {
            renderFavoritesView();
        }
    }

    function removeFavoriteByMealId(mealId) {
        const existingIndex = favorites.findIndex(fav => fav.meal.id === mealId);
        if (existingIndex >= 0) {
            favorites.splice(existingIndex, 1);
            saveFavorites();
            updateFavoritesTabCount();
            renderFavoritesView();
            
            if (currentViewMode === 'daily') {
                renderDailyView();
            } else if (currentViewMode === 'weekly') {
                renderWeeklyView();
            }
        }
    }

    function openMealModal(type, day) {
        currentModalTarget = { day, type };
        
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
        const dayPlan = weeklyPlan[day];
        
        options.forEach(meal => {
            const li = document.createElement('li');
            const isSelected = dayPlan.meals[type] && dayPlan.meals[type].id === meal.id;
            
            li.className = `meal-list-item ${isSelected ? 'selected' : ''}`;
            
            li.innerHTML = `
                <div class="item-icon-wrapper">
                    <i class="${iconMap[type]}"></i>
                </div>
                <div class="item-info">
                    <span class="item-name">${meal.name}</span>
                    <span class="item-cal">
                        <i class="ri-fire-line"></i> 
                        推荐摄入: ${dayPlan.targets[type]} kcal
                    </span>
                </div>
                <div class="item-check">
                    <i class="ri-check-line"></i>
                </div>
            `;
            
            li.addEventListener('click', () => {
                selectMeal(day, type, meal);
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

    function selectMeal(day, type, meal) {
        weeklyPlan[day].meals[type] = meal;
        
        if (currentViewMode === 'daily' && day === currentDayIndex) {
            renderDailyView();
        } else if (currentViewMode === 'weekly') {
            renderWeeklyView();
        }
        
        closeModal();
    }
});
