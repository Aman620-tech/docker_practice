import { NavLink } from 'react-router-dom';

const links = [
    { to: '/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/transactions', label: 'Transactions', icon: '💳' },
];

const Sidebar = () => (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col py-6 px-4 hidden md:flex">
        <div className="mb-8 px-2">
            <h1 className="text-lg font-bold text-indigo-600">ExpenseTracker</h1>
        </div>
        <nav className="space-y-1">
            {links.map(({ to, label, icon }) => (
                <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition
            ${isActive
                            ? 'bg-indigo-50 text-indigo-600'
                            : 'text-gray-600 hover:bg-gray-100'}`
                    }
                >
                    <span>{icon}</span>
                    {label}
                </NavLink>
            ))}
        </nav>
    </aside>
);

export default Sidebar;