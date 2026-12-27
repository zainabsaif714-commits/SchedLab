const API_URL = "https://schedlab-backend.onrender.com";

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
  metrics.textContent = "Run a simulation to see metrics.";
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

const shareBtn = document.getElementById("shareBtn");
const copyLinkBtn = document.getElementById("copyLinkBtn");
const shareLink = document.getElementById("shareLink");
const shareMessage = document.getElementById("shareMessage");
const shareScenarioId = document.getElementById("shareScenarioId");

function showShareMessage(text, color) {
    shareMessage.textContent = text;
    shareMessage.style.color = color;
}

async function createShareLink() {
    const id = Number(shareScenarioId.value);

    if (!Number.isInteger(id) || id <= 0) {
        showShareMessage("Enter a valid scenario ID.", "red");
        return;
    }

    shareBtn.disabled = true;
    showShareMessage("Creating link...", "");

    try {
        const response = await fetch(`${API_URL}/scenarios/${id}/share`, {
            method: "POST"
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Could not create the link.");
        }

        const base = window.location.href.replace(/[^/]*$/, "");
        shareLink.value = `${base}share.html?id=${data.share_id}`;
        shareLink.hidden = false;
        copyLinkBtn.hidden = false;
        showShareMessage("Share link created.", "green");
    } catch (error) {
        shareLink.hidden = true;
        copyLinkBtn.hidden = true;

        if (error instanceof TypeError) {
            showShareMessage("Could not reach the server.", "red");
        } else {
            showShareMessage(error.message, "red");
        }
    } finally {
        shareBtn.disabled = false;
    }
}

async function copyShareLink() {
    try {
        await navigator.clipboard.writeText(shareLink.value);
        showShareMessage("Link copied.", "green");
    } catch {
        shareLink.select();
        showShareMessage("Press Ctrl+C to copy the link.", "");
    }
}

shareBtn.addEventListener("click", createShareLink);
copyLinkBtn.addEventListener("click", copyShareLink);

// Issue #30: quantum picker + loading state
(function () {
  const algo = document.getElementById("algorithm");
  const box = document.getElementById("quantumBox");
  const runBtn = document.getElementById("runBtn");
  function toggleQuantum() {
    box.hidden = !["RR", "MLFQ"].includes(algo.value);
  }
  algo.addEventListener("change", toggleQuantum);
  toggleQuantum();
  const origFetch = window.fetch;
  window.fetch = async function (url, opts) {
    const isRun = opts && typeof opts.body === "string" && opts.body.includes('"algorithm"');
    if (isRun) {
      try {
        const body = JSON.parse(opts.body);
        if (!box.hidden) body.time_quantum = parseInt(document.getElementById("quantum").value, 10);
        opts.body = JSON.stringify(body);
      } catch (e) {}
      runBtn.disabled = true;
      runBtn.textContent = "Running...";
    }
    try {
      return await origFetch(url, opts);
    } finally {
      if (isRun) {
        runBtn.disabled = false;
        runBtn.textContent = "Run Simulation";
      }
    }
  };
})();

(function mountSchedLabExtras() {
  if (document.getElementById("schedlab-extras")) return;
  const host = document.createElement("section");
  host.id = "schedlab-extras";
  host.innerHTML = `
    <div id="comparison-section">
      <h2>Side-by-Side Algorithm Comparison</h2>
      <p>Component: src/components/AlgorithmComparison.jsx</p>
    </div>
    <div id="scenario-builder-section">
      <h2>Scenario Builder</h2>
      <p>Component: src/components/ScenarioBuilder.jsx</p>
    </div>
  `;
  (document.querySelector("main") || document.body).appendChild(host);
})();
