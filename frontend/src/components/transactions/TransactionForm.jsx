import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { createTransaction, updateTransaction } from '../../features/transactions/transactionSlice';
import { selectCategories } from '../../features/categories/categorySlice';

const TransactionForm = ({ onClose, editData = null }) => {
    const dispatch = useDispatch();
    const categories = useSelector(selectCategories);

    const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
        defaultValues: editData
            ? {
                type: editData.type,
                amount: editData.amount,
                category_id: editData.category_id,
                transaction_date: editData.transaction_date,
                description: editData.description || '',
            }
            : { type: 'expense', transaction_date: new Date().toISOString().split('T')[0] },
    });

    const selectedType = watch('type');
    const filteredCategories = categories.filter((c) => c.type === selectedType);

    const onSubmit = async (data) => {
        const payload = { ...data, amount: parseFloat(data.amount), category_id: parseInt(data.category_id) };
        const action = editData
            ? updateTransaction({ id: editData.id, data: payload })
            : createTransaction(payload);

        const result = await dispatch(action);
        if (!result.error) {
            reset();
            onClose();
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* Type toggle */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <div className="flex rounded-lg border border-gray-300 overflow-hidden">
                    {['expense', 'income'].map((t) => (
                        <label
                            key={t}
                            className={`flex-1 text-center py-2 text-sm font-medium cursor-pointer transition
                ${watch('type') === t
                                    ? t === 'expense' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                                    : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                        >
                            <input type="radio" value={t} className="sr-only" {...register('type')} />
                            {t.charAt(0).toUpperCase() + t.slice(1)}
                        </label>
                    ))}
                </div>
            </div>

            {/* Amount */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className={`w-full px-3 py-2 rounded-lg border text-sm outline-none
            focus:ring-2 focus:ring-indigo-500 focus:border-transparent
            ${errors.amount ? 'border-red-400' : 'border-gray-300'}`}
                    {...register('amount', {
                        required: 'Amount is required',
                        min: { value: 0.01, message: 'Must be greater than 0' },
                    })}
                />
                {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
            </div>

            {/* Category */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                    className={`w-full px-3 py-2 rounded-lg border text-sm outline-none bg-white
            focus:ring-2 focus:ring-indigo-500 focus:border-transparent
            ${errors.category_id ? 'border-red-400' : 'border-gray-300'}`}
                    {...register('category_id', { required: 'Category is required' })}
                >
                    <option value="">Select category</option>
                    {filteredCategories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
                {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id.message}</p>}
            </div>

            {/* Date */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                    type="date"
                    className={`w-full px-3 py-2 rounded-lg border text-sm outline-none
            focus:ring-2 focus:ring-indigo-500 focus:border-transparent
            ${errors.transaction_date ? 'border-red-400' : 'border-gray-300'}`}
                    {...register('transaction_date', { required: 'Date is required' })}
                />
                {errors.transaction_date && <p className="text-red-500 text-xs mt-1">{errors.transaction_date.message}</p>}
            </div>

            {/* Description */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description <span className="text-gray-400">(optional)</span>
                </label>
                <textarea
                    rows={2}
                    placeholder="Add a note..."
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none
            focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                    {...register('description')}
                />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
                <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-2 rounded-lg border border-gray-300 text-sm text-gray-600
            hover:bg-gray-50 transition font-medium"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700
            text-white text-sm font-medium transition disabled:opacity-60"
                >
                    {isSubmitting ? 'Saving...' : editData ? 'Update' : 'Add'}
                </button>
            </div>
        </form>
    );
};

export default TransactionForm;