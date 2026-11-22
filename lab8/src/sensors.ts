interface Sensor {
    id: string;
    name: string;
    district: string;
    noiseLevel: number;
    status: "active" | "inactive";
}

type NoiseCategory = "normal" | "warning" | "critical";

const API_URL = "https://6b0018517fc363ccff09caff.mockapi.io/api/v1/sensors";

let sensors: Sensor[] = [];

const container = document.querySelector<HTMLDivElement>("#sensors-list");
const districtFilter = document.querySelector<HTMLSelectElement>("#district-filter");
const criticalFilter = document.querySelector<HTMLInputElement>("#critical-filter");

function getNoiseCategory(noiseLevel: number): NoiseCategory {
    if (noiseLevel > 70) {
        return "critical";
    }
    if (noiseLevel > 55) {
        return "warning";
    }
    return "normal";
}

function createSensorCard(sensor: Sensor): HTMLElement {
    const noiseCategory = getNoiseCategory(sensor.noiseLevel);
    const card = document.createElement("article");
    card.classList.add("sensor-card");
    card.classList.add(`sensor-card--${noiseCategory}`);
    card.classList.add(`sensor-card--state-${sensor.status}`);

    const header = document.createElement("div");
    header.classList.add("sensor-card__header");

    const title = document.createElement("h3");
    title.classList.add("sensor-card__title");
    title.textContent = sensor.name;

    const statusBadge = document.createElement("span");
    statusBadge.classList.add("sensor-card__status");

    const statusDot = document.createElement("span");
    statusDot.classList.add("sensor-card__dot");

    const statusText = document.createElement("span");
    statusText.textContent = sensor.status;

    statusBadge.append(statusDot, statusText);
    header.append(title, statusBadge);

    const meta = document.createElement("div");
    meta.classList.add("sensor-card__meta");

    const district = document.createElement("p");
    district.classList.add("sensor-card__row");
    district.textContent = `Район: ${sensor.district}`;

    const stateRow = document.createElement("p");
    stateRow.classList.add("sensor-card__row");
    stateRow.textContent = `Статус: ${sensor.status}`;

    meta.append(district, stateRow);

    const footer = document.createElement("div");
    footer.classList.add("sensor-card__footer");

    const levelLabel = document.createElement("span");
    levelLabel.classList.add("sensor-card__label");
    levelLabel.textContent = "Рівень шуму: ";

    const levelValue = document.createElement("strong");
    levelValue.classList.add("sensor-card__value");
    levelValue.textContent = `${sensor.noiseLevel} дБ`;

    footer.append(levelLabel, levelValue);
    card.append(header, meta, footer);

    return card;
}

function renderSensors(sensorsList: Sensor[]): void {
    if (!container) {
        return;
    }
    container.replaceChildren();
    sensorsList.forEach((sensor: Sensor) => {
        const card = createSensorCard(sensor);
        container.appendChild(card);
    });
}

function applyFilters(): void {
    const selectedDistrict = districtFilter ? districtFilter.value : "all";
    const criticalOnly = criticalFilter ? criticalFilter.checked : false;

    const filteredSensors: Sensor[] = sensors.filter((sensor: Sensor) => {
        const matchesDistrict =
            selectedDistrict === "all" ||
            sensor.district === selectedDistrict;
        const matchesCritical =
            !criticalOnly ||
            sensor.noiseLevel > 70;

        return matchesDistrict && matchesCritical;
    });

    renderSensors(filteredSensors);
}

async function loadSensors(): Promise<void> {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error("Не вдалося завантажити сенсори");
        }
        const data: Sensor[] = await response.json();
        sensors = data;
        applyFilters();
    } catch (error) {
        console.error("Помилка:", error);
        if (container) {
            container.innerHTML = "<p class=\"sensors__error\">Не вдалося завантажити дані.</p>";
        }
    }
}

if (districtFilter) {
    districtFilter.addEventListener("change", applyFilters);
}

if (criticalFilter) {
    criticalFilter.addEventListener("change", applyFilters);
}

loadSensors();