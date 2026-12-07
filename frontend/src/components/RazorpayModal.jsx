import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { fmtD, money } from '../utils/format';
import { downloadReceiptPDF } from '../utils/pdf';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function RazorpayModal({ plan, gym, session, onClose, onPaid, onToast }) {
  const [name, setName] = useState(session?.name || '');
  const [phone, setPhone] = useState(session?.phone || '');
  const [method, setMethod] = useState('razorpay'); // 'razorpay' | 'upi'
  const [utr, setUtr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sandboxOrder, setSandboxOrder] = useState(null);
  const [sandboxMethod, setSandboxMethod] = useState('UPI / QR');
  const [result, setResult] = useState(null); // { status: 'PAID'|'FAILED'|'PENDING', payment }
  const [err, setErr] = useState('');

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!plan) return null;

  async function startRazorpay(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const order = await api.createRazorpayOrder({
        planId: plan.id,
        name: name.trim(),
        phone: phone.trim(),
      });

      if (order.mode === 'live') {
        const ok = await loadRazorpayScript();
        if (!ok || !window.Razorpay) {
          throw new Error('Could not load Razorpay Checkout script');
        }
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amountPaise,
          currency: 'INR',
          name: order.gymName || gym?.name || 'Iron Temple Fitness',
          description: `${order.planName} (${order.months} month${order.months > 1 ? 's' : ''})`,
          order_id: order.orderId,
          prefill: { name: order.customerName, contact: order.customerPhone },
          theme: { color: '#e5262f' },
          handler: async (resp) => {
            try {
              const verified = await api.verifyRazorpayOrder({
                orderId: resp.razorpay_order_id,
                paymentId: resp.razorpay_payment_id,
                signature: resp.razorpay_signature,
              });
              setResult({ status: 'PAID', payment: verified });
              onToast('Payment verified and recorded');
              if (onPaid) await onPaid();
            } catch (verr) {
              setResult({ status: 'FAILED', message: verr.message });
            }
          },
        });
        rzp.on('payment.failed', async (resp) => {
          const reason = resp?.error?.description || 'Payment cancelled or failed';
          const failed = await api.failRazorpayOrder({ orderId: order.orderId, reason }).catch(() => null);
          setResult({ status: 'FAILED', payment: failed, message: reason });
        });
        rzp.open();
      } else {
        setSandboxOrder(order);
      }
    } catch (e2) {
      setErr(e2.message || 'Unable to start Razorpay checkout');
    } finally {
      setBusy(false);
    }
  }

  async function completeSandbox(success) {
    if (!sandboxOrder) return;
    setBusy(true);
    setErr('');
    try {
      if (success) {
        const verified = await api.verifyRazorpayOrder({
          orderId: sandboxOrder.orderId,
          paymentId: sandboxOrder.sandboxPaymentId,
          signature: sandboxOrder.sandboxSignature,
        });
        setResult({ status: 'PAID', payment: verified });
        setSandboxOrder(null);
        onToast('Razorpay payment completed');
        if (onPaid) await onPaid();
      } else {
        const failed = await api.failRazorpayOrder({
          orderId: sandboxOrder.orderId,
          reason: `Simulated ${sandboxMethod} failure`,
        });
        setResult({ status: 'FAILED', payment: failed, message: 'Transaction declined in test checkout' });
        setSandboxOrder(null);
        if (onPaid) await onPaid();
      }
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitManualUpi(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const p = await api.submitManualUpi({
        planId: plan.id,
        name: name.trim(),
        phone: phone.trim(),
        utr: utr.trim(),
      });
      setResult({ status: 'PENDING', payment: p });
      onToast('UTR submitted for owner verification');
      if (onPaid) await onPaid();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Plan Checkout"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[480px] rounded-2xl border border-gym-line bg-gym-surface p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-gym-line pb-3">
          <div>
            <span className="eyebrow">Plan Checkout</span>
            <h3 className="font-display text-2xl font-black uppercase">{plan.name}</h3>
            <div className="text-sm text-gym-muted">
              {money(plan.price)} INR · {plan.months} month{plan.months > 1 ? 's' : ''}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="grid h-9 w-9 place-items-center rounded-lg border border-gym-line bg-gym-surface2 text-xl text-gym-ink"
          >
            &times;
          </button>
        </div>

        {result ? (
          <div className="mt-4 flex flex-col gap-3">
            <div
              className={`rounded-xl border p-4 ${
                result.status === 'PAID'
                  ? 'border-[#4fd18b]/50 bg-[#12301f]'
                  : result.status === 'PENDING'
                    ? 'border-[#f3b54a]/50 bg-[#35280f]'
                    : 'border-[#ff7b72]/50 bg-[#3a1715]'
              }`}
            >
              <div className="font-display text-lg font-black uppercase">
                {result.status === 'PAID'
                  ? 'Payment Successful'
                  : result.status === 'PENDING'
                    ? 'Verification Pending'
                    : 'Payment Failed'}
              </div>
              {result.message && <p className="mt-1 text-sm text-gym-ink/90">{result.message}</p>}
              {result.payment && (
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
                  <dt className="text-gym-muted">Amount</dt>
                  <dd className="font-mono font-semibold">{money(result.payment.amount)} INR</dd>
                  {result.payment.orderId && (
                    <>
                      <dt className="text-gym-muted">Order ID</dt>
                      <dd className="font-mono">{result.payment.orderId}</dd>
                    </>
                  )}
                  {result.payment.gatewayPaymentId && (
                    <>
                      <dt className="text-gym-muted">Payment ID</dt>
                      <dd className="font-mono">{result.payment.gatewayPaymentId}</dd>
                    </>
                  )}
                  {result.payment.utr && (
                    <>
                      <dt className="text-gym-muted">UTR Ref</dt>
                      <dd className="font-mono">{result.payment.utr}</dd>
                    </>
                  )}
                  {result.payment.validTill && (
                    <>
                      <dt className="text-gym-muted">Valid Until</dt>
                      <dd>{fmtD(result.payment.validTill)}</dd>
                    </>
                  )}
                </dl>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {result.status === 'PAID' && result.payment && (
                <button
                  type="button"
                  onClick={() => downloadReceiptPDF(result.payment, gym, [])}
                  className="btn-3d small"
                >
                  Download PDF Receipt
                </button>
              )}
              <button type="button" onClick={onClose} className="btn-3d soft small">
                Done
              </button>
            </div>
          </div>
        ) : sandboxOrder ? (
          <div className="mt-4 flex flex-col gap-3">
            <div className="rounded-xl border border-[#2f6bd0]/40 bg-[#16305f]/30 p-3.5 text-sm">
              <div className="flex items-center justify-between">
                <strong className="font-display uppercase tracking-wider text-white">Razorpay Test Checkout</strong>
                <span className="font-mono text-xs text-gym-muted">{sandboxOrder.orderId}</span>
              </div>
              <div className="mt-1 text-xs text-gym-muted">
                Paying {money(sandboxOrder.amountInr)} INR for {sandboxOrder.planName}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {['UPI / QR', 'Card', 'Netbanking', 'Wallet'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSandboxMethod(m)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                    sandboxMethod === m
                      ? 'border-[var(--accent)] bg-[var(--accent)]/20 text-white'
                      : 'border-gym-line bg-gym-surface2 text-gym-muted'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            {err && <p className="text-sm font-semibold text-[#ff7b72]" role="alert">{err}</p>}
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" disabled={busy} onClick={() => completeSandbox(true)} className="btn-3d flex-1">
                {busy ? 'Processing…' : `Pay ${money(sandboxOrder.amountInr)} (${sandboxMethod})`}
              </button>
              <button type="button" disabled={busy} onClick={() => completeSandbox(false)} className="btn-3d danger small">
                Simulate Fail
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-gym-line bg-gym-bg2 p-1">
              <button
                type="button"
                onClick={() => setMethod('razorpay')}
                className={`rounded-lg py-2 font-display text-xs font-extrabold uppercase tracking-wider ${
                  method === 'razorpay' ? 'bg-[var(--accent)] text-white' : 'text-gym-muted'
                }`}
              >
                Razorpay (UPI / Card)
              </button>
              <button
                type="button"
                onClick={() => setMethod('upi')}
                className={`rounded-lg py-2 font-display text-xs font-extrabold uppercase tracking-wider ${
                  method === 'upi' ? 'bg-[var(--accent)] text-white' : 'text-gym-muted'
                }`}
              >
                Manual UPI / UTR
              </button>
            </div>

            <form onSubmit={method === 'razorpay' ? startRazorpay : submitManualUpi} className="flex flex-col gap-3">
              {!session && (
                <>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-gym-muted">
                    Full Name
                    <input required maxLength={60} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className="input-gym" />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-gym-muted">
                    Mobile Number
                    <input required inputMode="tel" maxLength={15} placeholder="10-digit mobile" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-gym" />
                  </label>
                </>
              )}

              {method === 'upi' && (
                <>
                  {gym?.upiId && (
                    <div className="rounded-xl border border-gym-line bg-gym-bg2 p-3 text-xs">
                      Pay <strong>{money(plan.price)}</strong> to UPI ID: <span className="font-mono font-semibold text-white">{gym.upiId}</span>
                    </div>
                  )}
                  <label className="flex flex-col gap-1 text-xs font-semibold text-gym-muted">
                    UPI Reference / UTR Number
                    <input required minLength={6} maxLength={30} inputMode="numeric" placeholder="12-digit UTR number" value={utr} onChange={(e) => setUtr(e.target.value)} className="input-gym" />
                  </label>
                </>
              )}

              {err && <p className="text-sm font-semibold text-[#ff7b72]" role="alert">{err}</p>}

              <button type="submit" disabled={busy} className="btn-3d">
                {busy
                  ? 'Please wait…'
                  : method === 'razorpay'
                    ? `Pay ${money(plan.price)} via Razorpay`
                    : `Submit UTR (${money(plan.price)})`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
