import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AnimatedCard, AnimatedButton } from '../components/UI';
import { RefreshCw, Plus, Edit2, Trash2, Tag, Calendar, MapPin, DollarSign, Users } from 'lucide-react';

export default function OrganizerDashboard() {
    const { user, api } = useAuth();
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [venues, setVenues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showVenueModal, setShowVenueModal] = useState(false);

    // Stats
    const [stats, setStats] = useState([]);

    // Form States
    const [newEvent, setNewEvent] = useState({ id: null, title: '', category: 'Concert', eventDate: '', venueId: '', status: 'PUBLISHED' });
    const [newVenue, setNewVenue] = useState({ venue_name: '', location: '', capacity: '' });
    const [showTicketModal, setShowTicketModal] = useState(false);
    const [selectedEventId, setSelectedEventId] = useState(null);
    const [newTicket, setNewTicket] = useState({ typeName: '', price: '', quantityAvailable: '' });

    useEffect(() => {
        if (!user || user.role !== 'ORGANIZER') {
            navigate('/');
            return;
        }
        fetchData();
    }, [user, navigate, api]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [eventsRes, venuesRes, statsRes] = await Promise.all([
                api.get('/events/my'),
                api.get('/venues'),
                api.get('/events/stats')
            ]);
            setEvents(eventsRes.data);
            setVenues(venuesRes.data);
            setStats(statsRes.data);
            if (venuesRes.data.length > 0) {
                setNewEvent(prev => ({ ...prev, venueId: venuesRes.data[0].venue_id }));
            }
        } catch (error) {
            console.error("Error fetching dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveEvent = async (e) => {
        e.preventDefault();
        try {
            if (newEvent.id) {
                await api.put(`/events/${newEvent.id}`, newEvent);
                toast.success('Event updated!');
            } else {
                const { id, ...createData } = newEvent;
                await api.post('/events', createData);
                toast.success('Event created!');
            }
            fetchData();
            setShowCreateModal(false);
        } catch (error) {
            console.error(error);
            toast.error('Failed to save event');
        }
    };

    const handleDeleteEvent = async (eventId) => {
        if (!confirm('Are you sure? This cannot be undone.')) return;
        try {
            await api.delete(`/events/${eventId}`);
            setEvents(events.filter(e => e.event_id !== eventId));
            toast.info('Event deleted');
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete event');
        }
    };

    const handleCreateTicket = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/events/${selectedEventId}/tickets`, {
                eventId: selectedEventId,
                typeName: newTicket.typeName,
                price: parseFloat(newTicket.price),
                quantityAvailable: parseInt(newTicket.quantityAvailable)
            });
            setShowTicketModal(false);
            setNewTicket({ typeName: '', price: '', quantityAvailable: '' });
            toast.success('Ticket type added!');
        } catch (error) {
            console.error(error);
            toast.error('Failed to add ticket type');
        }
    };

    // Helper to prep form
    const openEdit = (e) => {
        setNewEvent({ ...e, id: e.event_id, eventDate: new Date(e.event_date).toISOString().slice(0, 16), venueId: e.venue_id });
        setShowCreateModal(true);
    };

    const openCreate = () => {
        setNewEvent({ id: null, title: '', category: 'Concert', eventDate: '', venueId: venues[0]?.venue_id, status: 'PUBLISHED' });
        setShowCreateModal(true);
    }

    if (loading) return <div className="text-center py-20 text-slate-400">Loading Dashboard...</div>;

    // Calculate total stats
    const totalRev = stats.reduce((acc, curr) => acc + (curr.total_revenue || 0), 0);
    const totalSold = stats.reduce((acc, curr) => acc + (curr.total_tickets_sold || 0), 0);

    return (
        <div className="container mx-auto p-6 md:p-8">
            <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-10 gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-900">Organizer Dashboard</h1>
                    <p className="text-slate-500 mt-2">Manage your events and track performance.</p>
                </div>
                <div className="flex gap-3">
                    <AnimatedButton
                        onClick={() => setShowVenueModal(true)}
                        className="bg-white text-indigo-600 border border-indigo-200 px-6 py-3 rounded-xl hover:bg-indigo-50 flex items-center gap-2 font-bold"
                    >
                        <MapPin size={20} /> Add Venue
                    </AnimatedButton>
                    <AnimatedButton
                        onClick={openCreate}
                        className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 flex items-center gap-2 font-bold shadow-indigo-200"
                    >
                        <Plus size={20} /> Create New Event
                    </AnimatedButton>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <AnimatedCard className="p-6 border border-slate-100 bg-gradient-to-br from-indigo-50 to-white">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                            <DollarSign size={24} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Total Revenue</p>
                            <h3 className="text-2xl font-bold text-slate-800">${totalRev.toFixed(2)}</h3>
                        </div>
                    </div>
                </AnimatedCard>
                <AnimatedCard className="p-6 border border-slate-100 bg-gradient-to-br from-purple-50 to-white">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                            <Tag size={24} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Tickets Sold</p>
                            <h3 className="text-2xl font-bold text-slate-800">{totalSold}</h3>
                        </div>
                    </div>
                </AnimatedCard>
                <AnimatedCard className="p-6 border border-slate-100 bg-gradient-to-br from-emerald-50 to-white">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
                            <Calendar size={24} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Active Events</p>
                            <h3 className="text-2xl font-bold text-slate-800">{events.length}</h3>
                        </div>
                    </div>
                </AnimatedCard>
            </div>

            {/* Events List */}
            <h2 className="text-xl font-bold text-slate-800 mb-6">Your Events</h2>
            <div className="space-y-4">
                {events.map((event, idx) => (
                    <AnimatedCard key={event.event_id} delay={idx * 0.05} className="flex flex-col md:flex-row items-center p-6 border border-slate-100 hover:border-indigo-200 transition-colors">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-xl font-bold text-slate-900">{event.title}</h3>
                                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${event.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {event.status}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                                <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(event.event_date).toLocaleString()}</span>
                                <span className="flex items-center gap-1"><MapPin size={14} /> {event.venue_name}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 mt-4 md:mt-0">
                            <button
                                onClick={() => { setSelectedEventId(event.event_id); setShowTicketModal(true); }}
                                className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 font-medium text-sm flex items-center gap-2"
                            >
                                <Tag size={16} /> Add Tickets
                            </button>
                            <button
                                onClick={() => openEdit(event)}
                                className="p-2 text-slate-400 hover:text-indigo-600 transition"
                                title="Edit"
                            >
                                <Edit2 size={20} />
                            </button>
                            <button
                                onClick={() => handleDeleteEvent(event.event_id)}
                                className="p-2 text-slate-400 hover:text-red-600 transition"
                                title="Delete"
                            >
                                <Trash2 size={20} />
                            </button>
                        </div>
                    </AnimatedCard>
                ))}
                {events.length === 0 && <p className="text-center text-slate-500 py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">No events found. Create your first one!</p>}
            </div>

            {/* Modals placed relatively for simplicity, ideally portals */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <AnimatedCard className="w-full max-w-lg p-8 bg-white shadow-2xl">
                        <h3 className="text-2xl font-bold mb-6">{newEvent.id ? 'Edit Event' : 'Create Event'}</h3>
                        <form onSubmit={handleSaveEvent} className="space-y-4">
                            <input type="text" placeholder="Event Title" className="w-full p-3 border rounded-xl" value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} required />
                            <div className="grid grid-cols-2 gap-4">
                                <select className="p-3 border rounded-xl" value={newEvent.category} onChange={e => setNewEvent({ ...newEvent, category: e.target.value })}>
                                    <option>Concert</option><option>Conference</option><option>Sports</option><option>Theatre</option>
                                </select>
                                <input type="datetime-local" className="p-3 border rounded-xl" value={newEvent.eventDate} onChange={e => setNewEvent({ ...newEvent, eventDate: e.target.value })} required />
                            </div>
                            <select className="w-full p-3 border rounded-xl" value={newEvent.venueId} onChange={e => setNewEvent({ ...newEvent, venueId: e.target.value })}>
                                <option value="" disabled>Select Venue</option>
                                {venues.map(v => <option key={v.venue_id} value={v.venue_id}>{v.venue_name}</option>)}
                            </select>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="px-6 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">Save Event</button>
                            </div>
                        </form>
                    </AnimatedCard>
                </div>
            )}

            {showTicketModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <AnimatedCard className="w-full max-w-md p-8 bg-white shadow-2xl">
                        <h3 className="text-2xl font-bold mb-6">Add Ticket Type</h3>
                        <form onSubmit={handleCreateTicket} className="space-y-4">
                            <input type="text" placeholder="Ticket Name (e.g. VIP)" className="w-full p-3 border rounded-xl" value={newTicket.typeName} onChange={e => setNewTicket({ ...newTicket, typeName: e.target.value })} required />
                            <div className="grid grid-cols-2 gap-4">
                                <input type="number" placeholder="Price ($)" className="p-3 border rounded-xl" value={newTicket.price} onChange={e => setNewTicket({ ...newTicket, price: e.target.value })} required />
                                <input type="number" placeholder="Quantity" className="p-3 border rounded-xl" value={newTicket.quantityAvailable} onChange={e => setNewTicket({ ...newTicket, quantityAvailable: e.target.value })} required />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setShowTicketModal(false)} className="px-6 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">Add Ticket</button>
                            </div>
                        </form>
                    </AnimatedCard>
                </div>
            )}

            {showVenueModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <AnimatedCard className="w-full max-w-md p-8 bg-white shadow-2xl">
                        <h3 className="text-2xl font-bold mb-6">Add New Venue</h3>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            api.post('/venues', newVenue)
                                .then(res => {
                                    toast.success('Venue added!');
                                    setVenues([...venues, { ...newVenue, venue_id: res.data.venueId }]); // Optimistic update or refetch
                                    setShowVenueModal(false);
                                    setNewVenue({ venue_name: '', location: '', capacity: '' });
                                })
                                .catch(() => toast.error('Failed to add venue'));
                        }} className="space-y-4">
                            <input type="text" placeholder="Venue Name" className="w-full p-3 border rounded-xl" value={newVenue.venue_name} onChange={e => setNewVenue({ ...newVenue, venue_name: e.target.value })} required />
                            <input type="text" placeholder="Location (City, Address)" className="w-full p-3 border rounded-xl" value={newVenue.location} onChange={e => setNewVenue({ ...newVenue, location: e.target.value })} required />
                            <input type="number" placeholder="Capacity" className="w-full p-3 border rounded-xl" value={newVenue.capacity} onChange={e => setNewVenue({ ...newVenue, capacity: e.target.value })} required />

                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setShowVenueModal(false)} className="px-6 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">Add Venue</button>
                            </div>
                        </form>
                    </AnimatedCard>
                </div>
            )}
        </div>
    );
}
