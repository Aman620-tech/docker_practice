import { useDispatch, useSelector } from 'react-redux';
import { logout, selectUser } from '../../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector(selectUser);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    return (
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
            <p className="text-sm text-gray-500">
                Welcome, <span className="font-medium text-gray-800">{user?.name}</span>
            </p>
            <button
                onClick={handleLogout}
                className="text-sm text-gray-500 hover:text-red-500 transition font-medium"
            >
                Logout
            </button>
        </header>
    );
};

export default Navbar;