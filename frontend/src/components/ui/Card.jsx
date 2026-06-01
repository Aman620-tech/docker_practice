const Card = ({ children, className = '' }) => (
    <div className={`bg-white rounded-2xl border border-gray-200 shadow-sm p-6 ${className}`}>
        {children}
    </div>
);
export default Card;