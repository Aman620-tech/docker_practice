import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser, clearError, selectAuth } from '../features/auth/authSlice';

const Register = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error } = useSelector(selectAuth);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm();

    useEffect(() => {
        dispatch(clearError());
    }, [dispatch]);

    const onSubmit = async (data) => {
        const { confirmPassword, ...userData } = data;
        const result = await dispatch(registerUser(userData));
        if (registerUser.fulfilled.match(result)) {
            navigate('/dashboard', { replace: true });
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 w-full max-w-md p-8">

                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Create account</h1>
                    <p className="text-gray-500 mt-1 text-sm">Start tracking your expenses today</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Full Name
                        </label>
                        <input
                            type="text"
                            placeholder="John Doe"
                            className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition
                focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                ${errors.name ? 'border-red-400' : 'border-gray-300'}`}
                            {...register('name', {
                                required: 'Name is required',
                                minLength: { value: 2, message: 'Minimum 2 characters' },
                            })}
                        />
                        {errors.name && (
                            <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            placeholder="you@example.com"
                            className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition
                focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                ${errors.email ? 'border-red-400' : 'border-gray-300'}`}
                            {...register('email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                    message: 'Enter a valid email',
                                },
                            })}
                        />
                        {errors.email && (
                            <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition
                focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                ${errors.password ? 'border-red-400' : 'border-gray-300'}`}
                            {...register('password', {
                                required: 'Password is required',
                                minLength: { value: 6, message: 'Minimum 6 characters' },
                                pattern: {
                                    value: /\d/,
                                    message: 'Must contain at least one number',
                                },
                            })}
                        />
                        {errors.password && (
                            <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition
                focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                ${errors.confirmPassword ? 'border-red-400' : 'border-gray-300'}`}
                            {...register('confirmPassword', {
                                required: 'Please confirm your password',
                                validate: (val) =>
                                    val === watch('password') || 'Passwords do not match',
                            })}
                        />
                        {errors.confirmPassword && (
                            <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60
              text-white font-medium py-2 px-4 rounded-lg text-sm transition"
                    >
                        {loading ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-6">
                    Already have an account?{' '}
                    <Link to="/login" className="text-indigo-600 hover:underline font-medium">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;