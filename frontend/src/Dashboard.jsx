import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaSignOutAlt, FaChartLine, FaDollarSign, FaCreditCard, FaRegLightbulb } from 'react-icons/fa';

// CRITICAL: Use a RELATIVE path for the API. 
const API_BASE_URL = '/api';

const Dashboard = () => {
    // ... (rest of the state and hooks are unchanged) ...
    const [transactions, setTransactions] = useState([]);
    const [newTransaction, setNewTransaction] = useState({
        title: '',
        category: 'Food',
        amount: '',
        type: 'expense',
    });
    const [summary, setSummary] = useState({
        total_income: 0,
        total_expense: 0,
        balance: 0,
        categories: {},
    });
    const [aiInsights, setAiInsights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    // Utility function to get JWT token
    const getToken = () => localStorage.getItem('token');

    // --- Data Fetching and AI Logic (Uses updated API_BASE_URL) ---

    const fetchTransactions = async () => {
        try {
            const token = getToken();
            if (!token) {
                navigate('/login');
                return;
            }
            
            const response = await axios.get(`${API_BASE_URL}/transactions`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setTransactions(response.data);
            processData(response.data);
            setLoading(false);

        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load data. Check backend (Port 4000) and MongoDB');
            setLoading(false);
        }
    };

    const processData = (data) => {
        let income = 0;
        let expense = 0;
        const categories = {};

        data.forEach(t => {
            if (t.type === 'income') {
                income += t.amount;
            } else {
                expense += t.amount;
            }

            if (categories[t.category]) {
                categories[t.category] += t.amount;
            } else {
                categories[t.category] = t.amount;
            }
        });

        const newSummary = {
            total_income: income,
            total_expense: expense,
            balance: income - expense,
            categories: categories,
        };

        setSummary(newSummary);
        fetchAiInsights(newSummary);
    };

    const fetchAiInsights = async (summaryData) => {
        try {
            // Note: The AI route is now also relative to the main domain
            const aiRes = await axios.post(`${API_BASE_URL}/ai/insights`, summaryData);
            setAiInsights(aiRes.data.insights || []);
        } catch (err) {
            console.error('Error fetching AI insights:', err);
            setAiInsights([{ type: 'Error', message: 'AI service is currently unavailable.' }]);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    // --- Form Handlers (No changes) ---

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewTransaction(prev => ({ ...prev, [name]: value }));
    };

    const handleAddTransaction = async (e) => {
        e.preventDefault();
        
        if (!newTransaction.title || !newTransaction.amount) return;

        try {
            const token = getToken();
            await axios.post(`${API_BASE_URL}/transactions`, 
                { ...newTransaction, amount: parseFloat(newTransaction.amount) },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setNewTransaction({ title: '', category: 'Food', amount: '', type: 'expense' });
            fetchTransactions();
        } catch (err) {
            setError('Failed to add transaction.');
            console.error('Error adding transaction:', err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };
    
    // --- STYLES FOR YOULEARN.AI LOOK (Unchanged) ---
    const styles = {
        // ... (Styles from previous updates) ...
        mainLayout: {
            display: 'flex',
            minHeight: '100vh',
            backgroundColor: '#F9FAFB',
        },
        sidebar: {
            width: '250px',
            backgroundColor: 'var(--primary-color)',
            color: 'white',
            padding: '30px 20px',
            boxShadow: '4px 0 10px rgba(0, 0, 0, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
        },
        contentArea: {
            flexGrow: 1,
            padding: '30px',
        },
        logoContainer: {
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '1.5em',
            fontWeight: 800,
            marginBottom: '40px',
            color: 'white',
        },
        logoImage: {
            width: '30px',
            height: '30px',
            filter: 'invert(100%)',
        },
        logoText: {
            fontWeight: 700,
            fontSize: '1.1em',
            color: 'white',
        },
        navItem: {
            display: 'flex',
            alignItems: 'center',
            padding: '15px 10px',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
            fontWeight: 600,
        },
        logoutButton: {
            display: 'flex',
            alignItems: 'center',
            padding: '15px 10px',
            borderRadius: '8px',
            cursor: 'pointer',
            color: '#FF6347',
            fontWeight: 600,
            marginTop: '20px',
        },
        dashboardGrid: {
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '30px',
        },
        mainSection: {
            gridColumn: '1 / 2',
        },
        sidebarSection: {
            gridColumn: '2 / 3',
        },
        summaryGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '20px',
            marginBottom: '30px',
        },
        summaryCard: (type) => ({
            padding: '25px',
            borderRadius: '16px', 
            boxShadow: '0 5px 15px rgba(0, 0, 0, 0.05)',
            border: '1px solid var(--border-color)',
            backgroundColor: '#FFFFFF',
            
            borderLeft: `5px solid ${
                type === 'Income' ? '#28a745' :
                type === 'Expense' ? '#dc3545' :
                '#008080'
            }`,
        }),
        cardTitle: {
            color: '#6c757d',
            fontSize: '0.9em',
            marginBottom: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
        },
        cardValue: {
            fontSize: '1.8em',
            fontWeight: 700,
            color: 'var(--primary-color)',
        },
        formCard: {
            padding: '30px',
            marginBottom: '30px',
            borderRadius: '16px',
            boxShadow: '0 5px 15px rgba(0, 0, 0, 0.05)',
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--border-color)',
        },
        inputGroup: {
            display: 'flex',
            gap: '15px',
            marginBottom: '20px',
        },
        inputStyle: {
            flexGrow: 1,
            padding: '12px 15px',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            backgroundColor: '#F9FAFB',
        },
        submitButton: {
            padding: '12px 25px',
            backgroundColor: 'var(--primary-color)',
            color: 'white',
            fontWeight: 600,
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
        },
        transactionList: {
            listStyle: 'none',
            padding: 0,
            margin: 0,
        },
        transactionItem: (isIncome) => ({
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '15px 0',
            borderBottom: '1px solid var(--secondary-color)',
        }),
        amountText: (isIncome) => ({
            fontWeight: 700,
            color: isIncome ? '#28a745' : '#dc3545',
        }),
        aiCard: {
            padding: '30px',
            borderRadius: '16px',
            boxShadow: '0 5px 15px rgba(0, 0, 0, 0.05)',
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--border-color)',
        },
        insightItem: (type) => ({
            padding: '10px 0',
            borderBottom: '1px dashed var(--secondary-color)',
            fontSize: '0.95em',
            color: type === 'Error' ? '#dc3545' : 'var(--primary-color)',
        }),
    };


    // --- Component Rendering ---

    if (loading) {
        return <div style={styles.mainLayout}>Loading Dashboard...</div>;
    }

    return (
        <div style={styles.mainLayout}>
            {/* 1. Sidebar */}
            <div style={styles.sidebar}>
                <div>
                    {/* Logo rendering */}
                    <div style={styles.logoContainer}>
                        <img src="/nova_logo.svg" alt="NOVA Logo" style={styles.logoImage} />
                        <span style={styles.logoText}>NOVA</span>
                    </div>
                    {/* End Logo */}
                    
                    <div style={{...styles.navItem, backgroundColor: 'rgba(255,255,255,0.1)'}}>
                        <FaChartLine style={{marginRight: '15px'}} /> Dashboard
                    </div>
                </div>
                <div onClick={handleLogout} style={styles.logoutButton}>
                    <FaSignOutAlt style={{marginRight: '15px'}} /> Logout
                </div>
            </div>

            {/* 2. Main Content Area (Rest of the component remains the same) */}
            <div style={styles.contentArea}>
                <h1 style={{marginBottom: '30px', fontSize: '2.5em'}}>Welcome to NOVA, Your Dashboard</h1>
                {error && <div style={{...styles.aiCard, color: '#dc3545', backgroundColor: '#fde5e7', border: '1px solid #f5c6cb', marginBottom: '30px'}}>{error}</div>}

                {/* A. Summary Cards */}
                <div style={styles.summaryGrid}>
                    <div style={styles.summaryCard('Income')}>
                        <div style={styles.cardTitle}><FaDollarSign /> Total Income</div>
                        <div style={styles.cardValue}>₹{summary.total_income.toFixed(2)}</div>
                    </div>
                    <div style={styles.summaryCard('Expense')}>
                        <div style={styles.cardTitle}><FaCreditCard /> Total Expense</div>
                        <div style={styles.cardValue}>₹{summary.total_expense.toFixed(2)}</div>
                    </div>
                    <div style={styles.summaryCard('Balance')}>
                        <div style={styles.cardTitle}><FaChartLine /> Net Balance</div>
                        <div style={styles.cardValue}>₹{summary.balance.toFixed(2)}</div>
                    </div>
                </div>

                <div style={styles.dashboardGrid}>
                    {/* B. Transaction Form and List */}
                    <div style={styles.mainSection}>
                        {/* Transaction Form Card */}
                        <div style={styles.formCard}>
                            <h2 style={{fontSize: '1.5em', marginTop: 0}}>Add New Transaction</h2>
                            <form onSubmit={handleAddTransaction}>
                                <div style={styles.inputGroup}>
                                    <input
                                        type="text"
                                        name="title"
                                        placeholder="Description (e.g., Monthly Salary)"
                                        value={newTransaction.title}
                                        onChange={handleInputChange}
                                        required
                                        style={styles.inputStyle}
                                    />
                                    <input
                                        type="number"
                                        name="amount"
                                        placeholder="Amount (₹)"
                                        value={newTransaction.amount}
                                        onChange={handleInputChange}
                                        required
                                        style={styles.inputStyle}
                                    />
                                </div>
                                <div style={styles.inputGroup}>
                                    <select
                                        name="type"
                                        value={newTransaction.type}
                                        onChange={handleInputChange}
                                        required
                                        style={styles.inputStyle}
                                    >
                                        <option value="expense">Expense</option>
                                        <option value="income">Income</option>
                                    </select>
                                    <select
                                        name="category"
                                        value={newTransaction.category}
                                        onChange={handleInputChange}
                                        required
                                        style={styles.inputStyle}
                                    >
                                        <option value="Food">Food</option>
                                        <option value="Salary">Salary</option>
                                        <option value="Rent">Rent</option>
                                        <option value="Travel">Travel</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <button type="submit" style={styles.submitButton}>
                                        Add Transaction
                                    </button>
                                </div>
                            </form>
                        </div>
                        
                        {/* Recent Transactions List Card */}
                        <div style={styles.formCard}>
                            <h2 style={{fontSize: '1.5em', marginTop: 0}}>Recent Transactions</h2>
                            <ul style={styles.transactionList}>
                                {transactions.slice(0, 5).map(t => {
                                    const isIncome = t.type === 'income';
                                    return (
                                        <li key={t._id} style={styles.transactionItem(isIncome)}>
                                            <div>
                                                <div style={{fontWeight: 600, color: 'var(--primary-color)'}}>{t.title}</div>
                                                <div style={{fontSize: '0.9em', color: '#6c757d'}}>{t.category} - {new Date(t.date).toLocaleDateString()}</div>
                                            </div>
                                            <div style={styles.amountText(isIncome)}>
                                                {isIncome ? '+' : '-'} ₹{t.amount.toFixed(2)}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </div>

                    {/* C. AI Insights Section */}
                    <div style={styles.sidebarSection}>
                        <div style={styles.aiCard}>
                            <h2 style={{fontSize: '1.5em', marginTop: 0, display: 'flex', alignItems: 'center', gap: '10px'}}>
                                <FaRegLightbulb style={{color: '#FFD700'}} /> NOVA AI Insights
                            </h2>
                            {aiInsights.length > 0 ? (
                                <ul style={styles.transactionList}>
                                    {aiInsights.map((insight, index) => (
                                        <li key={index} style={styles.insightItem(insight.type)}>
                                            <div style={{fontWeight: 600}}>{insight.type}</div>
                                            <p style={{margin: '5px 0 0 0', fontSize: '0.9em'}}>{insight.message}</p>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p style={{color: '#6c757d'}}>Add more transactions to generate initial insights.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;