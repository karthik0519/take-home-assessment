import React, { useState, useEffect } from 'react';
import './TransactionHistory.css';
import { apiService } from '../services/apiService';

const TransactionHistory = ({ account }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterByWallet, setFilterByWallet] = useState(false);

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      setError(null);
      try {
        // Only filter by wallet if the toggle is on AND wallet is connected
        const walletFilter = filterByWallet && account ? account : null;
        const response = await apiService.getTransactions(walletFilter, 20);
        setTransactions(response.transactions || response.data || response || []);
      } catch (err) {
        console.error('Error fetching transactions:', err);
        setError(err.message || 'Failed to fetch transactions');
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [account, filterByWallet]);

  const truncateAddress = (address) => {
    if (!address) return 'N/A';
    if (address.length < 12) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="transaction-history-container">
      <div className="transaction-header">
        <h2>Transaction History</h2>
        {account && (
          <div className="wallet-filter-controls">
            <label className="filter-toggle">
              <input
                type="checkbox"
                checked={filterByWallet}
                onChange={(e) => setFilterByWallet(e.target.checked)}
              />
              <span>Filter by my wallet ({truncateAddress(account)})</span>
            </label>
          </div>
        )}
      </div>

      {loading ? (
        <div className="loading">Loading transactions...</div>
      ) : error ? (
        <div className="error">Error: {error}</div>
      ) : (
        <div className="transactions-list">
          {transactions.length === 0 ? (
          <div className="empty-state">
            <p>No transactions found</p>
            {account && <p>No transactions for this wallet address</p>}
          </div>
        ) : (
          transactions.map((transaction) => (
            <div key={transaction.id} className="transaction-card">
              <div className="transaction-header-row">
                <span className={`transaction-type ${transaction.type.toLowerCase()}`}>
                  {transaction.type}
                </span>
                <span className={`transaction-status ${transaction.status.toLowerCase()}`}>
                  {transaction.status}
                </span>
              </div>
              <div className="transaction-details">
                <div className="transaction-row">
                  <span className="label">From:</span>
                  <span className="value">{truncateAddress(transaction.from)}</span>
                </div>
                <div className="transaction-row">
                  <span className="label">To:</span>
                  <span className="value">{truncateAddress(transaction.to)}</span>
                </div>
                <div className="transaction-row">
                  <span className="label">Amount:</span>
                  <span className="value">{transaction.amount} {transaction.currency}</span>
                </div>
                <div className="transaction-row">
                  <span className="label">Timestamp:</span>
                  <span className="value">{formatTimestamp(transaction.timestamp)}</span>
                </div>
                <div className="transaction-row blockchain-hash">
                  <span className="label">Blockchain Hash:</span>
                  <span className="value"><small>{transaction.blockchainTxHash}</small></span>
                </div>
              </div>
            </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;


