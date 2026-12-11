
/* ==========================================
   MY EXPENSE MANAGER
   COMPLETE PROFESSIONAL JAVASCRIPT
========================================== */

"use strict";

// 1. Storage

const STORAGE_KEY = "myFinanceTransactions";
const BUDGET_KEY = "myFinanceBudget";

function loadTransactions() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        if (!Array.isArray(saved)) return [];

        return saved.filter(item =>
            item &&
            typeof item.id === "string" &&
            ["income", "expense"].includes(item.type) &&
            Number.isFinite(Number(item.amount)) &&
            Number(item.amount) > 0 &&
            typeof item.title === "string" &&
            typeof item.category === "string" &&
            typeof item.date === "string"
        ).map(item => ({
            ...item,
            amount: Number(item.amount)
        }));

    } catch (error) {
        console.error("Transaction loading error:", error);
        return [];
    }
}

let transactions = loadTransactions();

let budget = Math.max(
    0,
    Number(localStorage.getItem(BUDGET_KEY)) || 0
);

let editingId = null;

let expenseChart = null;
let incomeChart = null;


// 2. DOM Elements

const entryForm = document.getElementById("entryForm");

const typeInput = document.getElementById("type");
const amountInput = document.getElementById("amount");
const titleInput = document.getElementById("title");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const balanceEl = document.getElementById("balance");

const rowsEl = document.getElementById("rows");

const budgetInput = document.getElementById("budgetInput");
const budgetText = document.getElementById("budgetText");
const budgetBar = document.getElementById("budgetBar");

const monthFilter = document.getElementById("monthFilter");


// 3. Check HTML Elements

const requiredElements = [
    entryForm,
    typeInput,
    amountInput,
    titleInput,
    categoryInput,
    dateInput,
    totalIncomeEl,
    totalExpenseEl,
    balanceEl,
    rowsEl,
    budgetInput,
    budgetText,
    budgetBar,
    monthFilter
];

if (requiredElements.some(element => !element)) {
    console.error(
        "HTML elements missing. Please check index.html."
    );
}


// 4. Local Date

function getLocalDate() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(
        now.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        now.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// 5. Currency Format

function formatMoney(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);

}


// 6. Save Data

function saveData() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(transactions)
        );

        localStorage.setItem(
            BUDGET_KEY,
            String(budget)
        );

    } catch (error) {

        console.error("Saving failed:", error);

        alert("Unable to save data. Please check browser storage.");

        throw error;
    }

}


// 7. Get Filtered Transactions

function getVisibleTransactions() {

    const selectedMonth = monthFilter.value;

    return transactions.filter(item => {

        return !selectedMonth ||
            item.date.startsWith(selectedMonth);

    });

}


// 8. Dashboard Calculations

function updateDashboard() {

    const visible = getVisibleTransactions();

    const income = visible
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = visible
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expense;

    totalIncomeEl.textContent = formatMoney(income);

    totalExpenseEl.textContent = formatMoney(expense);

    balanceEl.textContent = formatMoney(balance);

    updateBudget(expense);

}


// 9. Save Budget

function saveBudget() {

    const value = Number(budgetInput.value);

    if (!Number.isFinite(value) || value < 0) {

        alert("Please enter a valid budget.");

        return;
    }

    budget = value;

    try {
        saveData();
    } catch {
        return;
    }

    updateDashboard();

    alert("Monthly budget saved successfully!");

}


// 10. Budget Progress

function updateBudget(expense) {

    if (budget <= 0) {

        budgetText.textContent =
            "Please set your monthly budget.";

        budgetBar.style.width = "0%";

        budgetBar.style.background = "#176b50";

        return;
    }

    const percentage = expense / budget * 100;

    const remaining = budget - expense;

    const progress = Math.min(100, percentage);

    budgetBar.style.width = progress + "%";

    budgetBar.style.background =
        percentage >= 100 ? "#e05252" :
        percentage >= 80 ? "#ed9d42" :
        "#16a36a";

    budgetText.textContent =
        `${formatMoney(expense)} spent out of ` +
        `${formatMoney(budget)}. Remaining: ` +
        `${formatMoney(remaining)} (${percentage.toFixed(1)}% used).`;

}


// 11. Add / Update Transaction

entryForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const type = typeInput.value;

    const amount = Number(amountInput.value);

    const title = titleInput.value.trim();

    const category = categoryInput.value;

    const date = dateInput.value;

    if (!["income", "expense"].includes(type)) {
        alert("Invalid transaction type.");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid amount.");
        return;
    }

    if (!title || !category || !date) {
        alert("Please fill all required fields.");
        return;
    }

    if (editingId !== null) {

        const index = transactions.findIndex(
            item => item.id === editingId
        );

        if (index === -1) {
            alert("Transaction not found.");
            return;
        }

        transactions[index] = {
            ...transactions[index],
            type,
            amount,
            title,
            category,
            date
        };

    } else {

        transactions.push({

            id: crypto.randomUUID(),

            type,
            amount,
            title,
            category,
            date

        });

    }

    try {
        saveData();
    } catch {
        return;
    }

    editingId = null;

    entryForm.reset();

    dateInput.value = getLocalDate();

    entryForm.querySelector(
        "button[type='submit']"
    ).textContent = "Add Transaction";

    renderApp();

});


// 12. Edit Transaction

function editTransaction(id) {

    const item = transactions.find(
        transaction => transaction.id === id
    );

    if (!item) return;

    editingId = id;

    typeInput.value = item.type;

    amountInput.value = item.amount;

    titleInput.value = item.title;

    categoryInput.value = item.category;

    dateInput.value = item.date;

    entryForm.querySelector(
        "button[type='submit']"
    ).textContent = "Update Transaction";

    entryForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// 13. Cancel Edit

function cancelEdit() {

    editingId = null;

    entryForm.reset();

    dateInput.value = getLocalDate();

    entryForm.querySelector(
        "button[type='submit']"
    ).textContent = "Add Transaction";

}


// 14. Delete Transaction

function deleteTransaction(id) {

    if (!confirm("Delete this transaction?")) return;

    const previous = transactions;

    transactions = transactions.filter(
        item => item.id !== id
    );

    try {
        saveData();
    } catch {
        transactions = previous;
        return;
    }

    if (editingId === id) {
        cancelEdit();
    }

    renderApp();

}


// 15. Render Transaction Table

function renderTransactions() {

    const visible = [...getVisibleTransactions()];

    visible.sort((a, b) =>
        b.date.localeCompare(a.date) ||
        b.id.localeCompare(a.id)
    );

    rowsEl.innerHTML = "";

    if (visible.length === 0) {

        const tr = document.createElement("tr");

        const td = document.createElement("td");

        td.colSpan = 5;

        td.className = "empty";

        td.textContent = "No transactions found.";

        tr.appendChild(td);

        rowsEl.appendChild(tr);

        return;
    }

    visible.forEach(item => {

        const tr = document.createElement("tr");

        [item.date, item.title, item.category].forEach(value => {

            const td = document.createElement("td");

            td.textContent = value;

            tr.appendChild(td);

        });

        const amountTd = document.createElement("td");

        amountTd.className =
            item.type === "income" ? "income" : "expense";

        amountTd.textContent =
            (item.type === "income" ? "+" : "−") +
            formatMoney(item.amount);

        tr.appendChild(amountTd);


        // Action Buttons

        const actionTd = document.createElement("td");

        const editBtn = document.createElement("button");

        editBtn.type = "button";

        editBtn.textContent = "Edit";

        editBtn.style.marginRight = "5px";

        editBtn.style.padding = "7px 10px";

        editBtn.onclick = () => editTransaction(item.id);


        const deleteBtn = document.createElement("button");

        deleteBtn.type = "button";

        deleteBtn.textContent = "Delete";

        deleteBtn.className = "danger";

        deleteBtn.onclick = () => deleteTransaction(item.id);


        actionTd.appendChild(editBtn);

        actionTd.appendChild(deleteBtn);

        tr.appendChild(actionTd);

        rowsEl.appendChild(tr);

    });

}


// 16. Clear Month Filter

function clearFilter() {

    monthFilter.value = "";

    renderApp();

}


// 17. Download File

function downloadFile(filename, content, type) {

    const blob = new Blob(
        [content],
        { type }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

}


// 18. CSV Export

function exportCSV() {

    const header = [
        "Date",
        "Type",
        "Description",
        "Category",
        "Amount"
    ];

    const data = transactions.map(item => [
        item.date,
        item.type,
        item.title,
        item.category,
        item.amount
    ]);

    const csv = [header, ...data]

        .map(row => row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(","))

        .join("\n");

    downloadFile(
        "my-finance-report.csv",
        "\uFEFF" + csv,
        "text/csv;charset=utf-8"
    );

}


// 19. JSON Backup

function backupJSON() {

    const backup = {

        transactions,

        budget,

        backupDate: new Date().toISOString()

    };

    downloadFile(
        "my-finance-backup.json",
        JSON.stringify(backup, null, 2),
        "application/json"
    );

}


// 20. Expense Chart

function updateCharts() {

    if (typeof Chart === "undefined") {

        console.error(
            "Chart.js not loaded. Check internet connection or CDN."
        );

        return;
    }

    const visible = getVisibleTransactions();

    const expenseCanvas =
        document.getElementById("expenseChart");

    const incomeCanvas =
        document.getElementById("incomeChart");

    if (!expenseCanvas || !incomeCanvas) return;


    // Destroy old charts

    if (expenseChart) {
        expenseChart.destroy();
        expenseChart = null;
    }

    if (incomeChart) {
        incomeChart.destroy();
        incomeChart = null;
    }


    // Group Expenses by Category

    const categories = {};

    visible
        .filter(item => item.type === "expense")
        .forEach(item => {

            categories[item.category] =
                (categories[item.category] || 0) + item.amount;

        });


    // Doughnut Chart

    const expenseLabels = Object.keys(categories);

    expenseChart = new Chart(expenseCanvas, {

        type: "doughnut",

        data: {

            labels: expenseLabels.length
                ? expenseLabels
                : ["No Expenses"],

            datasets: [{

                data: expenseLabels.length
                    ? Object.values(categories)
                    : [1],

                backgroundColor: expenseLabels.length
                    ? [
                        "#176b50",
                        "#4385d9",
                        "#ed9d42",
                        "#e05252",
                        "#8b5cf6",
                        "#14b8a6",
                        "#64748b",
                        "#d977a8"
                    ]
                    : ["#e8eeea"],

                borderWidth: 2,

                borderColor: "#ffffff"

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                }

            }

        }

    });


    // Income and Expense

    const income = visible

        .filter(item => item.type === "income")

        .reduce((sum, item) => sum + item.amount, 0);


    const expense = visible

        .filter(item => item.type === "expense")

        .reduce((sum, item) => sum + item.amount, 0);


    incomeChart = new Chart(incomeCanvas, {

        type: "bar",

        data: {

            labels: ["Income", "Expense"],

            datasets: [{

                label: "Amount (₹)",

                data: [income, expense],

                backgroundColor: [
                    "#16a36a",
                    "#e05252"
                ],

                borderRadius: 8,

                barThickness: 45

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                }

            },

            scales: {

                y: {
                    beginAtZero: true
                }

            }

        }

    });

}


// 21. Render Application

function renderApp() {

    updateDashboard();

    renderTransactions();

    updateCharts();

}


// 22. Month Filter Event

monthFilter.addEventListener("change", renderApp);


// 23. Initial Setup

dateInput.value = getLocalDate();

monthFilter.value = getLocalDate().slice(0, 7);

budgetInput.value = budget || "";

renderApp();

console.log("My Expense Manager loaded successfully!");


