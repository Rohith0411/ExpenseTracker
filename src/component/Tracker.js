import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from "recharts";

function Tracker() {
  const [showForm, setShowForm] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("expense");
  const [transactions, setTransactions] = useState(() => {
    try {
      const stored = localStorage.getItem("transactions");
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error("Failed to parse localStorage:", err);
      return [];
    }
  });

  const [editId, setEditId] = useState(null);

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  const toggleForm = () => {
    setShowForm(!showForm);
    clearForm();
  };

  const toggleChart = () => {
    setShowChart(!showChart);
    setShowForm(false);
  };

  const clearForm = () => {
    setAmount("");
    setDescription("");
    setType("expense");
    setEditId(null);
  };

  const calculateBalance = () => {
    return transactions.reduce((acc, t) => {
      return t.type === "income"
        ? acc + parseFloat(t.amount)
        : acc - parseFloat(t.amount);
    }, 0);
  };

  const handleAddOrUpdate = () => {
    if (!amount || isNaN(amount) || !description) {
      alert("Please enter a valid amount and description.");
      return;
    }

    const newTransaction = {
      id: editId || Date.now(),
      amount: parseFloat(amount),
      description,
      type,
    };

    if (editId) {
      setTransactions((prev) =>
        prev.map((t) => (t.id === editId ? newTransaction : t))
      );
    } else {
      setTransactions((prev) => [newTransaction, ...prev]);
    }

    clearForm();
    setShowForm(false);
  };

  const handleDelete = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleEdit = (transaction) => {
    setShowForm(true);
    setEditId(transaction.id);
    setAmount(transaction.amount);
    setDescription(transaction.description);
    setType(transaction.type);
  };

  return (
    <div className="main-container">
      <h1>Expense Tracker</h1>

      <button className="btn0" onClick={toggleChart}>
        {showChart ? "Back" : "Expense Chart"}
      </button>

      <div className="balance">
        <p>Balance: ${calculateBalance()}</p>
        {!showChart && (
          <button className="btn1" onClick={toggleForm}>
            {showForm ? "CANCEL" : "ADD"}
          </button>
        )}
      </div>

      {showForm && !showChart && (
        <div className="input-field">
          <input
            type="number"
            placeholder="Enter Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <input
            type="text"
            placeholder="Enter Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="radio">
            <input
              type="radio"
              name="type"
              id="expense"
              value="expense"
              checked={type === "expense"}
              onChange={(e) => setType(e.target.value)}
            />
            <label htmlFor="expense">Expense</label>

            <input
              type="radio"
              name="type"
              id="income"
              value="income"
              checked={type === "income"}
              onChange={(e) => setType(e.target.value)}
            />
            <label htmlFor="income">Income</label>
          </div>
          <button className="btn2" onClick={handleAddOrUpdate}>
            {editId ? "Update Transaction" : "Add Transaction"}
          </button>
        </div>
      )}

      {showChart && (
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={transactions}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="description" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount">
                {transactions.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.type === "income" ? "green" : "red"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="transactions">
        <h2>Transactions</h2>
        {transactions.length === 0 && <p>No transactions yet.</p>}
        <ul>
          {transactions.map((t) => (
            <li key={t.id} className="transaction-item">
              <span>{t.description}</span> -{" "}
              <span style={{ color: t.type === "income" ? "green" : "red" }}>
                {t.type === "income" ? "+" : "-"}${t.amount}
              </span>
              {!showChart && (
                <div className="actions">
                  <button onClick={() => handleEdit(t.id)}>Edit</button>
                  <button onClick={() => handleDelete(t.id)}>Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Tracker;
