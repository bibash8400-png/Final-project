
// Daily Expense Manager
// Day 2: Income Management System

const incomeForm = document.getElementById("incomeForm");
const incomeSource = document.getElementById("incomeSource");
const incomeAmount = document.getElementById("incomeAmount");
const incomeDate = document.getElementById("incomeDate");

const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expenses");
const balanceDisplay = document.getElementById("balance");
const incomeList = document.getElementById("incomeList");

// Load saved income records
let incomes = JSON.parse(
    localStorage.getItem("incomeRecords") || "[]"
);

// Set today's date automatically
incomeDate.value = new Date().toISOString().split("T")[0];

// Format currency in Nepalese Rupees
function formatCurrency(amount) {
    return "Rs. " + amount.toFixed(2);
}

// Update dashboard totals
function updateDashboard() {
    const totalIncome = incomes.reduce(
        (total, item) => total + item.amount,
        0
    );

    // Expenses will be added on Day 3
    const totalExpenses = 0;

    const balance = totalIncome - totalExpenses;

    incomeDisplay.textContent = formatCurrency(totalIncome);
    expenseDisplay.textContent = formatCurrency(totalExpenses);
    balanceDisplay.textContent = formatCurrency(balance);
}

// Display income records
function displayIncome() {
    incomeList.innerHTML = "";

    if (incomes.length === 0) {
        const message = document.createElement("p");
        message.className = "empty";
        message.textContent = "No income records yet.";
        incomeList.appendChild(message);
        return;
    }

    incomes.slice().reverse().forEach(function(item) {
        const record = document.createElement("div");
        record.className = "income-item";

        const details = document.createElement("div");

        const source = document.createElement("strong");
        source.textContent = item.source;

        const date = document.createElement("small");
        date.textContent = item.date;

        const amount = document.createElement("strong");
        amount.textContent = "+ " + formatCurrency(item.amount);

        details.appendChild(source);
        details.appendChild(date);

        record.appendChild(details);
        record.appendChild(amount);

        incomeList.appendChild(record);
    });
}

// Save income record
incomeForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const source = incomeSource.value.trim();
    const amount = Number(incomeAmount.value);
    const date = incomeDate.value;

    if (!source || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert("Please enter valid income details.");
        return;
    }

    const newIncome = {
        id: Date.now(),
        source: source,
        amount: amount,
        date: date
    };

    incomes.push(newIncome);

    localStorage.setItem(
        "incomeRecords",
        JSON.stringify(incomes)
    );

    incomeForm.reset();
    incomeDate.value = new Date().toISOString().split("T")[0];

    updateDashboard();
    displayIncome();

    alert("Income added successfully!");
});

// Show saved records when the page opens
updateDashboard();
displayIncome();

console.log("Day 2: Income Management System is ready!");
