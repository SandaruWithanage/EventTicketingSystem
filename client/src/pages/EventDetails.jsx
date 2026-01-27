import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { AnimatedCard, AnimatedButton } from '../components/UI';
import { Calendar, MapPin, Ticket, ShieldCheck, Clock } from 'lucide-react';
import { toast } from 'react-toastify';

export default function EventDetails() {
    const { id } = useParams();
    const { user, api } = useAuth();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [ticketTypes, setTicketTypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selection, setSelection] = useState({});

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [eventRes, ticketsRes] = await Promise.all([
                    axios.get(`http://localhost:3000/api/events/${id}`),
                    axios.get(`http://localhost:3000/api/events/${id}/tickets`)
                ]);
                setEvent(eventRes.data);
                setTicketTypes(ticketsRes.data);
            } catch (error) {
                console.error(error);
                toast.error('Could not load event details');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleQuantityChange = (typeId, qty) => {
        setSelection(prev => ({
            ...prev,
            [typeId]: parseInt(qty) || 0
        }));
    };

    const handleBooking = async () => {
        if (!user) {
            toast.warn('Please login to book tickets.');
            navigate('/login');
            return;
        }

        const items = Object.entries(selection)
            .filter(([_, qty]) => qty > 0)
            .map(([typeId, qty]) => ({ ticketTypeId: parseInt(typeId), quantity: qty }));

        if (items.length === 0) {
            toast.error('Please select at least one ticket.');
            return;
        }

        try {
            const res = await api.post('/bookings', { eventId: id, items });
            toast.success('Booking Initiated!');
            navigate(`/checkout/${res.data.bookingId}`);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Booking failed');
        }
    };

    if (loading) return <div className="text-center py-20 text-slate-400">Loading details...</div>;
    if (!event) return <div className="text-center py-20 text-slate-400">Event not found.</div>;

    const totalTickets = Object.values(selection).reduce((a, b) => a + b, 0);
    const totalPrice = Object.entries(selection).reduce((acc, [typeId, qty]) => {
        const type = ticketTypes.find(t => t.ticket_type_id === parseInt(typeId));
        return acc + (type ? type.price * qty : 0);
    }, 0);

    return (
        <div className="container mx-auto p-6 md:p-12">
            {/* Hero Section */}
            <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-2xl mb-10 min-h-[400px] flex items-end">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-90 z-10" />
                <div className="absolute inset-0 bg-indigo-900/30 mix-blend-multiply z-0" />

                <div className="relative z-20 p-8 md:p-12 w-full">
                    <span className="inline-block bg-indigo-600 text-white text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider mb-4">
                        {event.category}
                    </span>
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight">{event.title}</h1>
                    <div className="flex flex-wrap gap-6 text-slate-300 text-lg">
                        <div className="flex items-center gap-2">
                            <Calendar className="text-indigo-400" /> {new Date(event.event_date).toLocaleString()}
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="text-indigo-400" /> {event.venue_name}, {event.location}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Details Column */}
                <div className="lg:col-span-2 space-y-8">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">About the Event</h2>
                        <p className="text-slate-600 leading-relaxed text-lg">
                            Experience {event.title} live at {event.venue_name}. Join us for an unforgettable event featuring top-tier performances and networking opportunities. Don't miss out on what promises to be a highlight of the year.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">Select Tickets</h2>
                        <div className="space-y-4">
                            {ticketTypes.map(type => (
                                <AnimatedCard key={type.ticket_type_id} className="flex justify-between items-center p-6 border border-slate-100 hover:border-indigo-200 transition-colors">
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-bold text-xl text-slate-800">{type.type_name}</h3>
                                            <span className="text-sm bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                                                {type.quantity_available} left
                                            </span>
                                        </div>
                                        <p className="text-indigo-600 font-bold text-lg mt-1">${type.price}</p>
                                        <div className="flex items-center gap-1 text-xs text-green-600 mt-2">
                                            <ShieldCheck size={12} /> Refundable up to 24h
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-xl">
                                        <button
                                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white text-slate-600 hover:bg-slate-200 transition"
                                            onClick={() => handleQuantityChange(type.ticket_type_id, Math.max(0, (selection[type.ticket_type_id] || 0) - 1))}
                                        >
                                            -
                                        </button>
                                        <span className="font-bold w-4 text-center">{selection[type.ticket_type_id] || 0}</span>
                                        <button
                                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition"
                                            onClick={() => handleQuantityChange(type.ticket_type_id, Math.min(10, (selection[type.ticket_type_id] || 0) + 1))}
                                        >
                                            +
                                        </button>
                                    </div>
                                </AnimatedCard>
                            ))}
                            {ticketTypes.length === 0 && <p className="text-slate-500 italic">No tickets currently on sale.</p>}
                        </div>
                    </div>
                </div>

                {/* Booking Summary Sidebar */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24">
                        <AnimatedCard className="p-6 border border-slate-100 shadow-xl">
                            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <Clock size={20} className="text-indigo-600" /> Booking Summary
                            </h3>

                            <div className="space-y-4 mb-6">
                                {Object.entries(selection).map(([typeId, qty]) => {
                                    if (qty === 0) return null;
                                    const type = ticketTypes.find(t => t.ticket_type_id === parseInt(typeId));
                                    if (!type) return null;
                                    return (
                                        <div key={typeId} className="flex justify-between text-sm">
                                            <span className="text-slate-600">{qty}x {type.type_name}</span>
                                            <span className="font-medium">${(type.price * qty).toFixed(2)}</span>
                                        </div>
                                    );
                                })}
                                {totalTickets === 0 && <p className="text-slate-400 text-sm text-center py-4">Select tickets to proceed</p>}
                            </div>

                            <div className="border-t border-slate-100 pt-4 mb-6 flex justify-between items-center">
                                <span className="font-bold text-slate-800">Total</span>
                                <span className="text-2xl font-extrabold text-indigo-600">${totalPrice.toFixed(2)}</span>
                            </div>

                            <AnimatedButton
                                onClick={handleBooking}
                                className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all ${totalTickets > 0 ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                                disabled={totalTickets === 0}
                            >
                                Book Now
                            </AnimatedButton>

                            <p className="text-xs text-center text-slate-400 mt-4">
                                Secure checkout powered by Stripe-Mock
                            </p>
                        </AnimatedCard>
                    </div>
                </div>
            </div>
        </div>
    );
}
