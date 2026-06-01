import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { selectCategories } from '../../features/categories/categorySlice';

const TransactionFilters = ({ onFilter, onReset }) => {
    const categories = useSelector(selectCategories);
    const { register, handleSubmit, reset } = useForm();

    const handleReset = () => {
        reset();
        onReset();
    };

    return (
        <form
            onSubmit={handleSubmit(onFilter)}
            className="bg-white border border-gray-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
            {/* Type */}
            <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Type</label>
                <select
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white
            outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    {...register('type')}
                >
                    <option value="">All Types</option>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                </select>
            </div>

            {/* Category */}
            <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
                <select
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white
            outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    {...register('categoryId')}
                >
                    <option value="">All Categories</option>
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
            </div>

            {/* Start Date */}
            <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">From</label>
                <input
                    type="date"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm
            outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    {...register('startDate')}
                />
            </div>

            {/* End Date */}
            <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">To</label>
                <input
                    type="date"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm
            outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    {...register('endDate')}
                />
            </div>

            {/* Actions */}
            <div className="sm:col-span-2 lg:col-span-4 flex gap-3 justify-end">
                <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-600
            hover:bg-gray-50 transition font-medium"
                >
                    Reset
                </button>
                <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700
            text-white text-sm font-medium transition"
                >
                    Apply Filters
                </button>
            </div>
        </form>
    );
};

export default TransactionFilters;