const API_URL = "http://127.0.0.1:8000";

const algorithmInput = document.getElementById("algorithm");
const processesInput = document.getElementById("processes");
const runBtn = document.getElementById("runBtn");
const backBtn = document.getElementById("backBtn");
const nextBtn = document.getElementById("nextBtn");

const ganttChart = document.getElementById("ganttChart");
const message = document.getElementById("message");
const currentTime = document.getElementById("currentTime");
const currentState = document.getElementById("currentState");
const currentProcess = document.getElementById("currentProcess");
const stepCount = document.getElementById("stepCount");
const metrics = document.getElementById("metrics");

let ganttData = [];
let currentStep = -1;

function showMessage(text, type = "error") {
    message.textContent = text;
    message.style.color = type === "success" ? "green" : "red";
}

function resetChart() {
    ganttData = [];
    currentStep = -1;

    ganttChart.textContent = "Run a simulation to display the Gantt chart.";
    currentTime.textContent = "0";
    currentState.textContent = "Not Started";
    currentProcess.textContent = "None";
    stepCount.textContent = "0 / 0";

    backBtn.disabled = true;
    nextBtn.disabled = true;
  etrics.textContent = "Run a simulation to see metrics.";
}

function getProcesses() {
    const lines = processesInput.value.trim().split("\n");

    if (!processesInput.value.trim()) {
        throw new Error("Please enter at least one process.");
    }

    return lines.map((line, index) => {
        const values = line.trim().split(/\s+/).map(Number);

        if (
            values.length !== 3 ||
            !values.every(Number.isInteger)
        ) {
            throw new Error(`Invalid input on line ${index + 1}.`);
        }

        const [pid, arrival_time, burst_time] = values;

        if (pid <= 0 || arrival_time < 0 || burst_time <= 0) {
            throw new Error(`Invalid process values on line ${index + 1}.`);
        }

        return { pid, arrival_time, burst_time };
    });
}

async function runSimulation() {
    resetChart();
    showMessage("Running simulation...", "success");

    runBtn.disabled = true;

    try {
        const processes = getProcesses();

        const response = await fetch(`${API_URL}/schedule`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                algorithm: algorithmInput.value,
                processes: processes
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Simulation failed.");
        }

        if (!data.gantt_chart || data.gantt_chart.length === 0) {
            throw new Error("No execution data available.");
        }

        ganttData = data.gantt_chart;

        if (
            !ganttData.every(block =>
                Number.isFinite(block.start) &&
                Number.isFinite(block.end) &&
                block.end > block.start &&
                Number.isFinite(block.pid)
            )
        ) {
            throw new Error("Invalid Gantt chart data received.");
        }

        showMessage("Simulation completed successfully!", "success");

        displayMetrics(data);
        renderChart();

        nextBtn.disabled = false;

    } catch (error) {
        resetChart();
        showMessage(error.message);
    } finally {
        runBtn.disabled = false;
    }
}

function renderChart() {
    ganttChart.innerHTML = "";

    if (ganttData.length === 0) {
        ganttChart.textContent = "No simulation data available.";
        return;
    }

    ganttData.forEach((block, index) => {
        const element = document.createElement("div");

        element.className = "gantt-block";

        if (index < currentStep) {
            element.classList.add("completed");
        }

        if (index === currentStep) {
            element.classList.add("active");
        }

        element.style.flex = `${block.end - block.start}`;

        const processLabel = document.createElement("span");
        processLabel.textContent = `P${block.pid}`;

        const timeLabel = document.createElement("small");
        timeLabel.textContent = `${block.start} - ${block.end}`;

        element.appendChild(processLabel);
        element.appendChild(timeLabel);

        ganttChart.appendChild(element);
    });

    updateStatus();
}

function updateStatus() {
    const total = ganttData.length;

    stepCount.textContent = `${currentStep + 1} / ${total}`;

    backBtn.disabled = currentStep <= 0;
    nextBtn.disabled = currentStep >= total - 1;

    if (currentStep === -1) {
        currentTime.textContent = "0";
        currentState.textContent = "Not Started";
        currentProcess.textContent = "None";
        return;
    }

    const block = ganttData[currentStep];

    currentTime.textContent = block.end;
    currentProcess.textContent = `P${block.pid}`;

    if (currentStep === total - 1) {
        currentState.textContent = "Completed";
    } else {
        currentState.textContent = "Running";
    }
}

function nextStep() {
    if (currentStep < ganttData.length - 1) {
        currentStep++;
        renderChart();
    }
}

function backStep() {
    if (currentStep > 0) {
        currentStep--;
        renderChart();
    }
}

function displayMetrics(data) {
    const averages = data.averages;

    if (!averages) {
        metrics.textContent = "Scheduling metrics are unavailable.";
        return;
    }

    metrics.innerHTML = `
        <h3>Scheduling Metrics</h3>
        <p>Algorithm: ${data.algorithm}</p>
        <p>Average Waiting Time: ${averages.waiting_time}</p>
        <p>Average Turnaround Time: ${averages.turnaround_time}</p>
        <p>Average Response Time: ${averages.response_time}</p>
    `;
}

function countContextSwitches(blocks) {
    const real = blocks.filter(b => b.pid !== 0).map(b => b.pid);
    let count = 0;

    for (let i = 1; i < real.length; i++) {
        if (real[i] !== real[i - 1]) {
            count++;
        }
    }

    return count;
}

function displayMetrics(data) {
    metrics.innerHTML = "";

    if (!data.averages || !Array.isArray(data.processes) || data.processes.length === 0) {
        metrics.textContent = "Scheduling metrics are unavailable.";
        return;
    }

    const title = document.createElement("h3");
    title.textContent = `Scheduling Metrics (${data.algorithm})`;
    metrics.appendChild(title);

    const wrap = document.createElement("div");
    wrap.style.overflowX = "auto";

    const table = document.createElement("table");
    table.style.borderCollapse = "collapse";
    table.style.width = "100%";

    function addRow(values, tag) {
        const row = document.createElement("tr");

        values.forEach(value => {
            const cell = document.createElement(tag);
            cell.textContent = value;
            cell.style.border = "1px solid #999";
            cell.style.padding = "6px 10px";
            cell.style.textAlign = "center";
            row.appendChild(cell);
        });

        table.appendChild(row);
    }

    addRow(["Process", "Waiting Time", "Turnaround Time", "Response Time"], "th");

    data.processes.forEach(p => {
        addRow([`P${p.pid}`, p.waiting_time, p.turnaround_time, p.response_time], "td");
    });

    const avg = data.averages;
    addRow([
        "Average",
        Number(avg.waiting_time).toFixed(2),
        Number(avg.turnaround_time).toFixed(2),
        Number(avg.response_time).toFixed(2)
    ], "th");

    wrap.appendChild(table);
    metrics.appendChild(wrap);

    const switches = document.createElement("p");
    switches.textContent =
        `Total Context Switches: ${countContextSwitches(data.gantt_chart || [])}`;
    switches.style.fontWeight = "bold";
    metrics.appendChild(switches);
}

runBtn.addEventListener("click", runSimulation);
nextBtn.addEventListener("click", nextStep);
backBtn.addEventListener("click", backStep);

resetChart();
