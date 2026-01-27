import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { AnimatedCard, AnimatedButton } from './UI';
import { Calendar, MapPin, Search } from 'lucide-react';
import { motion } from 'framer-motion';

export default function EventList() {
    const { api } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ search: '', category: '', date: '' });

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams(filters).toString();
                const res = await api.get(`/events?${params}`);
                setEvents(res.data);
            } catch (error) {
                console.error("Error fetching events", error);
            } finally {
                setLoading(false);
            }
        };
        const timeout = setTimeout(fetchEvents, 300); // Debounce
        return () => clearTimeout(timeout);
    }, [api, filters]);

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    return (
        <div>
            {/* Search Bar - Floating Style */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-4 rounded-2xl shadow-lg mb-8 flex flex-col md:flex-row gap-4 border border-slate-100 max-w-4xl mx-auto"
            >
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input
                        type="text"
                        name="search"
                        placeholder="Search events, artists, venues..."
                        className="w-full pl-10 pr-4 py-2 border-none bg-slate-50 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={filters.search}
                        onChange={handleFilterChange}
                    />
                </div>
                <select
                    name="category"
                    className="p-2 border-none bg-slate-50 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700"
                    value={filters.category}
                    onChange={handleFilterChange}
                >
                    <option value="">All Categories</option>
                    <option value="Concert">Concert</option>
                    <option value="Conference">Conference</option>
                    <option value="Sports">Sports</option>
                    <option value="Theatre">Theatre</option>
                </select>
                <input
                    type="date"
                    name="date"
                    className="p-2 border-none bg-slate-50 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700"
                    value={filters.date}
                    onChange={handleFilterChange}
                />
            </motion.div>

            {loading ? (
                <div className="text-center py-20 text-slate-400">Loading events...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {events.map((event, index) => (
                        <AnimatedCard key={event.event_id} delay={index * 0.1}>
                            <div className="h-48 bg-gradient-to-br from-indigo-500 to-purple-600 relative">
                                <span className="absolute top-4 right-4 bg-white/90 backdrop-blur text-indigo-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                    {event.category}
                                </span>
                            </div>
                            <div className="p-6">
                                <h3 className="text-xl font-bold text-slate-800 mb-2 truncate">{event.title}</h3>

                                <div className="space-y-2 mb-6">
                                    <div className="flex items-center text-slate-500 text-sm">
                                        <Calendar size={16} className="mr-2 text-indigo-500" />
                                        {new Date(event.event_date).toLocaleString()}
                                    </div>
                                    <div className="flex items-center text-slate-500 text-sm">
                                        <MapPin size={16} className="mr-2 text-indigo-500" />
                                        {event.venue_name}, {event.location}
                                    </div>
                                </div>

                                <Link to={`/events/${event.event_id}`}>
                                    <AnimatedButton className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-indigo-600">
                                        View Details & Book
                                    </AnimatedButton>
                                </Link>
                            </div>
                        </AnimatedCard>
                    ))}
                    {events.length === 0 && <div className="col-span-full text-center py-12 text-slate-500">No events found matching your criteria.</div>}
                </div>
            )}
        </div>
    );
}
