document.addEventListener('DOMContentLoaded', () => {
    const infoForm = document.getElementById('info-form');
    const inputSection = document.getElementById('input-section');
    const resultSection = document.getElementById('result-section');
    const resetBtn = document.getElementById('reset-btn');
    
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
            { id: 'b5', name: "紫薯 + 无糖酸奶 + 橙子", baseCal: 280 }
        ],
        lunch: [
            { id: 'l1', name: "鸡胸肉沙拉 + 糙米饭", baseCal: 500 },
            { id: 'l2', name: "煎三文鱼 + 烤蔬菜 + 藜麦", baseCal: 600 },
            { id: 'l3', name: "牛肉片 + 荞麦面 + 西兰花", baseCal: 550 },
            { id: 'l4', name: "去皮鸡腿 + 杂粮饭 + 炒青菜", baseCal: 580 },
            { id: 'l5', name: "清蒸鳕鱼 + 蒸南瓜 + 菠菜汤", baseCal: 450 }
        ],
        dinner: [
            { id: 'd1', name: "清蒸鱼 + 豆腐汤 + 杂粮粥", baseCal: 400 },
            { id: 'd2', name: "虾仁炒蛋 + 菠菜 + 玉米段", baseCal: 450 },
            { id: 'd3', name: "蔬菜瘦肉汤 + 蒸红薯", baseCal: 350 },
            { id: 'd4', name: "凉拌鸡丝 + 黄瓜 + 小米粥", baseCal: 380 },
            { id: 'd5', name: "番茄炖牛腩(少油) + 煮西兰花", baseCal: 420 }
        ]
    };

    // State
    let currentCalories = 0;
    let currentPlan = {
        breakfast: null,
        lunch: null,
        dinner: null
    };
    let currentTargets = {
        breakfast: 0,
        lunch: 0,
        dinner: 0
    };

    // Event Listeners
    infoForm.addEventListener('submit', handleFormSubmit);
    resetBtn.addEventListener('click', resetForm);
    
    // Modal Listeners
    modalCloseBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    
    // Change Button Listeners
    document.querySelectorAll('.btn-change').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const type = e.currentTarget.dataset.type;
            openMealModal(type);
        });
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

        const bmi = calculateBMI(height, weight);
        currentCalories = calculateCalories(height, weight, goal);

        updateBMI(bmi);
        updateCalories(currentCalories);
        generateMealPlan(currentCalories);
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
            void showEl.offsetWidth; // Trigger reflow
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

        // Randomly select initial meals
        currentPlan.breakfast = getRandomMeal('breakfast');
        currentPlan.lunch = getRandomMeal('lunch');
        currentPlan.dinner = getRandomMeal('dinner');

        renderMealCard('breakfast');
        renderMealCard('lunch');
        renderMealCard('dinner');
    }

    function getRandomMeal(type) {
        const options = meals[type];
        return options[Math.floor(Math.random() * options.length)];
    }

    function renderMealCard(type) {
        const el = document.getElementById(type);
        const meal = currentPlan[type];
        const targetCal = currentTargets[type];

        el.querySelector('.meal-desc').textContent = meal.name;
        el.querySelector('.cal-val').textContent = targetCal; // Displaying target cal for simplicity
    }

    // Modal Functions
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
        
        // Render List
        mealListEl.innerHTML = '';
        const options = meals[type];
        
        options.forEach(meal => {
            const li = document.createElement('li');
            const isSelected = currentPlan[type] && currentPlan[type].id === meal.id;
            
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
        modal.classList.remove('hidden'); // Keep hidden class for display:none handling if needed, but opacity controls vis now. 
        // Actually CSS handles opacity, but we need display:flex from .modal class. 
        // Let's ensure 'hidden' utility is removed.
    }

    function closeModal() {
        modal.classList.remove('active');
        setTimeout(() => {
             modal.classList.add('hidden');
        }, 300); // Wait for transition
    }

    function selectMeal(type, meal) {
        currentPlan[type] = meal;
        renderMealCard(type);
        closeModal();
    }
});
