const colors = {
    income: 'bg-green-100 text-green-700',
    expense: 'bg-red-100 text-red-700',
};

const Badge = ({ type }) => (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${colors[type] || 'bg-gray-100 text-gray-600'}`}>
        {type}
    </span>
);

export default Badge;