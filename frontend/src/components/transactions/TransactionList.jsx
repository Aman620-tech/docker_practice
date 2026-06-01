import TransactionItem from './TransactionItem';
import Spinner from '../ui/Spinner';

const TransactionList = ({ transactions, loading, onEdit }) => {
    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <Spinner size="md" />
            </div>
        );
    }

    if (!transactions || transactions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <p className="text-4xl mb-3">💳</p>
                <p className="text-sm font-medium">No transactions found</p>
                <p className="text-xs mt-1">Try adjusting your filters or add a new transaction</p>
            </div>
        );
    }

    return (
        <div>
            {transactions.map((t) => (
                <TransactionItem
                    key={t.id}
                    transaction={t}
                    onEdit={onEdit}
                />
            ))}
        </div>
    );
};

export default TransactionList;