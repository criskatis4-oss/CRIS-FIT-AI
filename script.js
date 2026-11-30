"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
const navLinks = document.querySelectorAll("#primary-nav a");

function closeMenu() {
  if (!menuToggle || !primaryNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  primaryNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
    primaryNav.classList.toggle("is-open", !isExpanded);
    document.body.classList.toggle("menu-open", !isExpanded);
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1100) closeMenu();
  });
}

const revealElements = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());

const plannerForm = document.querySelector("#workout-planner");
const plannerResults = document.querySelector("#planner-results");
const planDaysGrid = document.querySelector("#plan-days-grid");
const plannerSummary = document.querySelector("#planner-summary");
const regenerateButton = document.querySelector("#planner-regenerate");

const workoutWeeks = {
  muscle: ["push", "legs", "rest", "pull", "legs-core", "mobility", "rest"],
  "fat-loss": ["full", "cardio-core", "full", "mobility", "full", "conditioning-core", "rest"],
  "six-pack": ["upper-core", "legs-core", "rest", "upper-core", "conditioning-core", "mobility", "rest"],
  strength: ["upper", "legs", "rest", "upper", "legs-core", "mobility", "rest"],
  general: ["full", "cardio-core", "full", "mobility", "full", "conditioning", "rest"]
};

const workoutFocus = {
  push: [["push", 4]],
  pull: [["pull", 4]],
  legs: [["legs", 4]],
  "legs-core": [["legs", 3], ["core", 2]],
  full: [["push", 2], ["pull", 2], ["legs", 2]],
  "cardio-core": [["cardio", 2], ["core", 2]],
  "conditioning-core": [["cardio", 2], ["core", 2], ["mobility", 2]],
  conditioning: [["cardio", 3], ["mobility", 2]],
  upper: [["push", 2], ["pull", 2]],
  "upper-core": [["push", 1], ["pull", 1], ["core", 2]],
  mobility: [["mobility", 4]]
};

const exerciseLibrary = {
  gym: {
    push: ["Barbell bench press", "Incline dumbbell press", "Seated dumbbell shoulder press", "Cable triceps pressdown"],
    pull: ["Lat pulldown", "Seated cable row", "Single-arm dumbbell row", "Face pull"],
    legs: ["Goblet squat", "Dumbbell Romanian deadlift", "Reverse lunge", "Standing calf raise"],
    core: ["Front plank", "Dead bug", "Bicycle crunch", "Reverse crunch"],
    cardio: ["Incline treadmill walk", "Stationary bike intervals", "Elliptical intervals", "Rowing machine"],
    mobility: ["Cat-cow", "Half-kneeling hip flexor stretch", "Open-book rotation", "Bodyweight deep squat hold"]
  },
  none: {
    push: ["Push-up", "Knee push-up", "Pike push-up", "Close-grip push-up"],
    pull: ["Prone W raise", "Reverse snow angel", "Prone Y raise", "Swimmer lift"],
    legs: ["Bodyweight squat", "Reverse lunge", "Glute bridge", "Standing calf raise"],
    core: ["Front plank", "Dead bug", "Bicycle crunch", "Reverse crunch"],
    cardio: ["March or jog in place", "Jumping jacks", "Mountain climber", "Step-back burpee"],
    mobility: ["Cat-cow", "Half-kneeling hip flexor stretch", "Open-book rotation", "Bodyweight deep squat hold"]
  }
};

const goalSettings = {
  muscle: { label: "Muscle building", sets: 3, rest: 90 },
  "fat-loss": { label: "Fat loss", sets: 3, rest: 45 },
  "six-pack": { label: "Six-pack focus", sets: 3, rest: 45 },
  strength: { label: "Strength", sets: 4, rest: 120 },
  general: { label: "General fitness", sets: 3, rest: 60 }
};

const experienceSettings = {
  beginner: { label: "Beginner", setAdjustment: -1, restAdjustment: 15 },
  intermediate: { label: "Intermediate", setAdjustment: 0, restAdjustment: 0 },
  advanced: { label: "Advanced", setAdjustment: 1, restAdjustment: 0 }
};

const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
let planGeneration = 0;

function createPlanElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function getExercisePrescription(goal, category, equipment, experience) {
  const settings = goalSettings[goal];
  const level = experienceSettings[experience];
  const sets = Math.max(2, Math.min(5, settings.sets + level.setAdjustment));
  let reps = "8–12 reps";

  if (category === "cardio") reps = "30 sec";
  else if (category === "mobility") reps = "8–10 / side";
  else if (category === "core" && goal === "six-pack") reps = "12–20 reps";
  else if (goal === "strength") reps = equipment === "gym" ? "4–6 reps" : "6–10 reps";
  else if (goal === "muscle") reps = "8–12 reps";
  else if (goal === "fat-loss") reps = "10–15 reps";
  else if (category === "core") reps = "10–15 reps";

  const rest = category === "mobility"
    ? 30
    : Math.max(30, settings.rest + level.restAdjustment - (category === "cardio" ? 15 : 0));

  return { sets, reps, rest };
}

function renderExercise(category, name, goal, equipment, experience) {
  const prescription = getExercisePrescription(goal, category, equipment, experience);
  const item = createPlanElement("li", "plan-exercise");
  item.append(createPlanElement("span", "plan-exercise-name", name));

  const details = createPlanElement("span", "plan-exercise-details");
  details.append(
    createPlanElement("span", "", `${prescription.sets} sets`),
    createPlanElement("span", "", prescription.reps),
    createPlanElement("span", "", `${prescription.rest} sec rest`)
  );
  item.append(details);
  return item;
}

function renderWorkoutDay(dayIndex, focus, goal, equipment, experience) {
  const isRestDay = focus === "rest";
  const card = createPlanElement("article", `plan-day${isRestDay ? " is-rest" : ""}`);
  const header = createPlanElement("div", "plan-day-header");
  const titleGroup = createPlanElement("div", "");
  titleGroup.append(
    createPlanElement("span", "plan-day-number", `DAY ${String(dayIndex + 1).padStart(2, "0")} · ${dayNames[dayIndex].toUpperCase()}`),
    createPlanElement("h4", "plan-day-title", isRestDay ? "Rest & reset" : getFocusTitle(focus))
  );
  header.append(titleGroup, createPlanElement("span", "plan-day-type", isRestDay ? "Recovery" : "Training"));
  card.append(header);

  if (isRestDay) {
    card.append(createPlanElement("p", "plan-rest-copy", "Take a full rest day. A relaxed walk or gentle stretching is optional—prioritize sleep and recovery."));
    return card;
  }

  const exercises = createPlanElement("ul", "plan-exercises");
  workoutFocus[focus].forEach(([category, count], categoryIndex) => {
    const options = exerciseLibrary[equipment][category];
    for (let index = 0; index < count; index += 1) {
      const optionIndex = (dayIndex + planGeneration + categoryIndex + index) % options.length;
      exercises.append(renderExercise(category, options[optionIndex], goal, equipment, experience));
    }
  });
  card.append(exercises);
  return card;
}

function getFocusTitle(focus) {
  const titles = {
    push: "Push day",
    pull: "Pull day",
    legs: "Lower body",
    "legs-core": "Lower body + core",
    full: "Full body",
    "cardio-core": "Conditioning + core",
    "conditioning-core": "Conditioning + core",
    conditioning: "Conditioning + mobility",
    upper: "Upper body",
    "upper-core": "Upper body + core",
    mobility: "Mobility & movement"
  };
  return titles[focus] || "Training";
}

function generateWorkoutPlan() {
  if (!plannerForm || !plannerResults || !planDaysGrid || !plannerSummary) return;

  const formData = new FormData(plannerForm);
  const goal = formData.get("goal");
  const experience = formData.get("experience");
  const equipment = formData.get("equipment");
  const schedule = workoutWeeks[goal];

  if (!schedule || !experienceSettings[experience] || !exerciseLibrary[equipment]) return;

  planGeneration += 1;
  planDaysGrid.replaceChildren();
  schedule.forEach((focus, dayIndex) => {
    planDaysGrid.append(renderWorkoutDay(dayIndex, focus, goal, equipment, experience));
  });

  const equipmentLabel = equipment === "gym" ? "Gym access" : "No equipment";
  plannerSummary.textContent = `${goalSettings[goal].label} · ${experienceSettings[experience].label} · ${equipmentLabel}`;
  plannerResults.hidden = false;
  plannerResults.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "start"
  });
}

if (plannerForm && plannerResults && planDaysGrid && plannerSummary) {
  plannerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    generateWorkoutPlan();
  });

  if (regenerateButton) regenerateButton.addEventListener("click", generateWorkoutPlan);
}

const mealPlannerForm = document.querySelector("#meal-planner-form");
const mealPlanResults = document.querySelector("#meal-plan-results");
const mealDaysGrid = document.querySelector("#meal-days-grid");
const mealPlanSummary = document.querySelector("#meal-plan-summary");
const mealBudgetStatus = document.querySelector("#meal-budget-status");
const mealFormMessage = document.querySelector("#meal-form-message");
const mealRegenerateButton = document.querySelector("#meal-regenerate");
const mealDietSelect = document.querySelector("#meal-diet");

const mealFoods = {
  eggs: { name: "Eggs", unit: "egg", group: "protein", cost: 22, calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
  beans: { name: "Beans", unit: "cup cooked", group: "protein", cost: 35, calories: 225, protein: 15, carbs: 40, fat: 0.9 },
  rice: { name: "Rice", unit: "cup cooked", group: "staple", cost: 25, calories: 205, protein: 4.3, carbs: 45, fat: 0.4 },
  ugali: { name: "Ugali", unit: "serving", group: "staple", cost: 22, calories: 180, protein: 4, carbs: 38, fat: 0.5 },
  sukuma: { name: "Sukuma wiki", unit: "serving", group: "produce", cost: 18, calories: 35, protein: 3, carbs: 7, fat: 0.5 },
  ndengu: { name: "Ndengu", unit: "cup cooked", group: "protein", cost: 35, calories: 210, protein: 14, carbs: 38, fat: 1 },
  banana: { name: "Banana", unit: "medium", group: "produce", cost: 18, calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  milk: { name: "Milk", unit: "250 ml", group: "dairy", cost: 35, calories: 150, protein: 8, carbs: 12, fat: 8 },
  chicken: { name: "Chicken", unit: "100 g cooked", group: "protein", cost: 110, calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  "cooking-oil": { name: "Cooking oil", unit: "teaspoon", group: "fat", cost: 5, calories: 45, protein: 0, carbs: 0, fat: 5 }
};

const mealRecipes = {
  breakfast: [
    { name: "Eggs, ugali & sukuma wiki", ingredients: { eggs: 2, ugali: 1, sukuma: 1 } },
    { name: "Beans, rice & banana", ingredients: { beans: 0.7, rice: 0.7, banana: 1 } },
    { name: "Ndengu, ugali & sukuma wiki", ingredients: { ndengu: 0.7, ugali: 0.7, sukuma: 1 } },
    { name: "Banana, milk & eggs", ingredients: { banana: 1, milk: 1, eggs: 2 } },
    { name: "Beans, ugali & sukuma wiki", ingredients: { beans: 0.7, ugali: 0.7, sukuma: 1 } },
    { name: "Eggs, rice & sukuma wiki", ingredients: { eggs: 2, rice: 0.7, sukuma: 1 } },
    { name: "Ndengu, rice & banana", ingredients: { ndengu: 0.7, rice: 0.7, banana: 1 } }
  ],
  lunch: [
    { name: "Chicken, rice & sukuma wiki", ingredients: { chicken: 1, rice: 1, sukuma: 1 } },
    { name: "Beans, rice & sukuma wiki", ingredients: { beans: 0.8, rice: 1, sukuma: 1 } },
    { name: "Ndengu, ugali & sukuma wiki", ingredients: { ndengu: 0.8, ugali: 1, sukuma: 1 } },
    { name: "Eggs, ugali & sukuma wiki", ingredients: { eggs: 3, ugali: 1, sukuma: 1 } },
    { name: "Chicken, ugali & sukuma wiki", ingredients: { chicken: 1, ugali: 1, sukuma: 1 } },
    { name: "Beans, ugali & sukuma wiki", ingredients: { beans: 0.8, ugali: 1, sukuma: 1 } },
    { name: "Ndengu, rice & sukuma wiki", ingredients: { ndengu: 0.8, rice: 1, sukuma: 1 } }
  ],
  dinner: [
    { name: "Chicken, ugali & sukuma wiki", ingredients: { chicken: 1, ugali: 1, sukuma: 1 } },
    { name: "Ndengu, rice & sukuma wiki", ingredients: { ndengu: 0.8, rice: 1, sukuma: 1 } },
    { name: "Beans, ugali & sukuma wiki", ingredients: { beans: 0.8, ugali: 1, sukuma: 1 } },
    { name: "Eggs, rice & sukuma wiki", ingredients: { eggs: 3, rice: 1, sukuma: 1 } },
    { name: "Chicken, rice & sukuma wiki", ingredients: { chicken: 1, rice: 1, sukuma: 1 } },
    { name: "Beans, rice & sukuma wiki", ingredients: { beans: 0.8, rice: 1, sukuma: 1 } },
    { name: "Ndengu, ugali & sukuma wiki", ingredients: { ndengu: 0.8, ugali: 1, sukuma: 1 } }
  ],
  snack: [
    { name: "Banana & milk", ingredients: { banana: 1, milk: 1 } },
    { name: "Boiled eggs & banana", ingredients: { eggs: 2, banana: 1 } },
    { name: "Ndengu snack bowl", ingredients: { ndengu: 0.5, banana: 1 } },
    { name: "Milk & banana", ingredients: { milk: 1, banana: 1 } },
    { name: "Boiled eggs & milk", ingredients: { eggs: 2, milk: 0.5 } },
    { name: "Beans & banana", ingredients: { beans: 0.5, banana: 1 } },
    { name: "Ndengu & milk", ingredients: { ndengu: 0.5, milk: 0.5 } }
  ]
};

const mealGoals = {
  "muscle-gain": {
    label: "Muscle gain",
    portions: { protein: 1.15, staple: 1.15, produce: 1, dairy: 1.1, fat: 1 }
  },
  "fat-loss": {
    label: "Fat loss",
    portions: { protein: 1, staple: 0.8, produce: 1.15, dairy: 1, fat: 1 }
  },
  maintenance: {
    label: "Maintenance",
    portions: { protein: 1, staple: 1, produce: 1, dairy: 1, fat: 1 }
  }
};

const mealDayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const mealSlots = ["breakfast", "lunch", "dinner", "snack"];
let mealPlanGeneration = 0;

function isFoodAllowedForDiet(foodId, diet) {
  if (diet === "vegan") return !["eggs", "milk", "chicken"].includes(foodId);
  if (diet === "vegetarian") return foodId !== "chicken";
  return true;
}

function updateMealFoodAvailability() {
  if (!mealPlannerForm || !mealDietSelect) return;
  const diet = mealDietSelect.value;
  const preferenceNote = document.querySelector("#food-preference-note");
  const checkboxes = mealPlannerForm.querySelectorAll('input[name="foods"]');

  checkboxes.forEach((checkbox) => {
    const allowed = isFoodAllowedForDiet(checkbox.value, diet);
    checkbox.disabled = !allowed;
    if (!allowed) checkbox.checked = false;
    checkbox.closest(".food-option").classList.toggle("is-disabled", !allowed);
  });

  if (preferenceNote) {
    preferenceNote.textContent = diet === "vegan"
      ? "Vegan plans exclude eggs, milk and chicken. Choose the plant-based foods you have available."
      : diet === "vegetarian"
        ? "Vegetarian plans exclude chicken. Choose the foods you have available."
        : "Choose foods to include. Your plan will only use selected foods that fit your dietary preference.";
  }
}

function makeMealRecipe(recipe, goal, selectedFoods, slot) {
  const portions = mealGoals[goal].portions;
  const ingredients = Object.entries(recipe.ingredients).map(([foodId, quantity]) => {
    const food = mealFoods[foodId];
    const adjustedQuantity = quantity * portions[food.group];
    return {
      foodId,
      quantity: adjustedQuantity,
      cost: food.cost * adjustedQuantity,
      calories: food.calories * adjustedQuantity,
      protein: food.protein * adjustedQuantity,
      carbs: food.carbs * adjustedQuantity,
      fat: food.fat * adjustedQuantity
    };
  });

  if (selectedFoods.includes("cooking-oil") && slot !== "snack") {
    const quantity = slot === "breakfast" ? 0.5 : 1;
    const oil = mealFoods["cooking-oil"];
    ingredients.push({
      foodId: "cooking-oil",
      quantity,
      cost: oil.cost * quantity,
      calories: oil.calories * quantity,
      protein: 0,
      carbs: 0,
      fat: oil.fat * quantity
    });
  }

  return ingredients.reduce((meal, ingredient) => ({
    ...meal,
    cost: meal.cost + ingredient.cost,
    calories: meal.calories + ingredient.calories,
    protein: meal.protein + ingredient.protein,
    carbs: meal.carbs + ingredient.carbs,
    fat: meal.fat + ingredient.fat
  }), {
    name: recipe.name,
    ingredients: ingredients.map((ingredient) => ingredient.foodId),
    cost: 0,
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });
}

function makeFallbackMeal(slot, dayIndex, selectedFoods, goal) {
  const proteins = selectedFoods.filter((foodId) => mealFoods[foodId].group === "protein");
  const staples = selectedFoods.filter((foodId) => mealFoods[foodId].group === "staple");
  const produce = selectedFoods.filter((foodId) => mealFoods[foodId].group === "produce");
  const protein = proteins[dayIndex % proteins.length];
  const staple = staples[(dayIndex + (slot === "dinner" ? 1 : 0)) % staples.length];
  const produceFood = produce[(dayIndex + (slot === "lunch" ? 1 : 0)) % produce.length];

  if (slot === "snack") {
    const snackFoods = selectedFoods.filter((foodId) => ["banana", "milk", "eggs", "beans", "ndengu"].includes(foodId));
    const snack = snackFoods.length ? snackFoods[dayIndex % snackFoods.length] : protein;
    const ingredients = { [snack]: snack === "eggs" ? 1 : 0.5 };
    if (snack !== "banana" && selectedFoods.includes("banana")) ingredients.banana = 1;
    const snackTitle = snack === "banana" ? "Banana snack" : `${mealFoods[snack].name} snack`;
    return makeMealRecipe({ name: snackTitle, ingredients }, goal, selectedFoods, slot);
  }

  const proteinQuantity = slot === "breakfast" ? (protein === "eggs" ? 2 : 0.7) : 1;
  const stapleQuantity = slot === "breakfast" ? 0.7 : 1;
  const ingredients = {
    [protein]: proteinQuantity,
    [staple]: stapleQuantity,
    [produceFood]: slot === "breakfast" ? 0.7 : 1
  };
  const title = `${mealFoods[protein].name}, ${mealFoods[staple].name.toLowerCase()} & ${mealFoods[produceFood].name.toLowerCase()}`;
  return makeMealRecipe({ name: title, ingredients }, goal, selectedFoods, slot);
}

function getMealScore(meal, goal, slot) {
  if (goal === "muscle-gain") return -(meal.protein * 2) + meal.calories * 0.001;
  if (goal === "fat-loss") return meal.calories / Math.max(meal.protein + 3, 5);
  const calorieGuide = { breakfast: 450, lunch: 600, dinner: 600, snack: 220 };
  return Math.abs(meal.calories - calorieGuide[slot]);
}

function getMealOptions(slot, selectedFoods, goal, dayIndex) {
  const options = mealRecipes[slot]
    .filter((recipe) => Object.keys(recipe.ingredients).every((foodId) => selectedFoods.includes(foodId)))
    .map((recipe) => makeMealRecipe(recipe, goal, selectedFoods, slot));

  if (options.length === 0) options.push(makeFallbackMeal(slot, dayIndex + mealPlanGeneration, selectedFoods, goal));
  return options.sort((first, second) => getMealScore(first, goal, slot) - getMealScore(second, goal, slot));
}

function chooseMealsForDay(dayIndex, selectedFoods, goal, budget) {
  const options = mealSlots.map((slot) => {
    const meals = getMealOptions(slot, selectedFoods, goal, dayIndex);
    const rotation = dayIndex % meals.length;
    return meals.slice(rotation).concat(meals.slice(0, rotation));
  });
  let chosenMeals = options.map((meals) => meals[0]);
  const selectedCost = chosenMeals.reduce((total, meal) => total + meal.cost, 0);

  if (selectedCost > budget) {
    chosenMeals = options.map((meals) => meals.reduce((cheapest, meal) => meal.cost < cheapest.cost ? meal : cheapest));
  }

  return chosenMeals;
}

function summarizeMeals(meals) {
  return meals.reduce((totals, meal) => ({
    cost: totals.cost + meal.cost,
    calories: totals.calories + meal.calories,
    protein: totals.protein + meal.protein,
    carbs: totals.carbs + meal.carbs,
    fat: totals.fat + meal.fat
  }), { cost: 0, calories: 0, protein: 0, carbs: 0, fat: 0 });
}

function formatEstimatedAmount(value) {
  return Math.round(value).toLocaleString();
}

function renderMealCard(dayIndex, meals) {
  const totals = summarizeMeals(meals);
  const card = createPlanElement("article", "meal-day-card");
  const header = createPlanElement("div", "meal-day-header");
  const dayTitle = createPlanElement("div", "");
  dayTitle.append(
    createPlanElement("span", "meal-day-number", `DAY ${String(dayIndex + 1).padStart(2, "0")}`),
    createPlanElement("h4", "meal-day-heading", mealDayNames[dayIndex])
  );
  const calorieLabel = createPlanElement("span", "meal-day-calories");
  calorieLabel.append(
    createPlanElement("strong", "", `${formatEstimatedAmount(totals.calories)} kcal`),
    document.createTextNode(`~ KSh ${formatEstimatedAmount(totals.cost)} / day`)
  );
  header.append(dayTitle, calorieLabel);
  card.append(header);

  const macros = createPlanElement("div", "meal-macros");
  [
    ["Protein", totals.protein],
    ["Carbs", totals.carbs],
    ["Fats", totals.fat]
  ].forEach(([label, amount]) => {
    const macro = createPlanElement("div", "meal-macro");
    macro.append(
      createPlanElement("strong", "", `${formatEstimatedAmount(amount)} g`),
      createPlanElement("span", "", label)
    );
    macros.append(macro);
  });
  card.append(macros);

  const mealList = createPlanElement("ul", "meal-list");
  meals.forEach((meal, mealIndex) => {
    const item = createPlanElement("li", "meal-item");
    const itemHeader = createPlanElement("div", "meal-item-header");
    itemHeader.append(
      createPlanElement("span", "meal-item-type", mealSlots[mealIndex]),
      createPlanElement("span", "meal-item-cost", `~ KSh ${formatEstimatedAmount(meal.cost)}`)
    );
    item.append(
      itemHeader,
      createPlanElement("p", "meal-item-name", meal.name),
      createPlanElement("p", "meal-item-foods", meal.ingredients.map((foodId) => mealFoods[foodId].name).join(" · "))
    );
    mealList.append(item);
  });
  card.append(mealList);
  return { card, totals };
}

function showMealFormMessage(message) {
  if (!mealFormMessage) return;
  mealFormMessage.textContent = message;
  mealFormMessage.hidden = !message;
}

function generateMealPlan() {
  if (!mealPlannerForm || !mealPlanResults || !mealDaysGrid || !mealPlanSummary || !mealBudgetStatus) return;

  const formData = new FormData(mealPlannerForm);
  const goal = formData.get("goal");
  const diet = formData.get("diet");
  const budget = Number(formData.get("budget"));
  const selectedFoods = formData.getAll("foods").filter((foodId) => (
    mealFoods[foodId] && isFoodAllowedForDiet(foodId, diet)
  ));
  const hasProtein = selectedFoods.some((foodId) => mealFoods[foodId].group === "protein");
  const hasStaple = selectedFoods.some((foodId) => mealFoods[foodId].group === "staple");
  const hasProduce = selectedFoods.some((foodId) => mealFoods[foodId].group === "produce");

  if (!mealGoals[goal] || !Number.isFinite(budget) || budget < 100 || budget > 3000) {
    showMealFormMessage("Enter a daily budget between KSh 100 and KSh 3,000.");
    return;
  }
  if (!hasProtein || !hasStaple || !hasProduce) {
    showMealFormMessage("Select at least one protein source, one staple (rice or ugali), and one produce food (sukuma wiki or banana) that fits your dietary preference.");
    return;
  }

  showMealFormMessage("");
  mealPlanGeneration += 1;
  mealDaysGrid.replaceChildren();

  let overBudgetDays = 0;
  let highestDailyCost = 0;
  mealDayNames.forEach((dayName, dayIndex) => {
    const meals = chooseMealsForDay(dayIndex, selectedFoods, goal, budget);
    const renderedDay = renderMealCard(dayIndex, meals);
    mealDaysGrid.append(renderedDay.card);
    highestDailyCost = Math.max(highestDailyCost, renderedDay.totals.cost);
    if (renderedDay.totals.cost > budget) overBudgetDays += 1;
  });

  const dietLabels = { none: "No restriction", vegetarian: "Vegetarian", vegan: "Vegan" };
  mealPlanSummary.textContent = `${mealGoals[goal].label} · KSh ${formatEstimatedAmount(budget)} daily budget · ${dietLabels[diet]} · ${selectedFoods.length} foods selected`;
  mealBudgetStatus.classList.toggle("is-over-budget", overBudgetDays > 0);
  mealBudgetStatus.textContent = overBudgetDays > 0
    ? `${overBudgetDays} day${overBudgetDays === 1 ? "" : "s"} exceed the selected budget. The lowest available meal combinations are shown; the highest estimate is ~KSh ${formatEstimatedAmount(highestDailyCost)}. Try increasing your budget or selecting more lower-cost foods.`
    : "All estimated daily menus fit within your selected budget. Local prices and serving sizes vary.";
  mealPlanResults.hidden = false;
  mealPlanResults.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "start"
  });
}

if (mealPlannerForm && mealPlanResults && mealDaysGrid && mealPlanSummary && mealBudgetStatus) {
  updateMealFoodAvailability();
  mealDietSelect.addEventListener("change", updateMealFoodAvailability);
  mealPlannerForm.addEventListener("change", () => showMealFormMessage(""));
  mealPlannerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    generateMealPlan();
  });

  if (mealRegenerateButton) mealRegenerateButton.addEventListener("click", generateMealPlan);
}

const progressForm = document.querySelector("#progress-form");
const progressStorageStatus = document.querySelector("#progress-storage-status");
const progressFormMessage = document.querySelector("#progress-form-message");
const weeklySummaryGrid = document.querySelector("#weekly-summary-grid");
const progressWeekTitle = document.querySelector("#progress-week-title");
const workoutWeekGrid = document.querySelector("#workout-week-grid");
const progressCharts = document.querySelector("#progress-charts");
const personalRecordsList = document.querySelector("#personal-records-list");
const progressHistoryList = document.querySelector("#progress-history-list");
const historyCount = document.querySelector("#history-count");
const progressStorageKey = "crisFitProgressTrackerV1";
const metricDefinitions = [
  { key: "weight", label: "Weight", unit: "kg", max: 500 },
  { key: "waist", label: "Waist", unit: "cm", max: 300 },
  { key: "chest", label: "Chest", unit: "cm", max: 300 },
  { key: "arm", label: "Arm", unit: "cm", max: 150 }
];
let progressState = { version: 1, entries: [], completedDays: [] };
let progressStorageReady = true;

function createProgressElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = text;
  return element;
}

function createChartElement(tagName, attributes) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tagName);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, String(value)));
  return element;
}

function formatLocalDateKey(date) {
  const yearValue = date.getFullYear();
  const monthValue = String(date.getMonth() + 1).padStart(2, "0");
  const dayValue = String(date.getDate()).padStart(2, "0");
  return `${yearValue}-${monthValue}-${dayValue}`;
}

function parseLocalDateKey(dateKey) {
  const [yearValue, monthValue, dayValue] = dateKey.split("-").map(Number);
  return new Date(yearValue, monthValue - 1, dayValue);
}

function isValidProgressDate(dateKey) {
  if (typeof dateKey !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  return formatLocalDateKey(parseLocalDateKey(dateKey)) === dateKey;
}

function isValidProgressEntry(entry) {
  if (!entry || typeof entry !== "object" || typeof entry.id !== "string" || !isValidProgressDate(entry.date)) return false;
  if (!Number.isFinite(entry.createdAt)) return false;

  const hasValidMetrics = metricDefinitions.every(({ key, max }) => (
    entry[key] === null || (Number.isFinite(entry[key]) && entry[key] > 0 && entry[key] <= max)
  ));
  if (!hasValidMetrics) return false;
  if (entry.performance === null) return true;

  const performance = entry.performance;
  return Boolean(
    performance &&
    typeof performance.exercise === "string" &&
    performance.exercise.trim() &&
    (performance.load === null || (Number.isFinite(performance.load) && performance.load >= 0 && performance.load <= 1000)) &&
    Number.isInteger(performance.sets) && performance.sets >= 1 && performance.sets <= 30 &&
    Number.isInteger(performance.reps) && performance.reps >= 1 && performance.reps <= 1000
  );
}

function isValidProgressState(value) {
  return Boolean(
    value &&
    value.version === 1 &&
    Array.isArray(value.entries) &&
    value.entries.every(isValidProgressEntry) &&
    Array.isArray(value.completedDays) &&
    value.completedDays.every(isValidProgressDate)
  );
}

function setProgressStorageStatus(message, isError) {
  if (!progressStorageStatus) return;
  progressStorageStatus.textContent = message;
  progressStorageStatus.classList.toggle("is-error", Boolean(isError));
}

function setProgressFormMessage(message) {
  if (!progressFormMessage) return;
  progressFormMessage.textContent = message;
  progressFormMessage.hidden = !message;
}

function disableProgressSaving() {
  if (progressForm) {
    progressForm.querySelectorAll("input, button").forEach((control) => {
      control.disabled = true;
    });
  }
  if (workoutWeekGrid) {
    workoutWeekGrid.querySelectorAll("button").forEach((button) => {
      button.disabled = true;
    });
  }
}

function loadProgressState() {
  let storedValue;
  try {
    storedValue = window.localStorage.getItem(progressStorageKey);
  } catch (error) {
    progressStorageReady = false;
    setProgressStorageStatus("Local storage is unavailable. Progress entries cannot be saved in this browser.", true);
    return;
  }

  if (!storedValue) return;

  try {
    const parsedState = JSON.parse(storedValue);
    if (!isValidProgressState(parsedState)) {
      throw new Error("Stored tracker data has an invalid format.");
    }
    progressState = parsedState;
  } catch (error) {
    progressStorageReady = false;
    setProgressStorageStatus("Saved tracker data could not be read. To protect your entries, saving is disabled.", true);
  }
}

function saveProgressState(nextState, successMessage) {
  if (!progressStorageReady) {
    setProgressStorageStatus("Progress was not saved because local storage is unavailable.", true);
    return false;
  }

  try {
    window.localStorage.setItem(progressStorageKey, JSON.stringify(nextState));
  } catch (error) {
    progressStorageReady = false;
    setProgressStorageStatus("Could not save progress to this browser. Check available storage and try again.", true);
    disableProgressSaving();
    return false;
  }

  progressState = nextState;
  renderProgressTracker();
  setProgressStorageStatus(successMessage, false);
  window.dispatchEvent(new Event("crisfit:progress-updated"));
  return true;
}

function getWeekDates() {
  const today = new Date();
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
}

function formatShortDate(dateKey) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(parseLocalDateKey(dateKey));
}

function formatLongDate(dateKey) {
  return new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(parseLocalDateKey(dateKey));
}

function getSortedProgressEntries() {
  return [...progressState.entries].sort((first, second) => (
    first.date.localeCompare(second.date) || first.createdAt - second.createdAt
  ));
}

function renderWeeklySummary(weekDates) {
  if (!weeklySummaryGrid || !progressWeekTitle) return;
  weeklySummaryGrid.replaceChildren();

  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];
  progressWeekTitle.textContent = `${formatShortDate(formatLocalDateKey(weekStart))} — ${formatShortDate(formatLocalDateKey(weekEnd))}`.toUpperCase();
  const weekKeys = new Set(weekDates.map(formatLocalDateKey));
  const entriesThisWeek = getSortedProgressEntries().filter((entry) => weekKeys.has(entry.date));
  const completedThisWeek = weekDates.filter((date) => progressState.completedDays.includes(formatLocalDateKey(date))).length;

  const workoutStat = createProgressElement("div", "weekly-stat");
  workoutStat.append(
    createProgressElement("span", "weekly-stat-label", "Workouts"),
    createProgressElement("strong", "weekly-stat-value", `${completedThisWeek} / 7`),
    createProgressElement("span", "weekly-stat-detail", "completed this week")
  );
  weeklySummaryGrid.append(workoutStat);

  metricDefinitions.forEach((metric) => {
    const values = entriesThisWeek.filter((entry) => entry[metric.key] !== null);
    const stat = createProgressElement("div", "weekly-stat");
    let value = "—";
    let detail = "No check-in this week";

    if (values.length === 1) {
      value = `${values[0][metric.key].toFixed(1)} ${metric.unit}`;
      detail = "1 check-in this week";
    } else if (values.length > 1) {
      const firstValue = values[0][metric.key];
      const latestValue = values[values.length - 1][metric.key];
      const difference = latestValue - firstValue;
      const sign = difference > 0 ? "+" : "";
      value = `${sign}${difference.toFixed(1)} ${metric.unit}`;
      detail = `${firstValue.toFixed(1)} → ${latestValue.toFixed(1)} ${metric.unit}`;
    }

    stat.append(
      createProgressElement("span", "weekly-stat-label", metric.label),
      createProgressElement("strong", "weekly-stat-value", value),
      createProgressElement("span", "weekly-stat-detail", detail)
    );
    weeklySummaryGrid.append(stat);
  });
}

function renderWorkoutWeek(weekDates) {
  if (!workoutWeekGrid) return;
  workoutWeekGrid.replaceChildren();
  weekDates.forEach((date) => {
    const dateKey = formatLocalDateKey(date);
    const isComplete = progressState.completedDays.includes(dateKey);
    const isFuture = dateKey > formatLocalDateKey(new Date());
    const button = createProgressElement("button", "workout-day-toggle");
    button.type = "button";
    button.dataset.date = dateKey;
    button.setAttribute("aria-pressed", String(isComplete));
    const dayStatus = isComplete ? "workout completed" : isFuture ? "upcoming workout" : "mark workout complete";
    button.setAttribute("aria-label", `${new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(date)}: ${dayStatus}`);
    button.append(
      createProgressElement("span", "workout-day-name", new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date)),
      createProgressElement("span", "workout-day-date", String(date.getDate())),
      createProgressElement("span", "workout-day-status", isComplete ? "Done ✓" : "Mark done")
    );
    button.disabled = !progressStorageReady || isFuture;
    workoutWeekGrid.append(button);
  });
}

function renderMetricChart(metric) {
  const card = createProgressElement("article", "metric-chart-card");
  const heading = createProgressElement("div", "metric-chart-heading");
  heading.append(
    createProgressElement("h4", "", metric.label),
    createProgressElement("span", "", metric.unit)
  );
  card.append(heading);

  const points = getSortedProgressEntries()
    .filter((entry) => entry[metric.key] !== null)
    .slice(-10);

  if (points.length === 0) {
    card.append(createProgressElement("div", "metric-chart-empty", "Add a dated check-in to see this chart."));
    return card;
  }

  const width = 340;
  const height = 150;
  const padding = { top: 14, right: 12, bottom: 28, left: 39 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const values = points.map((entry) => entry[metric.key]);
  let minimum = Math.min(...values);
  let maximum = Math.max(...values);
  const range = maximum - minimum || Math.max(minimum * 0.06, 1);
  minimum -= range * 0.15;
  maximum += range * 0.15;

  const svg = createChartElement("svg", {
    class: "metric-chart",
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": `${metric.label} trend chart with ${points.length} entries, from ${formatShortDate(points[0].date)} to ${formatShortDate(points[points.length - 1].date)}`
  });
  svg.append(createChartElement("title", {}));
  svg.firstElementChild.textContent = `${metric.label} over time`;

  for (let index = 0; index <= 2; index += 1) {
    const y = padding.top + (plotHeight / 2) * index;
    const value = maximum - ((maximum - minimum) / 2) * index;
    svg.append(
      createChartElement("line", { x1: padding.left, y1: y, x2: width - padding.right, y2: y, class: "chart-grid-line" }),
      Object.assign(createChartElement("text", { x: 0, y: y + 3, class: "chart-axis-label" }), { textContent: value.toFixed(1) })
    );
  }

  const coordinates = points.map((entry, index) => {
    const x = points.length === 1
      ? padding.left + plotWidth / 2
      : padding.left + (plotWidth / (points.length - 1)) * index;
    const y = padding.top + ((maximum - entry[metric.key]) / (maximum - minimum)) * plotHeight;
    return { x, y, entry };
  });
  svg.append(createChartElement("polyline", {
    points: coordinates.map(({ x, y }) => `${x},${y}`).join(" "),
    class: "chart-data-line"
  }));
  coordinates.forEach(({ x, y, entry }, index) => {
    svg.append(createChartElement("circle", { cx: x, cy: y, r: 3.5, class: "chart-data-point" }));
    if (points.length <= 5 || index === 0 || index === points.length - 1) {
      svg.append(Object.assign(createChartElement("text", {
        x,
        y: height - 7,
        "text-anchor": index === 0 ? "start" : index === points.length - 1 ? "end" : "middle",
        class: "chart-axis-label"
      }), { textContent: formatShortDate(entry.date) }));
    }
  });
  card.append(svg);
  return card;
}

function renderProgressCharts() {
  if (!progressCharts) return;
  progressCharts.replaceChildren();
  metricDefinitions.forEach((metric) => progressCharts.append(renderMetricChart(metric)));
}

function getPersonalRecords() {
  const records = new Map();
  progressState.entries.forEach((entry) => {
    if (!entry.performance) return;
    const performance = entry.performance;
    const key = performance.exercise.trim().toLowerCase();
    const current = records.get(key);
    const load = performance.load === null ? 0 : performance.load;
    const isBetter = !current ||
      load > current.load ||
      (load === current.load && performance.reps > current.reps) ||
      (load === current.load && performance.reps === current.reps && performance.sets > current.sets);

    if (isBetter) {
      records.set(key, {
        exercise: performance.exercise.trim(),
        load,
        reps: performance.reps,
        sets: performance.sets,
        date: entry.date
      });
    }
  });
  return [...records.values()].sort((first, second) => first.exercise.localeCompare(second.exercise));
}

function renderPersonalRecords() {
  if (!personalRecordsList) return;
  personalRecordsList.replaceChildren();
  const records = getPersonalRecords();

  if (records.length === 0) {
    personalRecordsList.append(createProgressElement("p", "records-empty", "Log an exercise with its load and reps to start building your personal records."));
    return;
  }

  records.forEach((record) => {
    const item = createProgressElement("div", "record-item");
    const exercise = createProgressElement("div", "");
    exercise.append(
      createProgressElement("span", "record-exercise", record.exercise),
      createProgressElement("span", "record-date", `Best logged ${formatShortDate(record.date)}`)
    );
    const value = createProgressElement("strong", "record-value");
    value.textContent = record.load > 0 ? `${record.load.toFixed(1)} kg` : `${record.reps} reps`;
    value.append(createProgressElement("small", "", record.load > 0 ? `${record.reps} reps · ${record.sets} sets` : `${record.sets} sets`));
    item.append(exercise, value);
    personalRecordsList.append(item);
  });
}

function formatMetricHistory(entry) {
  const details = metricDefinitions
    .filter((metric) => entry[metric.key] !== null)
    .map((metric) => `${metric.label} ${entry[metric.key].toFixed(1)} ${metric.unit}`);
  return details.length ? details.join(" · ") : "Workout performance";
}

function renderProgressHistory() {
  if (!progressHistoryList || !historyCount) return;
  progressHistoryList.replaceChildren();
  const entries = [...progressState.entries].sort((first, second) => (
    second.date.localeCompare(first.date) || second.createdAt - first.createdAt
  ));
  historyCount.textContent = `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;

  if (entries.length === 0) {
    progressHistoryList.append(createProgressElement("p", "history-empty", "Your saved check-ins and workout logs will appear here."));
    return;
  }

  entries.forEach((entry) => {
    const item = createProgressElement("article", "progress-history-item");
    const main = createProgressElement("div", "history-main");
    main.append(
      createProgressElement("span", "history-date", formatLongDate(entry.date)),
      createProgressElement("span", "history-detail", formatMetricHistory(entry))
    );
    if (entry.performance) {
      const performance = entry.performance;
      const loadText = performance.load === null ? "" : `${performance.load.toFixed(1)} kg × `;
      main.append(createProgressElement(
        "span",
        "history-performance",
        `${performance.exercise}: ${loadText}${performance.reps} reps · ${performance.sets} sets`
      ));
    }
    item.append(main);
    progressHistoryList.append(item);
  });
}

function renderProgressTracker() {
  const weekDates = getWeekDates();
  renderWeeklySummary(weekDates);
  renderWorkoutWeek(weekDates);
  renderProgressCharts();
  renderPersonalRecords();
  renderProgressHistory();
}

function handleProgressEntry(event) {
  event.preventDefault();
  if (!progressForm || !progressStorageReady) return;

  const formData = new FormData(progressForm);
  const date = formData.get("date");
  const measurements = {};
  metricDefinitions.forEach(({ key }) => {
    const value = formData.get(key);
    measurements[key] = value === "" ? null : Number(value);
  });

  const exercise = String(formData.get("exercise") || "").trim();
  const loadInput = formData.get("load");
  const repsInput = formData.get("reps");
  const setsInput = formData.get("sets");
  const hasPerformanceDetails = loadInput !== "" || repsInput !== "";
  let performance = null;

  if (!isValidProgressDate(date) || date > formatLocalDateKey(new Date())) {
    setProgressFormMessage("Choose a valid date that is not in the future.");
    return;
  }

  if (exercise && repsInput === "") {
    setProgressFormMessage("Add the reps completed for this exercise, or clear the exercise field.");
    return;
  }
  if (!exercise && hasPerformanceDetails) {
    setProgressFormMessage("Add an exercise name to save workout performance.");
    return;
  }
  if (exercise) {
    performance = {
      exercise,
      load: loadInput === "" ? null : Number(loadInput),
      sets: Number(setsInput || 1),
      reps: Number(repsInput)
    };
  }

  if (!performance && metricDefinitions.every(({ key }) => measurements[key] === null)) {
    setProgressFormMessage("Add at least one body measurement or a workout performance result.");
    return;
  }

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    date,
    ...measurements,
    performance,
    createdAt: Date.now()
  };
  const nextState = { ...progressState, entries: [...progressState.entries, entry] };

  if (saveProgressState(nextState, "Progress entry saved locally in this browser.")) {
    progressForm.reset();
    const dateInput = progressForm.querySelector('[name="date"]');
    dateInput.value = formatLocalDateKey(new Date());
    dateInput.max = dateInput.value;
    setProgressFormMessage("");
  }
}

if (progressForm && weeklySummaryGrid && workoutWeekGrid) {
  const progressDateInput = progressForm.querySelector('[name="date"]');
  if (progressDateInput) {
    progressDateInput.value = formatLocalDateKey(new Date());
    progressDateInput.max = progressDateInput.value;
  }

  loadProgressState();
  renderProgressTracker();
  if (!progressStorageReady) disableProgressSaving();

  progressForm.addEventListener("submit", handleProgressEntry);
  progressForm.addEventListener("input", () => setProgressFormMessage(""));
  workoutWeekGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".workout-day-toggle");
    if (!button || !progressStorageReady) return;
    const date = button.dataset.date;
    const isComplete = progressState.completedDays.includes(date);
    const completedDays = isComplete
      ? progressState.completedDays.filter((completedDate) => completedDate !== date)
      : [...progressState.completedDays, date];
    saveProgressState({ ...progressState, completedDays }, isComplete
      ? "Workout completion removed."
      : "Workout completion saved locally.");
  });
}

const coachChatForm = document.querySelector("#coach-chat-form");
const coachChatInput = document.querySelector("#coach-chat-input");
const coachChatLog = document.querySelector("#coach-chat-log");
const coachChatStatus = document.querySelector("#coach-chat-status");
const coachSuggestionButtons = document.querySelectorAll(".coach-suggestion");

function getDemoCoachResponse(message) {
  const question = message.toLowerCase();

  if (/\b(chest pain|faint(?:ing)?|severe shortness of breath|difficulty breathing|can't breathe|cannot breathe)\b/i.test(question)) {
    return "Stop exercising now. These symptoms may need urgent attention: contact local emergency services or seek immediate medical care. Do not resume training until a qualified clinician says it is safe.";
  }

  if (/\b(pain(?:ful)?|injur(?:y|ies|ed)|hurt(?:s|ing)?|swelling|numb(?:ness)?|tingling|fractur(?:e|ed)|sprain(?:ed)?|strain(?:ed)?|tear(?:s|ing)?|concussion)\b/i.test(question)) {
    return "I can't assess pain or injuries. Never train through serious, sharp or worsening pain, and don't ignore an injury. Stop the activity and seek advice from a qualified health professional. If you're asking about prevention, warm up, use controlled technique and increase training gradually.";
  }

  if (/\b(breath(?:e|ing)?|inhale|exhale|breathless)\b/i.test(question)) {
    return "For most strength exercises, keep your breathing steady: inhale during the easier part and exhale through the effort. Avoid forcing long breath holds; pause if you feel light-headed or unusually short of breath. These are general cues, not medical advice.";
  }

  if (/\b(stretch|stretching|mobility|flexibility|warm.?up)\b/i.test(question)) {
    return "Start with a few minutes of easy movement, then stretch gently to a comfortable tension—never force a range or bounce into it. Move slowly and keep breathing. Stop if you feel sharp or worsening pain; a stretch should not be painful.";
  }

  if (/\b(technique|form|squat|deadlift|bench press|push.?up|lunge|how do i perform|how to perform)\b/i.test(question)) {
    return "Technique depends on the specific movement. Start with a light, manageable variation, move under control through a comfortable range, and keep your balance and breathing steady. If you share the exercise and the part you find difficult, I can offer general technique cues. Stop if you feel serious pain.";
  }

  if (/\b(recover|recovery|rest day|sleep|deload|soreness)\b/i.test(question)) {
    return "Recovery is part of training. Leave time between hard sessions for the same muscles, aim for consistent sleep, eat regular balanced meals and use easy movement on rest days if it feels comfortable. Scale back if fatigue keeps building.";
  }

  if (/\b(fat.?loss|lose weight|weight loss|body fat|cutting)\b/i.test(question)) {
    return "For sustainable fat loss, combine regular movement and strength training with balanced portions you can maintain. Include protein-rich foods and vegetables, and avoid crash diets or trying to compensate with punishing workouts. Individual nutrition needs vary, so I can't set a personal calorie target in this demo.";
  }

  if (/\b(muscle|hypertrophy|build size|bulking|muscle gain)\b/i.test(question)) {
    return "For muscle growth, train major muscle groups consistently, use a variation you can perform with controlled technique, and gradually add a few reps or a small amount of load as it gets easier. Pair training with enough food, protein-rich options and recovery. Start conservatively and adjust to your experience.";
  }

  if (/\b(nutrition|eat|food|meal|protein|carb|diet|hydration|water)\b/i.test(question)) {
    return "A practical starting point is a balanced meal with a staple, protein and vegetables or fruit. Affordable options can include beans or ndengu with rice or ugali and sukuma wiki, plus eggs, milk, chicken or bananas when available. Choose portions that suit you and drink to thirst; special medical diets need qualified advice.";
  }

  if (/\b(workout|training|routine|beginner|sets|reps|exercise plan|how often)\b/i.test(question)) {
    return "A manageable starting routine is 2–3 full-body sessions per week with rest or easy movement between harder days. Practice a push, pull, leg and core movement with a comfortable variation; begin with a few controlled sets and build gradually. Adjust to your experience and recovery.";
  }

  return "I can offer general demo tips about workouts, muscle building, fat loss, nutrition, recovery, stretching, breathing and exercise technique. Try one of the suggested questions, or tell me your goal and which topic you'd like help with.";
}

function addCoachMessage(sender, text, isUser) {
  if (!coachChatLog) return;
  const message = createProgressElement("article", `chat-message${isUser ? " is-user" : ""}`);
  message.append(
    createProgressElement("span", "chat-message-sender", sender),
    createProgressElement("p", "chat-message-bubble", text)
  );
  coachChatLog.append(message);
  coachChatLog.scrollTop = coachChatLog.scrollHeight;
}

function sendCoachMessage(text, focusAfterSend) {
  const message = text.trim().slice(0, 500);
  if (!message || !coachChatLog) return;
  addCoachMessage("YOU", message, true);
  addCoachMessage("DEMO COACH", getDemoCoachResponse(message), false);
  if (coachChatInput) {
    coachChatInput.value = "";
    if (focusAfterSend) coachChatInput.focus();
  }
  if (coachChatStatus) coachChatStatus.textContent = "Demo response generated on this page. Messages are not sent to an AI service or saved.";
}

if (coachChatForm && coachChatInput && coachChatLog) {
  addCoachMessage(
    "DEMO COACH",
    "Hi, I'm the CRIS FIT demo coach. Ask me about training, nutrition, recovery or movement. I use built-in topic responses; no AI service is connected. If you have serious pain or an injury, stop and get qualified help.",
    false
  );

  coachChatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendCoachMessage(coachChatInput.value, true);
  });

  coachChatInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      coachChatForm.requestSubmit();
    }
  });

  coachSuggestionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      sendCoachMessage(button.dataset.question || button.textContent, false);
    });
  });
}

const profileForm = document.querySelector("#profile-form");
const profileEditToggle = document.querySelector("#profile-edit-toggle");
const profileCancelButton = document.querySelector("#profile-cancel");
const profileGenderSelect = document.querySelector("#profile-gender");
const profileGenderOtherWrap = document.querySelector("#profile-gender-other-wrap");
const profileGenderOtherInput = document.querySelector("#profile-gender-other");
const profileFormTitle = document.querySelector("#profile-form-title");
const profileFormMessage = document.querySelector("#profile-form-message");
const profileStorageStatus = document.querySelector("#profile-storage-status");
const profileOverviewContent = document.querySelector("#profile-overview-content");
const dashboardGreeting = document.querySelector("#dashboard-greeting");
const dashboardStatsGrid = document.querySelector("#dashboard-stats-grid");
const dashboardProgressSummary = document.querySelector("#dashboard-progress-summary");
const profileStorageKey = "crisFitUserProfileV1";
const profileGoalLabels = {
  "muscle-gain": "Muscle gain",
  "fat-loss": "Fat loss",
  strength: "Strength",
  "general-fitness": "General fitness",
  maintenance: "Maintenance"
};
const profileExperienceLabels = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced"
};
const profileTrainingStyleLabels = {
  strength: "Strength training",
  calisthenics: "Calisthenics",
  cardio: "Cardio",
  group: "Group classes",
  mixed: "A mix of everything",
  home: "Home workouts"
};
const profileGenderLabels = {
  "prefer-not-to-say": "Prefer not to say",
  woman: "Woman",
  man: "Man",
  "non-binary": "Non-binary",
  "self-describe": "Self-describe"
};
let userProfile = null;
let profileStorageReady = true;

function isValidUserProfile(profile) {
  return Boolean(
    profile &&
    profile.version === 1 &&
    typeof profile.name === "string" &&
    profile.name.trim().length > 0 &&
    profile.name.length <= 60 &&
    Number.isInteger(profile.age) && profile.age >= 13 && profile.age <= 120 &&
    Object.prototype.hasOwnProperty.call(profileGenderLabels, profile.gender) &&
    typeof profile.genderOther === "string" && profile.genderOther.length <= 40 &&
    Number.isFinite(profile.height) && profile.height >= 100 && profile.height <= 250 &&
    Number.isFinite(profile.weight) && profile.weight >= 0.1 && profile.weight <= 500 &&
    Object.prototype.hasOwnProperty.call(profileGoalLabels, profile.goal) &&
    Object.prototype.hasOwnProperty.call(profileExperienceLabels, profile.experience) &&
    Object.prototype.hasOwnProperty.call(profileTrainingStyleLabels, profile.trainingStyle) &&
    Number.isFinite(profile.updatedAt)
  );
}

function setProfileStorageStatus(message, isError) {
  if (!profileStorageStatus) return;
  profileStorageStatus.textContent = message;
  profileStorageStatus.classList.toggle("is-error", Boolean(isError));
}

function setProfileFormMessage(message) {
  if (!profileFormMessage) return;
  profileFormMessage.textContent = message;
  profileFormMessage.hidden = !message;
}

function disableProfileSaving() {
  if (profileForm) {
    profileForm.querySelectorAll("input, select, button[type='submit']").forEach((control) => {
      control.disabled = true;
    });
  }
  if (profileEditToggle) profileEditToggle.disabled = true;
}

function loadUserProfile() {
  let storedValue;
  try {
    storedValue = window.localStorage.getItem(profileStorageKey);
  } catch (error) {
    profileStorageReady = false;
    setProfileStorageStatus("Local storage is unavailable. Profile information cannot be saved in this browser.", true);
    return;
  }

  if (!storedValue) return;

  try {
    const parsedProfile = JSON.parse(storedValue);
    if (!isValidUserProfile(parsedProfile)) {
      throw new Error("Stored profile data has an invalid format.");
    }
    userProfile = parsedProfile;
  } catch (error) {
    profileStorageReady = false;
    setProfileStorageStatus("Saved profile data could not be read. To protect your information, saving is disabled.", true);
  }
}

function fillProfileForm(profile) {
  if (!profileForm) return;
  profileForm.reset();
  if (profile) {
    profileForm.elements.name.value = profile.name;
    profileForm.elements.age.value = String(profile.age);
    profileForm.elements.gender.value = profile.gender;
    profileForm.elements.genderOther.value = profile.genderOther;
    profileForm.elements.height.value = String(profile.height);
    profileForm.elements.weight.value = String(profile.weight);
    profileForm.elements.goal.value = profile.goal;
    profileForm.elements.experience.value = profile.experience;
    profileForm.elements.trainingStyle.value = profile.trainingStyle;
  }
  updateProfileGenderField();
}

function updateProfileGenderField() {
  if (!profileGenderSelect || !profileGenderOtherWrap || !profileGenderOtherInput) return;
  const isSelfDescribe = profileGenderSelect.value === "self-describe";
  profileGenderOtherWrap.hidden = !isSelfDescribe;
  profileGenderOtherInput.required = isSelfDescribe;
  if (!isSelfDescribe) profileGenderOtherInput.value = "";
}

function createDashboardStat(label, value, detail) {
  const card = createProgressElement("article", "dashboard-stat-card");
  card.append(
    createProgressElement("span", "dashboard-stat-label", label),
    createProgressElement("strong", "dashboard-stat-value", value),
    createProgressElement("span", "dashboard-stat-detail", detail)
  );
  return card;
}

function getLatestWeightEntry() {
  return getSortedProgressEntries().reverse().find((entry) => entry.weight !== null) || null;
}

function getWorkoutStreak() {
  const completedDays = new Set(progressState.completedDays);
  const today = new Date();
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!completedDays.has(formatLocalDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (completedDays.has(formatLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function renderProfileOverview() {
  if (!profileOverviewContent) return;
  profileOverviewContent.replaceChildren();

  if (!userProfile) {
    profileOverviewContent.append(createProgressElement(
      "p",
      "profile-empty-state",
      "Create your profile to see your personal details and current fitness goal here."
    ));
    return;
  }

  const gender = userProfile.gender === "self-describe" && userProfile.genderOther
    ? userProfile.genderOther
    : profileGenderLabels[userProfile.gender];
  const details = [
    ["Name", userProfile.name],
    ["Age", `${userProfile.age}`],
    ["Gender", gender],
    ["Height", `${userProfile.height.toFixed(1)} cm`],
    ["Profile weight", `${userProfile.weight.toFixed(1)} kg`],
    ["Fitness goal", profileGoalLabels[userProfile.goal]],
    ["Experience", profileExperienceLabels[userProfile.experience]],
    ["Training style", profileTrainingStyleLabels[userProfile.trainingStyle]]
  ];

  details.forEach(([label, value]) => {
    const detail = createProgressElement("div", "profile-detail");
    detail.append(
      createProgressElement("span", "profile-detail-label", label),
      createProgressElement("span", "profile-detail-value", value)
    );
    profileOverviewContent.append(detail);
  });
}

function renderDashboardProgressSummary() {
  if (!dashboardProgressSummary) return;
  dashboardProgressSummary.replaceChildren();
  const entries = getSortedProgressEntries();
  let hasAnyMetrics = false;

  metricDefinitions.forEach((metric) => {
    const values = entries.filter((entry) => entry[metric.key] !== null);
    if (values.length === 0) return;
    hasAnyMetrics = true;

    const latest = values[values.length - 1];
    const previous = values.length > 1 ? values[values.length - 2] : null;
    let value = `${latest[metric.key].toFixed(1)} ${metric.unit} · ${formatShortDate(latest.date)}`;
    if (previous) {
      const difference = latest[metric.key] - previous[metric.key];
      const sign = difference > 0 ? "+" : "";
      value += ` (${sign}${difference.toFixed(1)} ${metric.unit} since previous)`;
    }

    const row = createProgressElement("div", "dashboard-progress-row");
    row.append(
      createProgressElement("span", "dashboard-progress-label", metric.label),
      createProgressElement("span", "dashboard-progress-value", value)
    );
    dashboardProgressSummary.append(row);
  });

  if (!hasAnyMetrics) {
    dashboardProgressSummary.append(createProgressElement(
      "p",
      "dashboard-progress-empty",
      "Log measurements in your Progress Tracker to see changes and check-in details here."
    ));
  }
}

function renderUserDashboard() {
  if (!dashboardStatsGrid) return;
  const latestWeightEntry = getLatestWeightEntry();
  const weight = latestWeightEntry
    ? `${latestWeightEntry.weight.toFixed(1)} kg`
    : userProfile
      ? `${userProfile.weight.toFixed(1)} kg`
      : "—";
  const weightDetail = latestWeightEntry
    ? `Progress log · ${formatShortDate(latestWeightEntry.date)}`
    : userProfile
      ? "From your profile"
      : "Add a profile or progress log";
  const completedWorkouts = new Set(progressState.completedDays).size;
  const streak = getWorkoutStreak();

  if (dashboardGreeting) {
    dashboardGreeting.textContent = userProfile
      ? `Welcome back, ${userProfile.name.split(/\s+/)[0]}.`
      : "Your progress at a glance.";
  }

  dashboardStatsGrid.replaceChildren(
    createDashboardStat(
      "Current goal",
      userProfile ? profileGoalLabels[userProfile.goal] : "Not set",
      userProfile ? `${profileExperienceLabels[userProfile.experience]} · ${profileTrainingStyleLabels[userProfile.trainingStyle]}` : "Create your profile to set a goal"
    ),
    createDashboardStat("Latest weight", weight, weightDetail),
    createDashboardStat("Workout streak", `${streak} ${streak === 1 ? "day" : "days"}`, "Consecutive completed workout days"),
    createDashboardStat("Completed workouts", String(completedWorkouts), "Workout days marked complete")
  );

  renderProfileOverview();
  renderDashboardProgressSummary();
}

function openProfileEditor() {
  if (!profileForm || !profileEditToggle || !profileStorageReady) return;
  fillProfileForm(userProfile);
  profileForm.hidden = false;
  if (profileFormTitle) profileFormTitle.textContent = "EDIT YOUR PROFILE";
  if (profileCancelButton) profileCancelButton.hidden = false;
  profileEditToggle.setAttribute("aria-expanded", "true");
  profileEditToggle.textContent = "Editing profile";
  const nameInput = profileForm.elements.name;
  nameInput.focus();
}

function closeProfileEditor() {
  if (!profileForm || !profileEditToggle) return;
  fillProfileForm(userProfile);
  profileForm.hidden = true;
  if (profileFormTitle) profileFormTitle.textContent = "CREATE YOUR PROFILE";
  if (profileCancelButton) profileCancelButton.hidden = true;
  profileEditToggle.setAttribute("aria-expanded", "false");
  profileEditToggle.textContent = "Edit profile";
  setProfileFormMessage("");
}

function handleProfileSave(event) {
  event.preventDefault();
  if (!profileForm || !profileStorageReady) return;

  const formData = new FormData(profileForm);
  const nextProfile = {
    version: 1,
    name: String(formData.get("name") || "").trim(),
    age: Number(formData.get("age")),
    gender: String(formData.get("gender") || ""),
    genderOther: String(formData.get("genderOther") || "").trim(),
    height: Number(formData.get("height")),
    weight: Number(formData.get("weight")),
    goal: String(formData.get("goal") || ""),
    experience: String(formData.get("experience") || ""),
    trainingStyle: String(formData.get("trainingStyle") || ""),
    updatedAt: Date.now()
  };

  if (nextProfile.gender === "self-describe" && !nextProfile.genderOther) {
    setProfileFormMessage("Add a short gender description or choose another option.");
    return;
  }
  if (!isValidUserProfile(nextProfile)) {
    setProfileFormMessage("Check the profile fields and try again.");
    return;
  }

  try {
    window.localStorage.setItem(profileStorageKey, JSON.stringify(nextProfile));
  } catch (error) {
    profileStorageReady = false;
    setProfileStorageStatus("Could not save your profile in this browser. Check available storage and try again.", true);
    disableProfileSaving();
    return;
  }

  userProfile = nextProfile;
  renderUserDashboard();
  profileForm.hidden = true;
  if (profileFormTitle) profileFormTitle.textContent = "CREATE YOUR PROFILE";
  if (profileCancelButton) profileCancelButton.hidden = true;
  profileEditToggle.hidden = false;
  profileEditToggle.disabled = false;
  profileEditToggle.setAttribute("aria-expanded", "false");
  profileEditToggle.textContent = "Edit profile";
  setProfileFormMessage("");
  setProfileStorageStatus("Profile saved locally in this browser. Your information is not sent to a server.", false);
}

if (profileForm && dashboardStatsGrid) {
  loadUserProfile();

  if (userProfile) {
    fillProfileForm(userProfile);
    profileForm.hidden = true;
    profileEditToggle.hidden = false;
  } else {
    profileForm.hidden = false;
    if (profileCancelButton) profileCancelButton.hidden = true;
  }

  renderUserDashboard();
  if (!profileStorageReady) {
    disableProfileSaving();
    profileForm.hidden = !userProfile;
    if (!userProfile) profileForm.hidden = false;
  }

  if (profileGenderSelect) profileGenderSelect.addEventListener("change", updateProfileGenderField);
  profileForm.addEventListener("input", () => setProfileFormMessage(""));
  profileForm.addEventListener("change", () => setProfileFormMessage(""));
  profileForm.addEventListener("submit", handleProfileSave);
  if (profileEditToggle) profileEditToggle.addEventListener("click", openProfileEditor);
  if (profileCancelButton) profileCancelButton.addEventListener("click", closeProfileEditor);
  window.addEventListener("crisfit:progress-updated", renderUserDashboard);
}

const demoUpgradeButtons = document.querySelectorAll("[data-demo-upgrade]");
const membershipDemoStatus = document.querySelector("#membership-demo-status");

demoUpgradeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!membershipDemoStatus) return;
    membershipDemoStatus.textContent = "Pro is not available for purchase yet. This is a demo button: no payment was processed, no membership was activated and access is unchanged.";
    membershipDemoStatus.classList.add("is-demo-message");
  });
});
