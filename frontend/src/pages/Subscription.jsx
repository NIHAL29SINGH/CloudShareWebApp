import DashboardLayout from "../layout/DashboardLayout.jsx";
import {useContext, useEffect, useRef, useState} from "react";
import {useAuth, useUser} from "@clerk/clerk-react";
import {UserCreditsContext} from "../context/UserCreditsContext.jsx";
import { apiClient } from "../util/apiClient.js";
import {apiEndpoints} from "../util/apiEndpoints.js";
import {AlertCircle, Check, CreditCard, Loader2, Sparkles, Zap} from "lucide-react";

const Subscription = () => {
    const [processingPayment, setProcessingPayment] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [razorpayLoaded, setRazorpayLoaded] = useState(false);

    const {getToken} = useAuth();
    const razorpayScriptRef = useRef(null);
    const {credits, setCredits, fetchUserCredits} = useContext(UserCreditsContext);

    const {user} = useUser();

    // Plans configuration
    const plans = [
        {
            id: "premium",
            name: "Premium",
            credits: 500,
            price: 500,
            features: [
                "Upload up to 500 files",
                "Access to all basic features",
                "Priority support"
            ],
            recommended: false
        },
        {
            id: "ultimate",
            name: "Ultimate",
            credits: 5000,
            price: 2500,
            features: [
                "Upload up to 5000 files",
                "Access to all premium features",
                "Priority support",
                "Advanced analytics"
            ],
            recommended: true
        }
    ];

    // Load Razorpay script
    useEffect(() => {
        if (!window.Razorpay) {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            script.onload = () => {
                console.log('Razorpay script loaded successfully');
                setRazorpayLoaded(true);
            };
            script.onerror = () => {
                console.error('Failed to load Razorpay script');
                setMessage('Payment gateway failed to load. Please refresh the page and try again.');
                setMessageType('error');
            };
            document.body.appendChild(script);
            razorpayScriptRef.current = script;
        } else {
            setRazorpayLoaded(true);
        }

        return () => {
            // Cleanup script on component unmount
            if (razorpayScriptRef.current) {
                document.body.removeChild(razorpayScriptRef.current);
            }
        };
    }, []);

    // Fetch user credits on component mount
    useEffect(() => {
        const fetchUserCredits = async () => {
            try {
                const token = await getToken();
                const response = await apiClient.get(apiEndpoints.GET_CREDITS, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                setCredits(prev =>
                    Number.isFinite(response.data?.credits) ? response.data.credits : prev
                );
            } catch (error) {
                console.error("Error fetching user credits:", error);
                setMessage("Failed to load your current credits. Please try again later.");
                setMessageType("error");
            }
        };

        fetchUserCredits();
    }, [getToken, setCredits]);

    const handlePurchase = async (plan) => {
        if (!razorpayLoaded) {
            setMessage('Payment gateway is still loading. Please wait a moment and try again.');
            setMessageType('error');
            return;
        }

        setProcessingPayment(true);
        setMessage('');

        try {
            const token = await getToken();
            const response = await apiClient.post(apiEndpoints.CREATE_ORDER, {
                planId: plan.id,
                amount: plan.price * 100, // Razorpay expects amount in paise
                currency: "INR",
                credits: plan.credits
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY,
                amount: plan.price * 100,
                currency: "INR",
                name: "CloudShare",
                description: `Purchase ${plan.credits} credits`,
                order_id: response.data.orderId,
                handler: async function (response) {
                    try {
                        const verifyResponse = await apiClient.post(apiEndpoints.VERIFY_PAYMENT, {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            planId: plan.id
                        }, {
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        });

                        if (verifyResponse.data.success) {
                            // Update credits immediately with the value from the response
                            if (verifyResponse.data.credits) {
                                console.log('Updating credits to:', verifyResponse.data.credits);
                                setCredits(verifyResponse.data.credits);
                            } else {
                                // If credits not in response, fetch the latest credits from the server
                                console.log('Credits not in response, fetching latest credits');
                                await fetchUserCredits();
                            }

                            setMessage(`Payment successful! ${plan.name} plan activated.`);
                            setMessageType("success");
                        } else {
                            setMessage("Payment verification failed. Please contact support.");
                            setMessageType("error");
                        }
                    } catch (error) {
                        console.error("Payment verification error:", error);
                        setMessage("Payment verification failed. Please contact support.");
                        setMessageType("error");
                    }
                },
                prefill: {
                    name: user.fullName,
                    email: user?.primaryEmailAddress?.emailAddress || ""
                },
                theme: {
                    color: "#3B82F6"
                }
            };
            if (window.Razorpay) {
                const razorpay = new window.Razorpay(options);
                razorpay.open();
            } else {
                throw new Error('Razorpay SDK not loaded');
            }
        }catch(error) {
            console.error("Payment initiation error:", error);
            setMessage("Failed to initiate payment. Please try again later.");
            setMessageType("error");
        }finally {
            setProcessingPayment(false);
        }
    }

    return (
        <DashboardLayout activeMenu="Subscription">
            <div className="mx-auto max-w-[1180px] space-y-8">
                <div className="max-w-2xl">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-600">More room to grow</p>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Plans for your next big idea</h1>
                    <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">Choose a credit pack that fits the way you work. Your files stay yours, always.</p>
                </div>

                {message && (
                    <div role="status" className={`flex items-center gap-3 rounded-2xl border p-4 ${
                        messageType === 'error' ? 'bg-red-50 text-red-700' :
                            messageType === 'success' ? 'bg-green-50 text-green-700' :
                                'bg-blue-50 text-blue-700'
                    }`}>
                        {messageType === 'error' && <AlertCircle size={20} />}
                        {message}
                    </div>
                )}

                <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#211d4d] via-[#34296e] to-[#5846b3] p-6 text-white shadow-xl shadow-indigo-950/10 sm:flex sm:items-center sm:justify-between sm:p-8">
                    <div className="pointer-events-none absolute -right-10 -top-20 -z-10 h-64 w-64 rounded-full bg-violet-300/20 blur-3xl" />
                    <div className="flex items-start gap-4">
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/10"><CreditCard size={22} /></span>
                        <div>
                            <p className="text-sm font-semibold text-violet-100">Your available balance</p>
                            <p className="mt-1 text-3xl font-bold tracking-tight">{credits} <span className="text-base font-medium text-indigo-100/70">credits</span></p>
                            <p className="mt-2 text-sm text-indigo-100/70">Each credit lets you upload one file.</p>
                        </div>
                    </div>
                    <div className="mt-5 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-xs font-medium text-indigo-50 sm:mt-0">
                        <Zap size={16} className="text-amber-300" /> Credits never expire
                    </div>
                </section>

                <section>
                    <div className="mb-5">
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">Pick your credit pack</h2>
                        <p className="mt-1 text-sm text-slate-500">Secure checkout powered by Razorpay.</p>
                    </div>
                    <div className="grid gap-5 lg:grid-cols-2">
                    {plans.map((plan) => (
                        <div
                            key={plan.id}
                            className={`plan-card interactive-card relative overflow-hidden rounded-[26px] border p-6 sm:p-8 ${
                                plan.recommended
                                    ? 'is-recommended border-violet-200 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/80 shadow-lg shadow-violet-900/5'
                                    : 'surface-card'
                            }`}
                        >
                            {plan.recommended && (
                                <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-lg shadow-violet-600/20">
                                    <Sparkles size={12} /> Best value
                                </span>
                            )}
                            <div className={`mb-5 grid h-12 w-12 place-items-center rounded-2xl ${plan.recommended ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                                <CreditCard size={21} />
                            </div>
                            <div className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                                {plan.recommended ? "For power users" : "Great to get started"}
                            </div>
                            <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{plan.name}</h3>
                            <div className="mb-6 mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                <span className="text-4xl font-bold tracking-tight text-slate-950">Rs.{plan.price.toLocaleString("en-IN")}</span>
                                <span className="text-sm text-slate-500">one-time · {plan.credits.toLocaleString("en-IN")} credits</span>
                            </div>

                            <ul className="mb-8 space-y-3">
                                {plan.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-3 text-sm text-slate-600">
                                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Check size={13} strokeWidth={3} /></span>
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <button
                                onClick={() => handlePurchase(plan)}
                                disabled={processingPayment}
                                className={`soft-button flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50 ${
                                    plan.recommended
                                        ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20 hover:-translate-y-0.5 hover:bg-violet-700'
                                        : 'border border-slate-200 bg-white text-slate-800 hover:-translate-y-0.5 hover:border-violet-200 hover:bg-violet-50'
                                }`}
                            >
                                {processingPayment ? (
                                    <><Loader2 size={17} className="animate-spin" /> Processing securely…</>
                                ) : (
                                    <><span>Choose {plan.name}</span><Zap size={16} /></>
                                )}
                            </button>
                        </div>
                    ))}
                    </div>
                </section>

                <div className="surface-card flex items-start gap-4 p-5 sm:p-6">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700"><CreditCard size={18} /></span>
                    <div>
                        <h3 className="font-bold text-slate-900">How credits work</h3>
                        <p className="mt-1 text-sm leading-6 text-slate-500">
                            Each file upload consumes 1 credit. New users start with 5 free credits. Credits never expire and can be used at any time.
                        </p>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    )
}

export default Subscription;
