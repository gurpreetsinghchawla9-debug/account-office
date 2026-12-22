
/* ==================================
   ACCOUNT OFFICE
   ADMIN: GURI
================================== */

let members = JSON.parse(localStorage.getItem("ao_members")) || [];
let transactions = JSON.parse(localStorage.getItem("ao_transactions")) || [];

const saveData = () => {
    localStorage.setItem("ao_members", JSON.stringify(members));
    localStorage.setItem("ao_transactions", JSON.stringify(transactions));
};

const money = amount => "₹" + Number(amount).toLocaleString("en-IN");

const safe = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[char]));

function totals() {
    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    return { income, expenses, balance: income - expenses };
}

function updateDashboard() {
    const t = totals();

    document.getElementById("totalIncome").textContent = money(t.income);
    document.getElementById("totalExpenses").textContent = money(t.expenses);
    document.getElementById("balance").textContent = money(t.balance);
    document.getElementById("totalMembers").textContent = members.length;

    renderMembers();
    renderTransactions();
    renderSettlement();
}

function renderMembers() {
    const area = document.getElementById("membersList");

    area.innerHTML = `
        <div class="entry-form">
            <input id="memberName" placeholder="Enter member name">
            <button onclick="addMember()">+ Add Member</button>
        </div>
        <div class="record-list">
            ${members.map((m, i) => `
                <div class="record">
                    <span>${safe(m.name)}</span>
                    <button class="delete-btn" onclick="removeMember(${i})">Remove</button>
                </div>
            `).join("") || "<p>No members added yet.</p>"}
        </div>
    `;
}

function addMember() {
    const input = document.getElementById("memberName");
    const name = input.value.trim();

    if (!name) return alert("Enter member name first.");
    if (members.some(m => m.name.toLowerCase() === name.toLowerCase())) {
        return alert("Member already exists.");
    }

    members.push({ id: Date.now(), name });
    saveData();
    updateDashboard();
}

function removeMember(index) {
    const member = members[index];

    if (transactions.some(t => t.memberId === member.id)) {
        return alert("This member has transactions. Keep the member record for account history.");
    }

    if (!confirm("Remove " + member.name + "?")) return;

    members.splice(index, 1);
    saveData();
    updateDashboard();
}

function renderIncomeForm() {
    const area = document.getElementById("incomeList");

    area.innerHTML = `
        <div class="entry-form">
            <input id="incomeAmount" type="number" min="0.01" step="0.01" placeholder="Amount ₹">
            <select id="incomeMember">
                <option value="">Select member</option>
                ${members.map(m => `<option value="${m.id}">${safe(m.name)}</option>`).join("")}
            </select>
            <input id="incomeNote" placeholder="Payment details">
            <button onclick="addIncome()">+ Record Collection</button>
        </div>
    `;
}

function addIncome() {
    const amount = Number(document.getElementById("incomeAmount").value);
    const memberId = Number(document.getElementById("incomeMember").value);
    const note = document.getElementById("incomeNote").value.trim();

    if (!amount || amount <= 0 || !Number.isFinite(amount)) {
        return alert("Enter a valid amount.");
    }

    if (!memberId) return alert("Select a member.");

    transactions.push({
        id: Date.now(),
        type: "income",
        amount,
        memberId,
        note,
        date: new Date().toISOString()
    });

    saveData();
    updateDashboard();
    renderIncomeForm();
    alert("Collection recorded successfully!");
}

function renderExpenseForm() {
    const area = document.getElementById("expenseList");

    area.innerHTML = `
        <div class="entry-form">
            <input id="expenseAmount" type="number" min="0.01" step="0.01" placeholder="Expense amount ₹">
            <input id="expenseNote" placeholder="Expense details">
            <input id="expensePaidBy" placeholder="Paid by (optional)">
            <button onclick="addExpense()">+ Add Expense</button>
        </div>
    `;
}

function addExpense() {
    const amount = Number(document.getElementById("expenseAmount").value);
    const note = document.getElementById("expenseNote").value.trim();
    const paidBy = document.getElementById("expensePaidBy").value.trim();

    if (!amount || amount <= 0 || !Number.isFinite(amount)) {
        return alert("Enter a valid amount.");
    }

    if (!note) return alert("Enter expense details.");

    transactions.push({
        id: Date.now(),
        type: "expense",
        amount,
        note,
        paidBy,
        date: new Date().toISOString()
    });

    saveData();
    updateDashboard();
    renderExpenseForm();
    alert("Expense recorded successfully!");
}

function renderTransactions() {
    const area = document.getElementById("transactionList");

    area.innerHTML = transactions.length
        ? transactions.slice().reverse().map(t => {
            const member = members.find(m => m.id === t.memberId);
            return `
                <div class="record">
                    <div>
                        <strong>${t.type === "income" ? "Collection" : "Expense"}</strong>
                        <p>${safe(t.note || "")}</p>
                        <small>${new Date(t.date).toLocaleString("en-IN")}</small>
                        ${member ? `<p>${safe(member.name)}</p>` : ""}
                        ${t.paidBy ? `<p>Paid by: ${safe(t.paidBy)}</p>` : ""}
                    </div>
                    <strong class="${t.type}">
                        ${t.type === "income" ? "+" : "-"}${money(t.amount)}
                    </strong>
                    <button class="delete-btn" onclick="deleteTransaction(${t.id})">Delete</button>
                </div>
            `;
        }).join("")
        : "<p>No transactions recorded yet.</p>";
}

function deleteTransaction(id) {
    if (!confirm("Are you sure you want to delete this transaction?")) return;

    transactions = transactions.filter(t => t.id !== id);
    saveData();
    updateDashboard();
}

function renderSettlement() {
    const t = totals();
    const area = document.getElementById("settlementDetails");

    const perPerson = members.length
        ? t.balance / members.length
        : 0;

    area.innerHTML = `
        <div class="settlement-card">
            <p>Remaining Balance</p>
            <h2>${money(t.balance)}</h2>
            <p>Total Members: ${members.length}</p>
            <p>Equal Share Per Member: ${money(perPerson)}</p>
            <small>Calculated using current recorded balance.</small>
        </div>
    `;
}

function initialize() {
    renderIncomeForm();
    renderExpenseForm();
    updateDashboard();
}

initialize();
