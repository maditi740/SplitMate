import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { get, post } from "../api.js";
import Icon from "../components/Icon.jsx";
import { createPortal } from "react-dom";


function money(amount) {
  return "₹" + (Number(amount || 0) / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}


function niceDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export default function GroupDetails() {
  const { groupId } = useParams();

  const currentUserEmail = (
  sessionStorage.getItem("splitmateUserEmail") || ""
).trim().toLowerCase();

const getId = value =>
  String(value?._id || value?.id || value || "");
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showAddMember, setShowAddMember] = useState(false);
  const [email, setEmail] = useState("");
  const [addingMember, setAddingMember] = useState(false);
  const [settling, setSettling] = useState("");
  const [showAddExpense, setShowAddExpense] = useState(false);
    const [expenseDescription, setExpenseDescription] = useState("");
    const [expenseAmount, setExpenseAmount] = useState("");
    const [selectedMembers, setSelectedMembers] = useState([]);
    const [addingExpense, setAddingExpense] = useState(false);
    const [expandedBalance, setExpandedBalance] = useState(null);

  async function loadGroupData() {
    setError("");

    try {
      const [groupData, expenseData, balanceData] = await Promise.all([
        get(`/group/${groupId}`),
        get(`/expense/${groupId}`),
        get(`/expense/balances/${groupId}`)
      ]);

      setGroup(groupData);
      setExpenses(Array.isArray(expenseData) ? expenseData : []);
      setBalances(Array.isArray(balanceData) ? balanceData : []);
    } catch (err) {
      setError(err.message || "Unable to load group details.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setLoading(true);
    loadGroupData();
  }, [groupId]);

  useEffect(() => {
  document.body.style.overflow = showAddExpense ? "hidden" : "";

  return () => {
    document.body.style.overflow = "";
  };
}, [showAddExpense]);

  async function handleAddMember(e) {
    e.preventDefault();
    setAddingMember(true);
    setError("");
    setMessage("");

    try {
      await post("/group/add", {
        _id: groupId,
        email: email.trim()
      });

      setEmail("");
      setShowAddMember(false);
      setMessage("Member added successfully.");
      await loadGroupData();
    } catch (err) {
      setError(err.message || "Could not add member.");
    } finally {
      setAddingMember(false);
    }
  }

  async function handleAddExpense(e) {
    e.preventDefault();
    if (!expenseDescription.trim() || Number(expenseAmount) <= 0) {
        setError("Enter a valid description and amount.");
        return;
    }

    if (!selectedMembers.length) {
        setError("Select at least one member.");
        return;
    }

    setAddingExpense(true);
    setError("");
    setMessage("");

    try {
        await post("/expense/add", {
        _id: groupId,
        description: expenseDescription.trim(),
        amount: Math.round(Number(expenseAmount) * 100),
        splitBetween: selectedMembers
        });

        setExpenseDescription("");
        setExpenseAmount("");
        setShowAddExpense(false);

        setMessage("Expense added successfully.");

        await loadGroupData();
    } catch (err) {
        setError(err.message || "Could not add expense.");
    } finally {
        setAddingExpense(false);
    }
}

  async function handleSettlement(to, amount) {
    if (!window.confirm("Confirm this settlement?")) return;

    setSettling(to);
    setError("");
    setMessage("");

    try {
      await post("/settlement", {
        _id: groupId,
        to,
        amount
      });

      setMessage("Settlement recorded successfully.");
      await loadGroupData();
    } catch (err) {
      setError(err.message || "Could not record settlement.");
    } finally {
      setSettling("");
    }
  }

  const totalExpenses = expenses.reduce(
    (total, expense) => total + (Number(expense.amount) || 0),
    0
  );

  // Identify the currently logged-in member
// Identify logged-in user
const currentUser = group?.members?.find(
  member =>
    member.email?.trim().toLowerCase() === currentUserEmail
);

const currentUserId = getId(currentUser?._id);

// Find personal balance
const myBalance = balances.find(
  person =>
    getId(person.user) === currentUserId ||
    (
      person.email &&
      person.email.trim().toLowerCase() === currentUserEmail
    )
);

const myDebts = myBalance?.owes || [];

// Total amount user owes
const totalYouOwe = myDebts.reduce(
  (sum, debt) => sum + Number(debt.amount || 0),
  0
);

// Total amount others owe the user
const myCredits = balances.flatMap(person =>
  (person.owes || [])
    .filter(debt => getId(debt.to) === currentUserId)
    .map(debt => Number(debt.amount || 0))
);

const totalYouGet = myCredits.reduce(
  (sum, amount) => sum + amount,
  0
);

  if (loading) {
    return (
      <main className="gd-page">
        <div className="gd-loading">Loading your group...</div>
      </main>
    );
  }

  if (error && !group) {
    return (
      <main className="gd-page">
        <div className="gd-error">
          <h2>Couldn't load this group</h2>
          <p>{error}</p>
          <button onClick={loadGroupData}>Try again</button>
          <Link to="/groups">All Groups</Link>
        </div>
      </main>
    );
  }

  if (!group) return null;

  return (
    <main className="gd-page fade-in">

      {/* Top navigation */}
      <div className="gd-topbar">
        <Link to="/groups" className="gd-back-button">
          <Icon name="arrow-left" size={17} />
          <span>View all groups</span>
        </Link>
      </div>

      {/* Main hero */}
      <section className="gd-hero">
        <div className="gd-hero-decoration gd-orb-one" />
        <div className="gd-hero-decoration gd-orb-two" />

        <div className="gd-hero-content">
          <div className="gd-label">
            <span className="gd-live-dot" />
            YOUR GROUP SPACE
          </div>

          <h1 className="gradient-text">{group.name}</h1>

          <p className="gd-created">
            Created by <strong>{group.createdBy?.name || "a member"}</strong>
            {group.createdAt && ` · ${niceDate(group.createdAt)}`}
          </p>

          <div className="gd-hero-meta">
                <span>
                    <Icon name="users" size={15} />
                    {group.members?.length || 0} {(group.members?.length || 0) === 1 ? "member" : "members"}
                </span>
                <span>
                    <span className="gd-meta-symbol">#</span>
                    {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
                </span>
          </div>
        </div>

        
<div className="gd-hero-action">

  <button
    className="gd-add-expense-top"
    onClick={() => {
      setSelectedMembers(group.members.map(m => m._id));
      setShowAddExpense(true);
      setError("");
      setMessage("");
    }}
  >
    <Icon name="plus" size={18} />
    Add Expense
  </button>

  <button
    className="gd-add-member-top"
    onClick={() => {
      setShowAddMember(!showAddMember);
      setError("");
      setMessage("");
    }}
  >
    <Icon name="user-plus" size={18} />
    Add Member
  </button>

</div>

      </section>

      {/* Add member form */}
      {showAddMember && (
        <form className="gd-add-form" onSubmit={handleAddMember}>
          <div className="gd-form-heading">
            <div className="gd-form-icon">
              <Icon name="user-plus" size={60} />
            </div>
            <div>
              <h3>Invite a member</h3>
              <p>Add someone using their registered SplitMate email.</p>
            </div>
          </div>

          <div className="gd-form-controls">
            <input
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <button type="submit" disabled={addingMember}>
              {addingMember ? "Adding..." : "Add to group"}
            </button>

            <button
              type="button"
              className="gd-cancel"
              onClick={() => setShowAddMember(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

{/* Add Expense Modal */}
{showAddExpense && createPortal(
  <div className="gd-modal-overlay"
    onClick={() => setShowAddExpense(false)}
  >
    <form
      className="gd-expense-modal"
      onSubmit={handleAddExpense}
      onClick={e => e.stopPropagation()}
    >
      <div className="gd-modal-heading">
        <div>
          <span className="gd-section-label">NEW TRANSACTION</span>
          <h2>Add an <span className="gradient-text">Expense</span></h2>
          <p>Record a shared expense for your group.</p>
        </div>

        <button
          type="button"
          className="gd-modal-close"
          onClick={() => setShowAddExpense(false)}
        >
          ×
        </button>
      </div>

      <div className="gd-modal-fields">
        <label>
          Expense description
          <input
            type="text"
            placeholder="e.g. Dinner, groceries..."
            value={expenseDescription}
            onChange={e => setExpenseDescription(e.target.value)}
            required
          />
        </label>

        <label>
          Amount (₹)
          <input
            type="number"
            placeholder="Enter amount"
            min="0.01"
            step="0.01"
            value={expenseAmount}
            onChange={e => setExpenseAmount(e.target.value)}
            required
          />
        </label>
      </div>

      <div className="gd-split-heading">
        <div>
          <h3>Split between</h3>
          <p>Choose who shares this expense.</p>
        </div>

        <span>{selectedMembers.length} selected</span>
      </div>

      <div className="gd-split-list">
        {group.members?.map(member => (
          <label className="gd-split-member" key={member._id}>
            <div className="gd-split-person">
              <div className="gd-member-symbol">
                {member.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div>
                <strong>{member.name}</strong>
                <span>{member.email}</span>
              </div>
            </div>

            <input
              type="checkbox"
              checked={selectedMembers.includes(member._id)}
              onChange={() => {
                setSelectedMembers(prev =>
                  prev.includes(member._id)
                    ? prev.filter(id => id !== member._id)
                    : [...prev, member._id]
                );
              }}
            />
          </label>
        ))}
      </div>

      <div className="gd-modal-actions">
        <button
          type="button"
          className="gd-modal-cancel"
          onClick={() => setShowAddExpense(false)}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="gd-modal-submit"
          disabled={addingExpense}
        >
          {addingExpense ? "Adding..." : "Add Expense"}
        </button>
      </div>
    </form>
  </div>,
  document.body
)}


      {/* Feedback */}
      {error && <div className="gd-alert gd-alert-error">{error}</div>}
      {message && <div className="gd-alert gd-alert-success">{message}</div>}

      {/* Overview */}
      <section className="gd-overview">
        <div className="gd-overview-item gd-total">
          <div className="gd-overview-icon">
            <span className="gd-symbol">₹</span>
          </div>
          <div>
            <span>Total group spending</span>
            <strong>{money(totalExpenses)}</strong>
            <small>Across all recorded expenses</small>
          </div>
        </div>

        <div className="gd-overview-item">
          <div className="gd-overview-icon gd-icon-cyan">
            <Icon name="users" size={21} />
          </div>
          <div>
            <span>Group members</span>
            <strong>{group.members?.length || 0}</strong>
            <small>People sharing this group</small>
          </div>
        </div>

        <div className="gd-overview-item">
          <div className="gd-overview-icon gd-icon-pink">
            <span className="gd-symbol">↗</span>
          </div>
          <div>
            <span>Transactions</span>
            <strong>{expenses.length}</strong>
            <small>Recorded group expenses</small>
          </div>
        </div>
      </section>


{/* YOUR PERSONAL BALANCES */}
<section className="gd-your-balances">
  <div className="gd-section-heading">
    <div>
      <span className="gd-section-label">YOUR MONEY</span>
      <h2>
        Your <span className="gradient-text">Balances</span>
      </h2>
      <p>Your personal financial summary in this group.</p>
    </div>
  </div>

  {!currentUser ? (
    <p className="gd-user-warning">
      Unable to identify your account. Please log out and log in again.
    </p>
  ) : (
    <div className="gd-personal-balance-grid">

      <div className="gd-personal-stat">
        <span>You owe</span>
        <strong className="gd-negative">
          {money(totalYouOwe)}
        </strong>
        <small>{myDebts.length} pending payments</small>
      </div>

      <div className="gd-personal-stat">
        <span>You're owed</span>
        <strong className="gd-positive">
          {money(totalYouGet)}
        </strong>
        <small>{myCredits.length} pending receivables</small>
      </div>

      <div className="gd-personal-stat">
        <span>Net balance</span>
        <strong className={
          totalYouGet - totalYouOwe >= 0
            ? "gd-positive"
            : "gd-negative"
        }>
          {money(totalYouGet - totalYouOwe)}
        </strong>
        <small>
          {totalYouGet >= totalYouOwe
            ? "You're in credit"
            : "You need to pay"}
        </small>
      </div>

    </div>
  )}
</section>



      {/* Expense activity */}
      <section className="gd-activity">
        <div className="gd-section-heading">
          <div>
            <span className="gd-section-label">GROUP ACTIVITY</span>
            <h2>
                Expense <span className="gradient-text">history</span>
            </h2>
            <p>Everything your group has spent, in one place.</p>
          </div>

          <div className="gd-expense-actions">
            <span className="gd-record-count">
                {expenses.length} records
            </span>

            <button
                className="gd-add-expense"
                onClick={() => {
                setSelectedMembers(group.members.map(m => m._id));
                setShowAddExpense(true);
                setError("");
                }}
            >
                <Icon name="plus" size={16} />
                Add expense
            </button>
            </div>
        </div>

        {expenses.length === 0 ? (
          <div className="gd-empty">
            <div className="gd-empty-icon">
              <span>▤</span>
            </div>
            <h3>No expenses yet</h3>
            <p>
              Expenses added to this group will appear here.
            </p>
          </div>
        ) : (
          <div className="gd-expense-table">
            <div className="gd-table-head">
              <span>DESCRIPTION</span>
              <span>PAID BY</span>
              <span>DATE</span>
              <span>AMOUNT</span>
            </div>

            {expenses.map(expense => (
              <div className="gd-expense-row" key={expense._id}>
                <div className="gd-expense-name">
                  <div className="gd-receipt-icon">
                    <Icon name="receipt" size={17} />
                  </div>
                  <strong>{expense.description}</strong>
                </div>

                <span className="gd-paid-by">
                  {expense.paidBy?.name || "Unknown"}
                </span>

                <span className="gd-expense-date">
                  {niceDate(expense.createdAt) || "—"}
                </span>

                <strong className="gd-expense-price">
                  {money(expense.amount)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>

{/* PEOPLE AND BALANCES */}
<section className="gd-bottom">

  {/* GROUP MEMBERS */}
  <div className="gd-people">

    <div className="gd-section-heading">
      <div>
        <span className="gd-section-label">THE PEOPLE</span>
        <h2>
          Group <span className="gradient-text">Members</span>
        </h2>
        <p>Everyone who's part of this group.</p>
      </div>

      
<div className="gd-member-actions">

  <span className="gd-record-count">
    {group.members?.length || 0}
  </span>

  <button
    className="gd-add-member-inline"
    onClick={() => {
      setShowAddMember(true);
      setError("");
      setMessage("");
    }}
  >
    <Icon name="user-plus" size={15} />
    Add Member
  </button>

</div>

    </div>

    <div className="gd-member-horizontal">
      {group.members?.map(member => {
        const isYou =
          getId(member._id) === currentUserId;

        return (
          <div className="gd-member-row" key={member._id}>
            <div className="gd-member-symbol">
              {member.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="gd-member-details">
              <strong>
                {member.name}
                {isYou && (
                  <span className="gd-you"> (You)</span>
                )}
              </strong>
              <span>{member.email}</span>
            </div>

            {getId(member._id) === getId(group.createdBy) && (
              <span className="gd-creator">CREATOR</span>
            )}
          </div>
        );
      })}
    </div>
  </div>


  {/* BALANCES */}
  <div className="gd-settlements">

    <div className="gd-section-heading">
      <div>
        <span className="gd-section-label">MONEY MATTERS</span>
        <h2>
          <span className="gradient-text">Balances</span>
        </h2>
        <p>See who owes whom and how much.</p>
      </div>
    </div>

    {balances.length === 0 ? (
      <div className="gd-settled">
        <Icon name="check-circle" size={21} />
        <span>Everyone is settled up!</span>
      </div>
    ) : (

      <div className="gd-balance-list">

        {balances.map((person, index) => {
          const isYou =
            getId(person.user) === currentUserId;

          return (
            <div
              className="gd-balance-person"
              key={getId(person.user) || index}
            >

              {/* NET BALANCE */}
              <div className="gd-balance-heading">

                <strong>
                  {person.name}
                  {isYou && (
                    <span className="gd-you"> (You)</span>
                  )}
                </strong>

                <span className={
                  Number(person.balance) > 0
                    ? "gd-positive"
                    : Number(person.balance) < 0
                    ? "gd-negative"
                    : "gd-neutral"
                }>
                  {Number(person.balance) > 0
                    ? `Gets ${money(person.balance)}`
                    : Number(person.balance) < 0
                    ? `Owes ${money(Math.abs(person.balance))}`
                    : "Settled"}
                </span>

              </div>


              {/* INDIVIDUAL DEBTS */}
              {person.owes?.length > 0 ? (

                person.owes.map((debt, i) => {

                  const debtorId = getId(person.user);
                  const creditorId = getId(debt.to);

                  return (
                    <div
                      className="gd-debt-row"
                      key={creditorId || i}
                    >

                      <div className="gd-debt-info">
                        <span>
                          Owes <strong>{debt.name}</strong>
                        </span>

                        <strong className="gd-debt-amount">
                          {money(debt.amount)}
                        </strong>
                      </div>

                      {/* Only the logged-in debtor can settle */}
                      {isYou && (
                        <button
                          className="gd-settle-button"
                          onClick={() =>
                            handleSettlement(
                              creditorId,
                              debt.amount
                            )
                          }
                          disabled={settling === creditorId}
                        >
                          {settling === creditorId
                            ? "Saving..."
                            : "Settle"}
                        </button>
                      )}

                    </div>
                  );
                })

              ) : (

                <p className="gd-no-debt">
                  No pending payments.
                </p>

              )}

            </div>
          );
        })}

      </div>
    )}

  </div>

</section>


    </main>
  );
}