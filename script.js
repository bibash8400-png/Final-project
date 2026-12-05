

// ================= INCOME ELEMENTS =================

const incomeForm = document.getElementById("incomeForm");
const incomeSource = document.getElementById("incomeSource");
const incomeAmount = document.getElementById("incomeAmount");
const incomeDate = document.getElementById("incomeDate");
const incomeList = document.getElementById("incomeList");

// ================= EXPENSE ELEMENTS =================

const expenseForm = document.getElementById("expenseForm");
const expenseTitle = document.getElementById("expenseTitle");
const expenseAmount = document.getElementById("expenseAmount");
const expenseCategory = document.getElementById("expenseCategory");
const expenseDate = document.getElementById("expenseDate");
const expenseList = document.getElementById("expenseList");

// ================= DASHBOARD ELEMENTS =================

const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expenses");
const balanceDisplay = document.getElementById("balance");

// ================= LOAD SAVED RECORDS =================

let incomes = JSON.parse(
    localStorage.getItem("incomeRecords") || "[]"
);

let expenses = JSON.parse(
    localStorage.getItem("expenseRecords") || "[]"
);

// Set today's date automatically
const today = new Date().toISOString().split("T")[0];

incomeDate.value = today;
expenseDate.value = today;

// Format currency in Nepalese Rupees
function formatCurrency(amount) {
    return "Rs. " + amount.toFixed(2);
}

// ================= UPDATE DASHBOARD =================

function updateDashboard() {
    const totalIncome = incomes.reduce(
        (total, item) => total + item.amount,
        0
    );

    const totalExpenses = expenses.reduce(
        (total, item) => total + item.amount,
        0
    );

    const balance = totalIncome - totalExpenses;

    incomeDisplay.textContent = formatCurrency(totalIncome);
    expenseDisplay.textContent = formatCurrency(totalExpenses);
    balanceDisplay.textContent = formatCurrency(balance);
}

// ================= DISPLAY INCOME =================

function displayIncome() {
    incomeList.innerHTML = "";

    if (incomes.length === 0) {
        incomeList.innerHTML = "<p>No income records yet.</p>";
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

// ================= SAVE INCOME =================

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
    incomeDate.value = today;

    updateDashboard();
    displayIncome();

    alert("Income added successfully!");
});

// ================= DISPLAY EXPENSES =================

function displayExpenses() {
    expenseList.innerHTML = "";

    if (expenses.length === 0) {
        expenseList.innerHTML = "<p>No expenses recorded yet.</p>";
        return;
    }

    expenses.slice().reverse().forEach(function(item) {
        const record = document.createElement("div");
        record.className = "income-item";

        const details = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = item.title;

        const category = document.createElement("small");
        category.textContent = item.category + " | " + item.date;

        const amount = document.createElement("strong");
        amount.textContent = "- " + formatCurrency(item.amount);

        details.appendChild(title);
        details.appendChild(category);

        record.appendChild(details);
        record.appendChild(amount);

        expenseList.appendChild(record);
    });
}

// ================= SAVE EXPENSE =================

expenseForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = expenseTitle.value.trim();
    const amount = Number(expenseAmount.value);
    const category = expenseCategory.value;
    const date = expenseDate.value;

    if (
        !title ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !category ||
        !date
    ) {
        alert("Please enter valid expense details.");
        return;
    }

    const newExpense = {
        id: Date.now(),
        title: title,
        amount: amount,
        category: category,
        date: date
    };

    expenses.push(newExpense);

    localStorage.setItem(
        "expenseRecords",
        JSON.stringify(expenses)
    );

    expenseForm.reset();
    expenseDate.value = today;

    updateDashboard();
    displayExpenses();

    alert("Expense added successfully!");
});

// ================= INITIAL DISPLAY =================

updateDashboard();
displayIncome();
displayExpenses();

console.log("Day 3: Expense Management System is ready!");
