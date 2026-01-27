import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import QRCode from "react-qr-code";
import { AnimatedCard, AnimatedButton } from '../components/UI';
import { Download, Printer, CheckCircle, Ticket } from 'lucide-react';

export default function TicketView() {
    const { bookingId } = useParams();
    const { api } = useAuth();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await api.get(`/bookings/${bookingId}`);
                setBooking(res.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [bookingId, api]);

    if (loading) return <div className="text-center py-20 text-slate-400">Loading Tickets...</div>;
    if (!booking) return <div className="text-center py-20 text-slate-400">Receipt not found</div>;

    return (
        <div className="container mx-auto p-6 md:p-12">
            <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full text-green-600 mb-4">
                    <CheckCircle size={32} />
                </div>
                <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Booking Confirmed!</h1>
                <p className="text-slate-500">Thank you for your purchase. Your tickets are ready.</p>
                <div className="mt-4 font-mono text-sm bg-slate-100 inline-block px-4 py-2 rounded text-slate-600">
                    Order #{booking.booking_id}
                </div>
            </div>

            <div className="grid gap-8 max-w-3xl mx-auto">
                {booking.tickets.map(ticket => (
                    <AnimatedCard key={ticket.e_ticket_id} className="bg-white border border-slate-200 overflow-hidden relative">
                        {/* Ticket Stub Design */}
                        <div className="flex flex-col md:flex-row">
                            <div className="flex-1 p-8 border-b md:border-b-0 md:border-r border-dashed border-slate-300 relative">
                                {/* Decorative Circles for cutout effect */}
                                <div className="absolute -left-3 top-1/2 w-6 h-6 bg-slate-50 rounded-full transform -translate-y-1/2 hidden md:block" />
                                <div className="absolute -right-3 top-1/2 w-6 h-6 bg-slate-50 rounded-full transform -translate-y-1/2 hidden md:block" />

                                <div className="flex items-center gap-2 text-indigo-600 font-bold tracking-wide uppercase text-sm mb-4">
                                    <Ticket size={16} /> StarEvents Official Ticket
                                </div>
                                <h2 className="text-2xl font-black text-slate-900 mb-2">{booking.event_title || "Event Ticket"}</h2>
                                <p className="text-slate-500 mb-6">{new Date(booking.event_date).toLocaleString()} • {ticket.type_name}</p>

                                <div className="flex gap-2">
                                    <span className={`px-3 py-1 rounded text-xs font-bold uppercase ${ticket.status === 'VALID' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {ticket.status}
                                    </span>
                                </div>
                                <div className="mt-6 text-xs text-slate-400 font-mono">
                                    ID: {ticket.ticket_unique_code}
                                </div>
                            </div>

                            <div className="w-full md:w-64 bg-slate-50 p-8 flex flex-col items-center justify-center border-l border-dashed border-slate-300">
                                <QRCode value={ticket.ticket_unique_code} size={120} className="mb-4" />
                                <span className="text-xs text-slate-500 font-medium text-center">Scan at entry</span>
                            </div>
                        </div>
                    </AnimatedCard>
                ))}
            </div>

            <div className="text-center mt-12 flex justify-center gap-4">
                <AnimatedButton onClick={() => window.print()} className="bg-slate-900 text-white px-6 py-3 rounded-xl hover:bg-slate-800 flex items-center gap-2 font-medium">
                    <Printer size={18} /> Print Tickets
                </AnimatedButton>
                <AnimatedButton className="bg-white text-slate-700 border border-slate-200 px-6 py-3 rounded-xl hover:bg-slate-50 flex items-center gap-2 font-medium">
                    <Download size={18} /> Download PDF
                </AnimatedButton>
            </div>
        </div>
    );
}
