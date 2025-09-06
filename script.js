let processes = [];

function addProcess() {
    const id = document.getElementById('process-id').value;
    const burstTime = parseInt(document.getElementById('burst-time').value);
    const arrivalTime = parseInt(document.getElementById('arrival-time').value);
    const priority = parseInt(document.getElementById('priority').value);

    if (!id || isNaN(burstTime) || isNaN(arrivalTime) || isNaN(priority)) {
        alert("Please fill in all fields correctly.");
        return;
    }

    processes.push({ id, burstTime, arrivalTime, priority });
    displayProcesses();
}

function executeScheduling() {
    if (processes.length === 0) {
        alert("No processes to execute.");
        return;
    }

    // Execute scheduling algorithm
    scheduleProcesses();
    displayProcesses();  // Ensure the table is updated with computed times
    displayGanttChart();
    calculateAverages();
}

function scheduleProcesses() {
    // Sort by arrival time first
    processes.sort((a, b) => a.arrivalTime - b.arrivalTime);

    let currentTime = 0;
    let readyQueue = [];
    let executionOrder = [];

    while (processes.length > 0 || readyQueue.length > 0) {
        while (processes.length > 0 && processes[0].arrivalTime <= currentTime) {
            readyQueue.push(processes.shift());
        }

        if (readyQueue.length === 0) {
            if (processes.length > 0) {
                currentTime = processes[0].arrivalTime;
                continue;
            }
        }

        readyQueue.sort((a, b) => {
            if (a.priority !== b.priority) return a.priority - b.priority;
            return a.burstTime - b.burstTime;
        });

        const process = readyQueue.shift();
        process.startTime = currentTime;
        process.completionTime = process.startTime + process.burstTime;
        process.turnaroundTime = process.completionTime - process.arrivalTime;
        process.waitingTime = process.turnaroundTime - process.burstTime;

        currentTime = process.completionTime;
        executionOrder.push(process);
    }

    processes = executionOrder; // Update the global processes list with execution order
}

function displayProcesses() {
    const tableBody = document.querySelector('#process-table tbody');
    tableBody.innerHTML = '';

    processes.forEach(process => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${process.id}</td>
            <td>${process.arrivalTime}</td>
            <td>${process.burstTime}</td>
            <td>${process.priority}</td>
            <td>${process.completionTime}</td>
        `;
        tableBody.appendChild(row);
    });
}

function displayGanttChart() {
    const ganttChart = document.getElementById('gantt-chart');
    ganttChart.innerHTML = '';

    processes.forEach(process => {
        const bar = document.createElement('div');
        bar.classList.add('gantt-bar');
        bar.style.width = `${process.burstTime * 20}px`; // Scale width based on burst time
        bar.textContent = process.id;
              ganttChart.appendChild(bar);
    });
}

function calculateAverages() {
    if (processes.length === 0) {
        document.getElementById('avg-turnaround-time').textContent = '0';
        document.getElementById('avg-waiting-time').textContent = '0';
        return;
    }

    let totalTurnaroundTime = 0;
    let totalWaitingTime = 0;

    processes.forEach(process => {
        totalTurnaroundTime += process.turnaroundTime;
        totalWaitingTime += process.waitingTime;
    });

    const avgTurnaroundTime = totalTurnaroundTime / processes.length;
    const avgWaitingTime = totalWaitingTime / processes.length;

    document.getElementById('avg-turnaround-time').textContent = avgTurnaroundTime.toFixed(2);
    document.getElementById('avg-waiting-time').textContent = avgWaitingTime.toFixed(2);
}

function resetSimulation() {
    processes = [];
    document.querySelector('#process-table tbody').innerHTML = '';
    document.getElementById('avg-turnaround-time').textContent = '0';
    document.getElementById('avg-waiting-time').textContent = '0';
    document.getElementById('gantt-chart').innerHTML = '';
}
