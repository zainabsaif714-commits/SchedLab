const API_URL = "https://schedlab-backend.onrender.com";

const shareStatus = document.getElementById("shareStatus");
const shareContent = document.getElementById("shareContent");
const scenarioName = document.getElementById("scenarioName");
const scenarioAlgorithm = document.getElementById("scenarioAlgorithm");
const processTableBody = document.querySelector("#processTable tbody");
const ganttChart = document.getElementById("ganttChart");
const metrics = document.getElementById("metrics");

function showError(text) {
    shareContent.hidden = true;
    shareStatus.hidden = false;
    shareStatus.textContent = text;
    shareStatus.style.color = "red";
}

function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
}

function renderProcesses(processes) {
    processTableBody.innerHTML = "";

    processes.forEach(p => {
        const row = document.createElement("tr");
        addCell(row, p.pid);
        addCell(row, p.arrival_time);
        addCell(row, p.burst_time);
        processTableBody.appendChild(row);
    });
}

function renderChart(blocks) {
    ganttChart.innerHTML = "";

    blocks.forEach(block => {
        const element = document.createElement("div");
        element.className = "gantt-block";
        element.style.flex = `${block.end - block.start}`;

        const processLabel = document.createElement("span");
        processLabel.textContent = block.pid === 0 ? "Idle" : `P${block.pid}`;

        const timeLabel = document.createElement("small");
        timeLabel.textContent = `${block.start} - ${block.end}`;

        element.appendChild(processLabel);
        element.appendChild(timeLabel);
        ganttChart.appendChild(element);
    });
}

function renderMetrics(result) {
    metrics.innerHTML = "";

    if (!result.averages) {
        metrics.textContent = "Scheduling metrics are unavailable.";
        return;
    }

    const title = document.createElement("h3");
    title.textContent = "Scheduling Metrics";
    metrics.appendChild(title);

    const lines = [
        `Average Waiting Time: ${result.averages.waiting_time}`,
        `Average Turnaround Time: ${result.averages.turnaround_time}`,
        `Average Response Time: ${result.averages.response_time}`
    ];

    lines.forEach(text => {
        const p = document.createElement("p");
        p.textContent = text;
        metrics.appendChild(p);
    });
}

async function loadSharedScenario() {
    const shareId = new URLSearchParams(window.location.search).get("id");

    if (!shareId) {
        showError("No share link was provided.");
        return;
    }

    try {
        const scenarioResponse = await fetch(
            `${API_URL}/share/${encodeURIComponent(shareId)}`
        );

        if (scenarioResponse.status === 404) {
            showError("This share link is invalid or no longer exists.");
            return;
        }

        if (!scenarioResponse.ok) {
            throw new Error("Could not load the scenario.");
        }

        const scenario = await scenarioResponse.json();

        const resultResponse = await fetch(`${API_URL}/schedule`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                algorithm: scenario.algorithm,
                processes: scenario.processes
            })
        });

        const result = await resultResponse.json();

        if (!resultResponse.ok) {
            throw new Error(result.detail || "Could not calculate the results.");
        }

        scenarioName.textContent = scenario.name;
        scenarioAlgorithm.textContent = scenario.algorithm;

        renderProcesses(scenario.processes);
        renderChart(result.gantt_chart);
        renderMetrics(result);

        shareStatus.hidden = true;
        shareContent.hidden = false;
    } catch (error) {
        if (error instanceof TypeError) {
            showError("Could not reach the server. Please try again later.");
        } else {
            showError(error.message);
        }
    }
}

loadSharedScenario();
