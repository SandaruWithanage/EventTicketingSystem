import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AnimatedCard, AnimatedButton } from '../components/UI';
import { CreditCard, Calendar, Lock, CheckCircle, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Checkout() {
    const { bookingId } = useParams();
    const { api } = useAuth();
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        const fetchBooking = async () => {
            try {
                const res = await api.get(`/bookings/${bookingId}`);
                if (res.data.status === 'CONFIRMED') {
                    navigate(`/tickets/${bookingId}`);
                }
                setBooking(res.data);
            } catch (error) {
                console.error(error);
                toast.error('Error loading booking details');
            } finally {
                setLoading(false);
            }
        };
        fetchBooking();
    }, [bookingId, api, navigate]);

    const handlePayment = async (e) => {
        e.preventDefault();
        setProcessing(true);
        try {
            await api.post('/payments/pay', {
                bookingId,
                paymentDetails: { method: 'CREDIT_CARD' }
            });
            toast.success('Payment Successful!');
            navigate(`/tickets/${bookingId}`);
        } catch (error) {
            console.error(error);
            toast.error('Payment Failed. Please try again.');
            setProcessing(false);
        }
    };

    if (loading) return <div className="text-center py-20 text-slate-400">Loading Checkout...</div>;
    if (!booking) return <div className="text-center py-20 text-slate-400">Booking not found</div>;

    return (
        <div className="container mx-auto p-6 md:p-12">
            <h1 className="text-3xl font-extrabold text-slate-900 mb-8 text-center">Secure Checkout</h1>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Order Summary */}
                <AnimatedCard className="p-8 border border-slate-100 h-fit">
                    <h2 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
                        Booking Summary
                    </h2>
                    <div className="space-y-4 mb-6">
                        {booking.items.map(item => (
                            <div key={item.booking_item_id} className="flex justify-between items-center text-sm">
                                <div>
                                    <span className="font-semibold text-slate-700 block">{item.type_name}</span>
                                    <span className="text-slate-500">Qty: {item.quantity}</span>
                                </div>
                                <span className="font-medium text-slate-900">${(item.unit_price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                    <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                        <span className="font-bold text-slate-600">Total Amount</span>
                        <span className="text-2xl font-extrabold text-indigo-600">${booking.total_amount.toFixed(2)}</span>
                    </div>
                </AnimatedCard>

                {/* Payment Form */}
                <AnimatedCard className="p-8 border border-slate-100 bg-slate-50/50">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-slate-800">Payment Details</h2>
                        <div className="flex items-center gap-1 text-green-600 text-xs font-bold bg-green-100 px-2 py-1 rounded">
                            <Lock size={12} /> Encrypted
                        </div>
                    </div>

                    <form onSubmit={handlePayment} className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Card Number</label>
                            <div className="relative">
                                <CreditCard className="absolute left-3 top-3 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    value="4242 4242 4242 4242"
                                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl font-mono text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    readOnly
                                />
                                <div className="absolute right-3 top-3.5 flex gap-2">
                                    <div className="w-8 h-5 bg-slate-200 rounded"></div>
                                    <div className="w-8 h-5 bg-slate-200 rounded"></div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Expiry Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-3 text-slate-400" size={18} />
                                    <input
                                        type="text"
                                        value="12/25"
                                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl font-mono text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        readOnly
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">CVC / CWW</label>
                                <div className="relative">
                                    <ShieldCheck className="absolute left-3 top-3 text-slate-400" size={18} />
                                    <input
                                        type="text"
                                        value="123"
                                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl font-mono text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        readOnly
                                    />
                                </div>
                            </div>
                        </div>

                        <AnimatedButton
                            type="submit"
                            disabled={processing}
                            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all ${processing ? 'bg-slate-400 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200'}`}
                        >
                            {processing ? 'Processing Payment...' : (
                                <>
                                    Pay ${booking.total_amount.toFixed(2)} <CheckCircle size={18} />
                                </>
                            )}
                        </AnimatedButton>
                        <p className="text-xs text-center text-slate-400 mt-4">
                            This is a mock payment gateway. No real money will be charged.
                        </p>
                    </form>
                </AnimatedCard>
            </div>
        </div>
    );
}
