import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AnimatedCard, AnimatedButton } from '../components/UI';
import { User, Mail, Shield, Save } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Profile() {
    const { user, api } = useAuth();
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setFullName(user.name || '');
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.put('/users/me', { fullName });
            toast.success('Profile updated successfully');
        } catch (error) {
            console.error(error);
            toast.error('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-6 max-w-2xl">
            <h1 className="text-4xl font-extrabold mb-8 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                My Profile
            </h1>

            <AnimatedCard className="p-8 border border-slate-100">
                <div className="flex items-center gap-6 mb-8 border-b border-slate-100 pb-8">
                    <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                        <User size={40} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">{user?.name}</h2>
                        <p className="text-slate-500">{user?.role}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-sm font-medium">
                            <Mail size={16} /> Email Address
                        </div>
                        <p className="text-slate-800 font-semibold">{user?.email}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-sm font-medium">
                            <Shield size={16} /> Account Role
                        </div>
                        <p className="text-slate-800 font-semibold">{user?.role}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Display Name</label>
                        <input
                            type="text"
                            className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                        />
                    </div>
                    <div className="flex justify-end">
                        <AnimatedButton
                            type="submit"
                            disabled={loading}
                            className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 flex items-center gap-2 font-medium"
                        >
                            <Save size={18} /> {loading ? 'Saving...' : 'Save Changes'}
                        </AnimatedButton>
                    </div>
                </form>
            </AnimatedCard>
        </div>
    );
}
