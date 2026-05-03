document.addEventListener('DOMContentLoaded', () => {
    if(document.getElementById('dischargeChart')) initChart();
    if(document.getElementById('action-hub-container')) renderActionHub();
    if(document.getElementById('patient-table-body')) renderPatientTable();
    if(document.getElementById('bed-occupancy-chart')) initBedChart();
    if(document.getElementById('staff-chart')) initStaffChart();
    
    simulateLiveUpdates();
    setupThemeToggle();
});

function setupThemeToggle() {
    const toggleBtn = document.getElementById('theme-toggle-btn');
    if(toggleBtn) {
        toggleBtn.addEventListener('click', toggleTheme);
    }
    
    // Check local storage for theme preference
    const savedTheme = localStorage.getItem('healora-theme');
    if (savedTheme === 'light') {
        document.body.setAttribute('data-theme', 'light');
        const themeBtnIcon = document.querySelector('#theme-toggle-btn i');
        if(themeBtnIcon) {
            themeBtnIcon.classList.remove('ph-sun');
            themeBtnIcon.classList.add('ph-moon');
        }
    }
}

function toggleTheme() {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('healora-theme', newTheme);
    
    const themeBtnIcon = document.querySelector('#theme-toggle-btn i');
    const logos = document.querySelectorAll('.logo-image');
    
    if(newTheme === 'light') {
        themeBtnIcon.classList.remove('ph-sun');
        themeBtnIcon.classList.add('ph-moon');
    } else {
        themeBtnIcon.classList.remove('ph-moon');
        themeBtnIcon.classList.add('ph-sun');
    }
    
    updateChartTheme(newTheme);
}

// Mock Data
const actionItems = [
    {
        id: 1,
        type: 'pharmacy',
        icon: 'ph-pill',
        title: 'Pharmacy Alert: Prep Medications',
        desc: '3 Patients discharging in 2 hours. Meds required.',
        actionText: 'Send to Pharmacy'
    },
    {
        id: 2,
        type: 'doctor',
        icon: 'ph-stethoscope',
        title: 'Discharge Approval Ready',
        desc: 'AI predicts stable condition for Pt. #1024. Awaiting Dr. sign-off.',
        actionText: 'Review Case'
    },
    {
        id: 3,
        type: 'bed',
        icon: 'ph-broom',
        title: 'Bed Prep Notification',
        desc: 'Ward B, Bed 12 vacated. Notify cleaning staff.',
        actionText: 'Notify Staff'
    }
];

const patients = [
    { id: '#1024', ward: 'ICU / Bed 04', triage: 1, aiStatus: 'Stable - Ready', estDischarge: '14:30 Today', class: 'status-stable' },
    { id: '#1025', ward: 'Ward A / Bed 12', triage: 3, aiStatus: 'Med Prep Needed', estDischarge: '16:00 Today', class: 'status-prep' },
    { id: '#1026', ward: 'ER / Bed 01', triage: 2, aiStatus: 'Observation', estDischarge: 'TBD', class: 'status-prep' },
    { id: '#1027', ward: 'Ward B / Bed 08', triage: 4, aiStatus: 'Discharging Now', estDischarge: '12:15 Today', class: 'status-stable' },
    { id: '#1028', ward: 'ICU / Bed 02', triage: 1, aiStatus: 'Critical', estDischarge: 'TBD', class: 'status-critical' },
];

function renderActionHub() {
    const container = document.getElementById('action-hub-container');
    container.innerHTML = actionItems.map(item => `
        <div class="action-card" id="action-${item.id}">
            <div class="action-info">
                <div class="action-icon ${item.type}">
                    <i class="ph ${item.icon}"></i>
                </div>
                <div class="action-text">
                    <h4>${item.title}</h4>
                    <p>${item.desc}</p>
                </div>
            </div>
            <button class="action-btn" onclick="handleAction(${item.id})">${item.actionText}</button>
        </div>
    `).join('');
}

function handleAction(id) {
    const card = document.getElementById(`action-${id}`);
    const btn = card.querySelector('.action-btn');
    
    btn.innerHTML = '<i class="ph ph-spinner-gap ph-spin"></i> Processing...';
    
    setTimeout(() => {
        card.style.opacity = '0';
        card.style.transform = 'translateX(20px)';
        setTimeout(() => {
            card.remove();
            
            // Update counter
            const pendingDischarges = document.getElementById('pending-discharges');
            let current = parseInt(pendingDischarges.innerText);
            if(current > 0) {
                pendingDischarges.innerText = current - 1;
            }
        }, 300);
    }, 800);
}

function renderPatientTable() {
    const tbody = document.getElementById('patient-table-body');
    tbody.innerHTML = patients.map(p => `
        <tr>
            <td><strong>${p.id}</strong></td>
            <td>${p.ward}</td>
            <td class="triage-level triage-${p.triage}">Level ${p.triage}</td>
            <td><span class="status-pill ${p.class}">${p.aiStatus}</span></td>
            <td>${p.estDischarge}</td>
            <td><button class="btn-small">View Profile</button></td>
        </tr>
    `).join('');
}

let dischargeChartInstance;

function initChart() {
    const ctx = document.getElementById('dischargeChart').getContext('2d');
    
    Chart.defaults.color = '#94A3B8';
    Chart.defaults.font.family = "'Outfit', sans-serif";
    
    dischargeChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'],
            datasets: [{
                label: 'AI Predicted Discharges',
                data: [5, 12, 25, 18, 22, 14, 8],
                borderColor: '#0EA5E9',
                backgroundColor: 'rgba(14, 165, 233, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#151A23',
                pointBorderColor: '#0EA5E9',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            },
            {
                label: 'Actual Discharges',
                data: [4, 10, 24, null, null, null, null],
                borderColor: '#8B5CF6',
                borderWidth: 3,
                borderDash: [5, 5],
                tension: 0.4,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        boxWidth: 8
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(11, 14, 20, 0.9)',
                    titleColor: '#F8FAFC',
                    bodyColor: '#94A3B8',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 12,
                    boxPadding: 6
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    }
                },
                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index',
            },
        }
    });
}

function updateChartTheme(theme) {
    if(!dischargeChartInstance) return;
    
    const textColor = theme === 'light' ? '#475569' : '#94A3B8';
    const gridColor = theme === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.05)';
    const tooltipBg = theme === 'light' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(11, 14, 20, 0.9)';
    const tooltipTitle = theme === 'light' ? '#0F172A' : '#F8FAFC';
    const pointBg = theme === 'light' ? '#FFFFFF' : '#151A23';
    
    Chart.defaults.color = textColor;
    
    // Update scales
    if(dischargeChartInstance.options.scales.y.grid) {
        dischargeChartInstance.options.scales.y.grid.color = gridColor;
    }
    
    // Update Tooltip
    if(dischargeChartInstance.options.plugins.tooltip) {
        dischargeChartInstance.options.plugins.tooltip.backgroundColor = tooltipBg;
        dischargeChartInstance.options.plugins.tooltip.titleColor = tooltipTitle;
        dischargeChartInstance.options.plugins.tooltip.bodyColor = textColor;
        dischargeChartInstance.options.plugins.tooltip.borderColor = gridColor;
    }
    
    // Update dataset points
    if(dischargeChartInstance.data.datasets && dischargeChartInstance.data.datasets[0]) {
        dischargeChartInstance.data.datasets[0].pointBackgroundColor = pointBg;
    }
    
    dischargeChartInstance.update();
}

function simulateLiveUpdates() {
    // Periodically pulse or update data slightly to make it feel alive
    setInterval(() => {
        const patientsTableRows = document.querySelectorAll('#patient-table-body tr');
        if(patientsTableRows.length > 0) {
            const randomRow = patientsTableRows[Math.floor(Math.random() * patientsTableRows.length)];
            randomRow.style.backgroundColor = 'rgba(14, 165, 233, 0.1)';
            setTimeout(() => {
                randomRow.style.backgroundColor = 'transparent';
            }, 1000);
        }
    }, 8000);
}

// ----------------------------------------------------
// New Page Logics (Mock Data & Charts)
// ----------------------------------------------------

function initBedChart() {
    const ctx = document.getElementById('bed-occupancy-chart').getContext('2d');
    const isLightMode = document.body.getAttribute('data-theme') === 'light';
    const textColor = isLightMode ? '#475569' : '#94A3B8';
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Occupied', 'Available', 'Cleaning', 'Maintenance'],
            datasets: [{
                data: [138, 5, 4, 3],
                backgroundColor: ['#0EA5E9', '#10B981', '#F59E0B', '#EF4444'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right', labels: { color: textColor } }
            }
        }
    });
}

function initStaffChart() {
    const ctx = document.getElementById('staff-chart').getContext('2d');
    const isLightMode = document.body.getAttribute('data-theme') === 'light';
    const gridColor = isLightMode ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)';
    const textColor = isLightMode ? '#475569' : '#94A3B8';
    const barBg = isLightMode ? 'rgba(0,0,0,0.1)' : 'rgba(255, 255, 255, 0.1)';
    const barBorder = isLightMode ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)';

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['ER', 'ICU', 'Ward A', 'Ward B', 'Surgery', 'Pharmacy'],
            datasets: [{
                label: 'Current Staff',
                data: [12, 18, 10, 8, 15, 6],
                backgroundColor: '#8B5CF6',
                borderRadius: 4
            }, {
                label: 'Required (AI Prediction)',
                data: [16, 18, 8, 8, 14, 8],
                backgroundColor: barBg,
                borderWidth: 1,
                borderColor: barBorder,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: textColor } }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor } },
                x: { grid: { display: false }, ticks: { color: textColor } }
            }
        }
    });
}
