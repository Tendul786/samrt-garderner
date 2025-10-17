const plantForm = document.getElementById("plantForm");
const plantList = document.getElementById("plantList");
const sortNextBtn = document.getElementById("sortNext");
const filterOverdueBtn = document.getElementById("filterOverdue");
const showAllBtn = document.getElementById("showAll");

let plants = JSON.parse(localStorage.getItem("plants")) || [];

function getWaterInterval(type) {
  return type === "indoor" ? 5 : 3;
}

function calculateNextWaterDate(lastDate, type) {
  const date = new Date(lastDate);
  date.setDate(date.getDate() + getWaterInterval(type));
  return date.toISOString().split("T")[0];
}

function isWateredToday(lastDate) {
  const today = new Date().toISOString().split("T")[0];
  return lastDate === today;
}

function renderPlants(list = plants) {
  plantList.innerHTML = "";
  const today = new Date().toISOString().split("T")[0];

  list.forEach((p, i) => {
    const overdue = today > p.nextWater;
    const wateredToday = isWateredToday(p.lastWater);

    const card = document.createElement("div");
    card.className = `plant-card ${overdue ? "overdue" : ""}`;

    card.innerHTML = `
      <div class="plant-info">
        <span class="plant-name">${p.name} ${wateredToday ? '<span class="badge">Watered Today</span>' : ''}</span>
        <small>Type: ${p.type}</small>
        <small>Last Watered: ${p.lastWater}</small>
        <small>Next Watering: ${p.nextWater}</small>
      </div>
      <div class="actions">
        <button class="quick-water" title="Mark as watered today">Water</button>
        <button class="delete-btn" title="Remove Plant">✖</button>
      </div>
    `;

    card.querySelector(".delete-btn").addEventListener("click", () => {
      plants.splice(i, 1);
      saveAndRender();
    });

    card.querySelector(".quick-water").addEventListener("click", () => {
      const todayDate = new Date().toISOString().split("T")[0];
      p.lastWater = todayDate;
      p.nextWater = calculateNextWaterDate(todayDate, p.type);
      saveAndRender();
    });

    plantList.appendChild(card);
  });
}

function saveAndRender() {
  localStorage.setItem("plants", JSON.stringify(plants));
  renderPlants();
}

// Form submit
plantForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("plantName").value.trim();
  const type = document.getElementById("plantType").value;
  const lastWater = document.getElementById("lastWatered").value;

  if (!name || !type || !lastWater) return alert("Please fill all fields.");

  const nextWater = calculateNextWaterDate(lastWater, type);
  plants.push({ name, type, lastWater, nextWater });
  saveAndRender();
  plantForm.reset();
});

// Sorting/filtering buttons
sortNextBtn.addEventListener("click", () => {
  const sorted = [...plants].sort((a, b) => new Date(a.nextWater) - new Date(b.nextWater));
  renderPlants(sorted);
});

filterOverdueBtn.addEventListener("click", () => {
  const overdue = plants.filter(p => new Date(p.nextWater) < new Date());
  renderPlants(overdue);
});

showAllBtn.addEventListener("click", () => renderPlants());

renderPlants();
