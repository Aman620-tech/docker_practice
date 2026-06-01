import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { format } from 'date-fns';

import {
    fetchSummary,
    fetchByCategory,
    fetchMonthlyTrend,
    fetchRecent,
    selectSummary,
    selectByCategory,
    selectTrend,
    selectRecent,
    selectAnalyticsLoading,
} from '../features/analytics/analyticsSlice';

import { fetchCategories } from '../features/categories/categorySlice';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import ExpensePieChart from '../components/charts/ExpensePieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';

// ── Summary Card ───────────────────────────────────────────────
const SummaryCard = ({ label, amount, count, variant }) => {
    const colors = {
        balance: 'text-indigo-600',
        income: 'text-green-600',
        expense: 'text-red-500',
    };
    const bg = {
        balance: 'bg-indigo-50',
        income: 'bg-green-50',
        expense: 'bg-red-50',
    };

    return (
        <Card className={`${bg[variant]}`}>
            <p className="text-sm text-gray-500 font-medium">{label}</p>
            <p className={`text-2xl font-bold mt-1 ${colors[variant]}`}>
                ₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            {count !== undefined && (
                <p className="text-xs text-gray-400 mt-1">{count} transactions</p>
            )}
        </Card>
    );
};

// ── Recent Transaction Row ─────────────────────────────────────
const RecentRow = ({ item }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
        <div className="flex items-center gap-3">
            <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ backgroundColor: item.category_color }}
            >
                {item.category_name?.charAt(0)}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-800">
                    {item.description || item.category_name}
                </p>
                <p className="text-xs text-gray-400">
                    {format(new Date(item.transaction_date), 'dd MMM yyyy')}
                </p>
            </div>
        </div>
        <div className="text-right">
            <p className={`text-sm font-semibold ${item.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                {item.type === 'income' ? '+' : '-'}₹{parseFloat(item.amount).toLocaleString('en-IN')}
            </p>
            <Badge type={item.type} />
        </div>
    </div>
);

// ── Dashboard ──────────────────────────────────────────────────
const Dashboard = () => {
    const dispatch = useDispatch();
    const summary = useSelector(selectSummary);
    const byCategory = useSelector(selectByCategory);
    const trend = useSelector(selectTrend);
    const recent = useSelector(selectRecent);
    const loading = useSelector(selectAnalyticsLoading);

    useEffect(() => {
        dispatch(fetchSummary());
        dispatch(fetchByCategory());
        dispatch(fetchMonthlyTrend());
        dispatch(fetchRecent(5));
        dispatch(fetchCategories());
    }, [dispatch]);

    if (loading && !summary.balance) {
        return (
            <div className="flex items-center justify-center h-64">
                <Spinner size="lg" />
            </div>
        );
    }

    const currentMonth = format(new Date(), 'MMMM yyyy');

    return (
        <div className="space-y-6 max-w-7xl mx-auto">

            {/* Header */}
            <div>
                <h2 className="text-xl font-bold text-gray-900">Dashboard</h2>
                <p className="text-sm text-gray-500 mt-0.5">{currentMonth} overview</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SummaryCard
                    label="Balance"
                    amount={summary.balance}
                    variant="balance"
                />
                <SummaryCard
                    label="Total Income"
                    amount={summary.income.total}
                    count={summary.income.count}
                    variant="income"
                />
                <SummaryCard
                    label="Total Expenses"
                    amount={summary.expense.total}
                    count={summary.expense.count}
                    variant="expense"
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Pie Chart */}
                <Card>
                    <h3 className="text-base font-semibold text-gray-800 mb-4">
                        Expenses by Category
                    </h3>
                    <ExpensePieChart data={byCategory.expense} />
                </Card>

                {/* Bar Chart */}
                <Card>
                    <h3 className="text-base font-semibold text-gray-800 mb-4">
                        6-Month Trend
                    </h3>
                    <MonthlyBarChart data={trend} />
                </Card>

            </div>

            {/* Recent Transactions */}
            <Card>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-gray-800">
                        Recent Transactions
                    </h3>
                    <a href="/transactions" className="text-sm text-indigo-600 hover:underline">
                        View all
                    </a>
                </div>

                {recent.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-8">
                        No transactions yet. Add your first one!
                    </p>
                ) : (
                    recent.map((item) => <RecentRow key={item.id} item={item} />)
                )}
            </Card>

        </div>
    );
};

export default Dashboard;