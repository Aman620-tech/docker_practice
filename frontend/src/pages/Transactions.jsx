import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
    fetchTransactions,
    selectTransactions,
    selectPagination,
    selectTransactionLoad,
} from '../features/transactions/transactionSlice';
import { fetchCategories } from '../features/categories/categorySlice';

import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import TransactionList from '../components/transactions/TransactionList';
import TransactionForm from '../components/transactions/TransactionForm';
import TransactionFilters from '../components/transactions/TransactionFilters';
import Pagination from '../components/ui/Pagination';

const Transactions = () => {
    const dispatch = useDispatch();
    const transactions = useSelector(selectTransactions);
    const pagination = useSelector(selectPagination);
    const loading = useSelector(selectTransactionLoad);

    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [filters, setFilters] = useState({});
    const [page, setPage] = useState(1);

    // ── Fetch with current filters + page ─────────────────────────
    const load = useCallback((overrides = {}) => {
        dispatch(fetchTransactions({
            ...filters,
            ...overrides,
            page: overrides.page ?? page,
            limit: 10,
        }));
    }, [dispatch, filters, page]);

    useEffect(() => {
        dispatch(fetchCategories());
        load();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Filter handlers ────────────────────────────────────────────
    const handleFilter = (values) => {
        const clean = Object.fromEntries(
            Object.entries(values).filter(([_, v]) => v !== '' && v !== null)
        );
        setFilters(clean);
        setPage(1);
        dispatch(fetchTransactions({ ...clean, page: 1, limit: 10 }));
    };

    const handleReset = () => {
        setFilters({});
        setPage(1);
        dispatch(fetchTransactions({ page: 1, limit: 10 }));
    };

    // ── Pagination ─────────────────────────────────────────────────
    const handlePageChange = (newPage) => {
        setPage(newPage);
        dispatch(fetchTransactions({ ...filters, page: newPage, limit: 10 }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ── Modal handlers ─────────────────────────────────────────────
    const openAdd = () => {
        setEditData(null);
        setModalOpen(true);
    };

    const openEdit = (transaction) => {
        setEditData(transaction);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditData(null);
        // Refresh current page after add/edit
        load();
    };

    return (
        <div className="space-y-5 max-w-5xl mx-auto">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Transactions</h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {pagination.total} total transactions
                    </p>
                </div>
                <button
                    onClick={openAdd}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700
            text-white text-sm font-medium rounded-lg transition"
                >
                    <span>+</span> Add Transaction
                </button>
            </div>

            {/* Filters */}
            <TransactionFilters onFilter={handleFilter} onReset={handleReset} />

            {/* List */}
            <Card className="!p-0 overflow-hidden">
                {/* Table header */}
                <div className="px-6 py-3 border-b border-gray-100 bg-gray-50 grid grid-cols-3
          text-xs font-medium text-gray-500 uppercase tracking-wide">
                    <span>Transaction</span>
                    <span className="text-center hidden sm:block">Category</span>
                    <span className="text-right">Amount</span>
                </div>

                <div className="px-6">
                    <TransactionList
                        transactions={transactions}
                        loading={loading}
                        onEdit={openEdit}
                    />
                </div>

                {/* Pagination */}
                {!loading && transactions.length > 0 && (
                    <div className="px-6 pb-4">
                        <Pagination
                            pagination={pagination}
                            onPageChange={handlePageChange}
                        />
                    </div>
                )}
            </Card>

            {/* Add / Edit Modal */}
            <Modal
                isOpen={modalOpen}
                onClose={closeModal}
                title={editData ? 'Edit Transaction' : 'Add Transaction'}
            >
                <TransactionForm
                    onClose={closeModal}
                    editData={editData}
                />
            </Modal>

        </div>
    );
};

export default Transactions;