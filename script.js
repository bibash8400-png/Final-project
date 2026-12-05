
import { initializeApp } from
"https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
} from
"https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs
} from
"https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


// ==========================================
// FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
    apiKey: "AIzaSyAK4Jrw8kXh7dkbJuMfV6NTZAVT4NxhlE0",
    authDomain: "final-project-c2308.firebaseapp.com",
    projectId: "final-project-c2308",
    storageBucket: "final-project-c2308.firebasestorage.app",
    messagingSenderId: "30252462556",
    appId: "1:30252462556:web:ed6819eadf517842885f19",
    measurementId: "G-TMXGW0XZJX"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


// ==========================================
// AUTHENTICATION ELEMENTS
// ==========================================

const authContainer = document.getElementById("authContainer");
const appContent = document.getElementById("appContent");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const showRegister = document.getElementById("showRegister");
const showLogin = document.getElementById("showLogin");

const authMessage = document.getElementById("authMessage");

const usernameDisplay = document.getElementById("usernameDisplay");
const usernameForm = document.getElementById("usernameForm");
const newUsername = document.getElementById("newUsername");
const registerUsername = document.getElementById("registerUsername");

const logoutButton = document.getElementById("logoutButton");


// ==========================================
// INCOME ELEMENTS
// ==========================================

const incomeForm = document.getElementById("incomeForm");
const incomeSource = document.getElementById("incomeSource");
const incomeAmount = document.getElementById("incomeAmount");
const incomeDate = document.getElementById("incomeDate");
const incomeList = document.getElementById("incomeList");


// ==========================================
// EXPENSE ELEMENTS
// ==========================================

const expenseForm = document.getElementById("expenseForm");
const expenseTitle = document.getElementById("expenseTitle");
const expenseAmount = document.getElementById("expenseAmount");
const expenseCategory = document.getElementById("expenseCategory");
const expenseDate = document.getElementById("expenseDate");
const expenseList = document.getElementById("expenseList");


// ==========================================
// DASHBOARD ELEMENTS
// ==========================================

const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expenses");
const balanceDisplay = document.getElementById("balance");


// ==========================================
// APPLICATION DATA
// ==========================================

let incomes = [];
let expenses = [];
let currentUser = null;


// ==========================================
// DATE AND CURRENCY FUNCTIONS
// ==========================================

function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

const today = getToday();

incomeDate.value = today;
expenseDate.value = today;


function formatCurrency(amount) {
    return "Rs. " + Number(amount).toFixed(2);
}


function showMessage(message) {
    authMessage.textContent = message;
}


// ==========================================
// SWITCH LOGIN AND REGISTER
// ==========================================

showRegister.addEventListener("click", function() {
    loginForm.hidden = true;
    registerForm.hidden = false;
    showMessage("");
});

showLogin.addEventListener("click", function() {
    registerForm.hidden = true;
    loginForm.hidden = false;
    showMessage("");
});


// ==========================================
// CREATE ACCOUNT WITH USERNAME
// ==========================================

registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const username = registerUsername.value.trim();

    const email = document.getElementById("registerEmail").value.trim();

    const password = document.getElementById("registerPassword").value;

    const confirmPassword = document.getElementById("confirmPassword").value;


    if (username.length < 3 || username.length > 20) {
        showMessage("Username must be 3 to 20 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.");
        return;
    }


    try {
        showMessage("Creating your account...");

        const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        await updateProfile(userCredential.user, {
            displayName: username
        });

        usernameDisplay.textContent = "Welcome, " + username + "!";

        showMessage("Account created successfully!");

    } catch (error) {
        showMessage(error.message);
    }
});


// ==========================================
// LOGIN
// ==========================================

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();

    const password = document.getElementById("loginPassword").value;

    try {
        showMessage("Logging in...");

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        showMessage("");

    } catch (error) {
        showMessage(error.message);
    }
});


// ==========================================
// LOGOUT
// ==========================================

logoutButton.addEventListener("click", async function() {
    try {
        await signOut(auth);
    } catch (error) {
        alert("Logout failed: " + error.message);
    }
});


// ==========================================
// UPDATE USERNAME
// ==========================================

usernameForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!currentUser) return;

    const username = newUsername.value.trim();

    if (username.length < 3 || username.length > 20) {
        alert("Username must be 3 to 20 characters.");
        return;
    }

    try {
        await updateProfile(currentUser, {
            displayName: username
        });

        usernameDisplay.textContent = "Welcome, " + username + "!";

        newUsername.value = "";

        alert("Username updated successfully!");

    } catch (error) {
        console.error(error);

        alert("Unable to update username. Please try again.");
    }
});


// ==========================================
// LOAD USER DATA FROM FIRESTORE
// ==========================================

async function loadUserData() {
    if (!currentUser) return;

    const uid = currentUser.uid;

    try {
        const incomeSnapshot = await getDocs(
            collection(db, "users", uid, "incomes")
        );

        const expenseSnapshot = await getDocs(
            collection(db, "users", uid, "expenses")
        );

        incomes = incomeSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        expenses = expenseSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        updateDashboard();
        displayIncome();
        displayExpenses();

    } catch (error) {
        console.error("Data loading error:", error);

        alert("Unable to load your records. Please try again.");
    }
}


// ==========================================
// AUTHENTICATION STATE
// ==========================================

onAuthStateChanged(auth, async function(user) {

    currentUser = user;

    if (user) {

        authContainer.hidden = true;
        appContent.hidden = false;

        usernameDisplay.textContent = user.displayName
            ? "Welcome, " + user.displayName + "!"
            : "Welcome! Please set your username.";

        await loadUserData();

    } else {

        authContainer.hidden = false;
        appContent.hidden = true;

        usernameDisplay.textContent = "";
        newUsername.value = "";

        incomes = [];
        expenses = [];

        updateDashboard();
        displayIncome();
        displayExpenses();
    }
});


// ==========================================
// UPDATE DASHBOARD
// ==========================================

function updateDashboard() {

    const totalIncome = incomes.reduce(
        (total, item) => total + Number(item.amount),
        0
    );

    const totalExpenses = expenses.reduce(
        (total, item) => total + Number(item.amount),
        0
    );

    const balance = totalIncome - totalExpenses;

    incomeDisplay.textContent = formatCurrency(totalIncome);

    expenseDisplay.textContent = formatCurrency(totalExpenses);

    balanceDisplay.textContent = formatCurrency(balance);
}


// ==========================================
// DISPLAY INCOME
// ==========================================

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


// ==========================================
// ADD INCOME TO FIRESTORE
// ==========================================

incomeForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (!currentUser) return;

    const source = incomeSource.value.trim();

    const amount = Number(incomeAmount.value);

    const date = incomeDate.value;

    if (!source || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert("Please enter valid income details.");
        return;
    }

    try {

        await addDoc(
            collection(db, "users", currentUser.uid, "incomes"),
            {
                source: source,
                amount: amount,
                date: date
            }
        );

        incomeForm.reset();

        incomeDate.value = today;

        await loadUserData();

        alert("Income added successfully!");

    } catch (error) {
        console.error(error);

        alert("Unable to save income. Please try again.");
    }
});


// ==========================================
// DISPLAY EXPENSES
// ==========================================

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


// ==========================================
// ADD EXPENSE TO FIRESTORE
// ==========================================

expenseForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (!currentUser) return;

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

    try {

        await addDoc(
            collection(db, "users", currentUser.uid, "expenses"),
            {
                title: title,
                amount: amount,
                category: category,
                date: date
            }
        );

        expenseForm.reset();

        expenseDate.value = today;

        await loadUserData();

        alert("Expense added successfully!");

    } catch (error) {
        console.error(error);

        alert("Unable to save expense. Please try again.");
    }
});


// ==========================================
// INITIAL DISPLAY
// ==========================================

updateDashboard();

displayIncome();

displayExpenses();

console.log("Firebase Daily Expense Manager is ready!");
