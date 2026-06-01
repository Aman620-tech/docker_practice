import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { format } from 'date-fns';
import { deleteTransaction } from '../../features/transactions/transactionSlice';
import Badge from '../ui/Badge';

const TransactionItem = ({ transaction, onEdit }) => {
    const dispatch = useDispatch();
    const [confirming, setConfirming] = useState(false);

    const handleDelete = async () => {
        if (!confirming) {
            setConfirming(true);
            return;
        }
        await dispatch(deleteTransaction(transaction.id));
        setConfirming(false);
    };

    const amount = parseFloat(transaction.amount);

    return (
        <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0 group">

            {/* Left — category dot + info */}
            <div className="flex items-center gap-3 min-w-0">
                <div
                    className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center
            text-white text-xs font-bold"
                    style={{ backgroundColor: transaction.category?.color || '#6366f1' }}
                >
                    {transaction.category?.name?.charAt(0)}
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                        {transaction.description || transaction.category?.name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400">
                            {format(new Date(transaction.transaction_date), 'dd MMM yyyy')}
                        </span>
                        <Badge type={transaction.type} />
                        <span className="text-xs text-gray-400 hidden sm:inline">
                            {transaction.category?.name}
                        </span>
                    </div>
                </div>
            </div>

            {/* Right — amount + actions */}
            <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                <p className={`text-sm font-semibold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-500'
                    }`}>
                    {transaction.type === 'income' ? '+' : '-'}
                    ₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>

                {/* Actions — visible on hover */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                    <button
                        onClick={() => onEdit(transaction)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600
              hover:bg-indigo-50 transition text-xs"
                        title="Edit"
                    >
                        ✏️
                    </button>
                    <button
                        onClick={handleDelete}
                        className={`p-1.5 rounded-lg text-xs transition
              ${confirming
                                ? 'bg-red-500 text-white'
                                : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}
                        title={confirming ? 'Click again to confirm' : 'Delete'}
                        onBlur={() => setConfirming(false)}
                    >
                        {confirming ? 'Sure?' : '🗑️'}
                    </button>
                </div>
            </div>

        </div>
    );
};

export default TransactionItem;