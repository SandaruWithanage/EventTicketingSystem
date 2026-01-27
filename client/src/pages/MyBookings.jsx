import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { AnimatedCard, AnimatedButton } from '../components/UI';
import { Calendar, Tag, ChevronRight, Clock } from 'lucide-react';

export default function MyBookings() {
    const { api } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const res = await api.get('/bookings/my');
                setBookings(res.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, [api]);

    if (loading) return <div className="text-center py-20 text-slate-400">Loading History...</div>;

    return (
        <div className="container mx-auto p-6 md:p-12">
            <h1 className="text-3xl font-extrabold mb-8 text-slate-900">My Booking History</h1>

            <div className="space-y-6">
                {bookings.map((booking, idx) => (
                    <AnimatedCard key={booking.booking_id} delay={idx * 0.05} className="bg-white border border-slate-100 hover:border-indigo-200 transition-all p-6 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-slate-800 mb-2">{booking.event_title}</h3>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-3">
                                <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(booking.event_date).toLocaleString()}</span>
                                <span className="flex items-center gap-1"><Tag size={14} /> ID: #{booking.booking_id}</span>
                            </div>
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {booking.status === 'CONFIRMED' ? 'Confirmed' : 'Payment Pending'}
                            </span>
                        </div>

                        <div className="flex items-center gap-6">
                            <div className="text-right">
                                <p className="text-xs text-slate-400 uppercase font-bold">Total</p>
                                <p className="text-xl font-bold text-slate-900">${booking.total_amount}</p>
                            </div>

                            {booking.status === 'CONFIRMED' ? (
                                <Link to={`/tickets/${booking.booking_id}`}>
                                    <AnimatedButton className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-100 font-medium flex items-center gap-2">
                                        View Tickets <ChevronRight size={16} />
                                    </AnimatedButton>
                                </Link>
                            ) : (
                                <Link to={`/checkout/${booking.booking_id}`}>
                                    <AnimatedButton className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2 shadow-lg shadow-blue-200">
                                        Pay Now <ChevronRight size={16} />
                                    </AnimatedButton>
                                </Link>
                            )}
                        </div>
                    </AnimatedCard>
                ))}

                {bookings.length === 0 && (
                    <div className="text-center py-20 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                        <div className="inline-flex p-4 bg-slate-100 rounded-full text-slate-400 mb-4">
                            <Clock size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">No bookings yet</h3>
                        <p className="text-slate-500 mb-6">You haven't booked any events yet.</p>
                        <Link to="/" className="text-indigo-600 font-bold hover:underline">Browse Events</Link>
                    </div>
                )}
            </div>
        </div>
    );
}
