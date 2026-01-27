import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { AnimatedCard } from '../components/UI';
import { TrendingUp, Calendar, Users, Activity } from 'lucide-react';

export default function AdminDashboard() {
    const { user, api } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || user.role !== 'ADMIN') {
            navigate('/');
            return;
        }

        const fetchStats = async () => {
            try {
                const res = await api.get('/admin/stats');
                setStats(res.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [user, navigate, api]);

    if (loading) return <div className="text-center py-20 text-slate-400">Loading Admin Panel...</div>;

    return (
        <div className="container mx-auto p-6 md:p-12">
            <h1 className="text-3xl font-extrabold mb-2 text-slate-900">Admin Dashboard</h1>
            <p className="text-slate-500 mb-10">System-wide overview and health metrics.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <AnimatedCard className="relative overflow-hidden p-6 bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-xl shadow-indigo-200">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <TrendingUp size={100} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-indigo-100 font-medium mb-1">Total Revenue</p>
                        <h3 className="text-4xl font-extrabold">${stats?.revenue || 0}</h3>
                        <p className="text-xs text-indigo-200 mt-4">+12.5% vs last month (Mock)</p>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="relative overflow-hidden p-6 bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-xl shadow-pink-200">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Calendar size={100} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-pink-100 font-medium mb-1">Total Events</p>
                        <h3 className="text-4xl font-extrabold">{stats?.events || 0}</h3>
                        <p className="text-xs text-pink-200 mt-4">Active on platform</p>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="relative overflow-hidden p-6 bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-xl shadow-orange-200">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Users size={100} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-amber-100 font-medium mb-1">Total Users</p>
                        <h3 className="text-4xl font-extrabold">{stats?.users || 0}</h3>
                        <p className="text-xs text-amber-100 mt-4">Registered accounts</p>
                    </div>
                </AnimatedCard>
            </div>

            <AnimatedCard className="bg-white p-8 border border-slate-100">
                <h2 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
                    <Activity className="text-green-500" /> System Status
                </h2>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                        <div className="flex items-center gap-3">
                            <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-200"></span>
                            <span className="font-semibold text-slate-700">Database Connection</span>
                        </div>
                        <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded">OPERATIONAL</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                        <div className="flex items-center gap-3">
                            <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-200"></span>
                            <span className="font-semibold text-slate-700">API Gateway</span>
                        </div>
                        <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded">OPERATIONAL</span>
                    </div>
                </div>
            </AnimatedCard>
        </div>
    );
}
