import React, { useEffect, useState } from 'react'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react'
import UpiQrSection from './UpiQrSection'

const money = n => '₹' + Number(n).toLocaleString('en-IN')

const BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra',
]

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

function detectBrand(digits) {
  if (/^4/.test(digits)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard'
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay'
  if (/^3[47]/.test(digits)) return 'Amex'
  return ''
}

function loadRazorpayScript() {
  return new Promise(resolve => {
    if (window.Razorpay) {
      resolve(true)
      return
    }
    const existing = document.getElementById('razorpay-checkout-js')
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true })
      existing.addEventListener('error', () => resolve(false), { once: true })
      return
    }
    const script = document.createElement('script')
    script.id = 'razorpay-checkout-js'
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function PaymentModal({
  books,
  paymentConfig,
  token,
  user,
  onClose,
  onPaymentSuccess,
  onOpenMyBooks,
}) {
  const [method, setMethod] = useState('card')
  const [cardName, setCardName] = useState(user?.name || '')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [upiId, setUpiId] = useState('')
  const [upiSubMode, setUpiSubMode] = useState('payqr')
  const [bank, setBank] = useState(BANKS[0])
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [pendingOrder, setPendingOrder] = useState(null)
  const [stripeUrl, setStripeUrl] = useState('')
  const [receipt, setReceipt] = useState(null)

  const provider = paymentConfig?.provider || 'sandbox'
  const subtotal = books.reduce((sum, b) => sum + Number(b.price), 0)
  const brand = detectBrand(cardNumber.replace(/\D/g, ''))

  useEffect(() => {
    setError('')
  }, [method])

  const createServerOrder = async (selectedMethod) => {
    const resp = await fetch('/api/payments/create-order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        bookIds: books.map(b => b.id),
        method: selectedMethod,
      }),
    })
    const data = await resp.json().catch(() => ({}))
    if (!resp.ok) throw new Error(data.error || 'Could not start checkout.')
    return data
  }

  const verifyOrder = async (payload) => {
    const resp = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    })
    const data = await resp.json().catch(() => ({}))
    if (!resp.ok) throw new Error(data.error || 'Payment verification failed.')
    return data
  }

  const handleFillTestCard = () => {
    setCardName(user?.name || 'Litgrid Reader')
    setCardNumber('4242 4242 4242 4242')
    setExpiry('12/29')
    setCvv('424')
    setError('')
  }

  const handleSandboxSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setProcessing(true)
    try {
      let order = pendingOrder
      if (!order) {
        const created = await createServerOrder(method)
        order = created.order
        setPendingOrder(order)
      }
      const verified = await verifyOrder({
        orderId: order.id,
        method,
        cardName,
        cardNumber,
        expiry,
        cvv,
        upiId,
        viaQr: method === 'upi' && upiSubMode === 'payqr',
        bank,
      })
      setReceipt(verified.order)
      onPaymentSuccess(verified)
    } catch (err) {
      setError(err?.message || 'Payment could not be completed.')
    } finally {
      setProcessing(false)
    }
  }

  const handleStripeCheckout = async () => {
    setError('')
    setProcessing(true)
    try {
      const created = await createServerOrder('stripe')
      setPendingOrder(created.order)
      setStripeUrl(created.checkoutUrl || '')
    } catch (err) {
      setError(err?.message || 'Could not initialize Stripe checkout.')
    } finally {
      setProcessing(false)
    }
  }

  const handleStripeVerify = async () => {
    if (!pendingOrder) return
    setError('')
    setProcessing(true)
    try {
      const verified = await verifyOrder({
        orderId: pendingOrder.id,
        sessionId: pendingOrder.providerOrderId,
      })
      setReceipt(verified.order)
      onPaymentSuccess(verified)
    } catch (err) {
      setError(err?.message || 'Payment not confirmed yet. Complete checkout in Stripe first.')
    } finally {
      setProcessing(false)
    }
  }

  const handleRazorpayCheckout = async () => {
    setError('')
    setProcessing(true)
    try {
      const loaded = await loadRazorpayScript()
      if (!loaded) throw new Error('Could not load Razorpay checkout script.')
      const created = await createServerOrder('razorpay')
      setPendingOrder(created.order)

      const options = {
        key: created.razorpay.keyId,
        amount: created.razorpay.amount,
        currency: created.razorpay.currency,
        name: 'Litgrid',
        description: `${books.length} digital edition${books.length === 1 ? '' : 's'}`,
        order_id: created.razorpay.orderId,
        prefill: {
          name: user?.name || user?.username || '',
          email: user?.email || '',
        },
        handler: async (response) => {
          setProcessing(true)
          try {
            const verified = await verifyOrder({
              orderId: created.order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            })
            setReceipt(verified.order)
            onPaymentSuccess(verified)
          } catch (err) {
            setError(err?.message || 'Payment verification failed.')
          } finally {
            setProcessing(false)
          }
        },
        modal: {
          ondismiss: () => setProcessing(false),
        },
      }
      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (resp) => {
        setError(resp?.error?.description || 'Payment failed in Razorpay.')
        setProcessing(false)
      })
      rzp.open()
    } catch (err) {
      setError(err?.message || 'Could not start Razorpay checkout.')
      setProcessing(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={receipt ? onOpenMyBooks : onClose}>
      <div className="payment-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <button
          className="modal-close icon-btn"
          onClick={receipt ? onOpenMyBooks : onClose}
          aria-label="Close payment modal"
        >
          <X size={18} />
        </button>

        {receipt ? (
          <div className="payment-receipt">
            <div className="receipt-icon">
              <CheckCircle2 size={38} />
            </div>
            <span className="eyebrow">PAYMENT CONFIRMED</span>
            <h2>Your books are unlocked.</h2>
            <p className="muted">
              Thank you, {user?.name || user?.username}. Your digital editions are now ready in My Books.
            </p>
            <div className="receipt-box">
              <div><span>Order ID</span><b>{receipt.id}</b></div>
              <div><span>Payment Ref</span><b>{receipt.paymentRef}</b></div>
              <div><span>Method</span><b>{receipt.summary}</b></div>
              <div className="receipt-total"><span>Total Paid</span><b>{money(receipt.totalInr)}</b></div>
            </div>
            <button className="primary-btn receipt-btn" onClick={onOpenMyBooks}>
              Open My Books <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div className="payment-grid">
            <div className="payment-summary">
              <span className="eyebrow">ORDER SUMMARY</span>
              <h2>Checkout</h2>
              <div className="summary-items">
                {books.map(book => (
                  <div className="summary-item" key={book.id}>
                    <div className="cover summary-cover">
                      <img src={book.cover} alt={`${book.title} cover`} />
                    </div>
                    <div>
                      <b>{book.title}</b>
                      <small>{book.author}</small>
                    </div>
                    <strong>{money(book.price)}</strong>
                  </div>
                ))}
              </div>
              <div className="summary-totals">
                <div><span>Subtotal</span><span>{money(subtotal)}</span></div>
                <div><span>Taxes</span><span>Included</span></div>
                <div className="summary-grand"><span>Total</span><b>{money(subtotal)}</b></div>
              </div>
              <div className="summary-security">
                <ShieldCheck size={15} />
                <span>Prices are verified on the server before payment.</span>
              </div>
            </div>

            <div className="payment-form-col">
              <div className="provider-head">
                <span className="eyebrow">
                  {provider === 'stripe'
                    ? 'STRIPE CHECKOUT'
                    : provider === 'razorpay'
                      ? 'RAZORPAY CHECKOUT'
                      : 'TEST CHECKOUT · NO REAL CHARGE'}
                </span>
                <span className="secure-tag"><Lock size={12} /> Encrypted</span>
              </div>

              {error && <div className="form-error" role="alert">{error}</div>}

              {provider === 'stripe' ? (
                <div className="gateway-panel">
                  <h3>Pay securely with Stripe</h3>
                  <p className="muted">
                    You will complete payment on Stripe&apos;s hosted checkout page and then confirm your order here.
                  </p>
                  {!stripeUrl ? (
                    <button
                      className="primary-btn pay-submit"
                      onClick={handleStripeCheckout}
                      disabled={processing}
                    >
                      {processing ? 'Preparing session...' : `Continue to Stripe · ${money(subtotal)}`}
                      {!processing && <ArrowRight size={15} />}
                    </button>
                  ) : (
                    <div className="stripe-steps">
                      <a
                        className="primary-btn pay-submit"
                        href={stripeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open Stripe Checkout <ExternalLink size={14} />
                      </a>
                      <button
                        className="outline-btn verify-btn"
                        onClick={handleStripeVerify}
                        disabled={processing}
                      >
                        {processing ? 'Verifying payment...' : 'I completed payment — verify order'}
                      </button>
                    </div>
                  )}
                </div>
              ) : provider === 'razorpay' ? (
                <div className="gateway-panel">
                  <h3>Pay with Razorpay</h3>
                  <p className="muted">
                    Supports UPI, cards, net banking, and wallets via Razorpay Checkout with server-side signature verification.
                  </p>
                  <button
                    className="primary-btn pay-submit"
                    onClick={handleRazorpayCheckout}
                    disabled={processing}
                  >
                    {processing ? 'Opening Razorpay...' : `Pay ${money(subtotal)} with Razorpay`}
                    {!processing && <ArrowRight size={15} />}
                  </button>
                </div>
              ) : (
                <>
                  <div className="sandbox-note">
                    Running in test checkout mode. Set <code>STRIPE_SECRET_KEY</code> or <code>RAZORPAY_KEY_ID</code> / <code>RAZORPAY_KEY_SECRET</code> in server secrets to accept live payments.
                  </div>

                  <div className="method-tabs" role="tablist">
                    <button
                      type="button"
                      className={method === 'card' ? 'selected' : ''}
                      onClick={() => setMethod('card')}
                    >
                      <CreditCard size={14} /> Card
                    </button>
                    <button
                      type="button"
                      className={method === 'upi' ? 'selected' : ''}
                      onClick={() => setMethod('upi')}
                    >
                      <Smartphone size={14} /> UPI
                    </button>
                    <button
                      type="button"
                      className={method === 'netbanking' ? 'selected' : ''}
                      onClick={() => setMethod('netbanking')}
                    >
                      <Building2 size={14} /> Net Banking
                    </button>
                  </div>

                  <form className="payment-form" onSubmit={handleSandboxSubmit} noValidate>
                    {method === 'card' && (
                      <>
                        <div className="test-helper">
                          <span>Card details are validated and only the last 4 digits are kept.</span>
                          <button type="button" className="text-btn" onClick={handleFillTestCard}>
                            Fill test card
                          </button>
                        </div>
                        <label className="field">
                          <span>Cardholder name</span>
                          <input
                            type="text"
                            placeholder="Name on card"
                            value={cardName}
                            onChange={e => setCardName(e.target.value)}
                            autoComplete="cc-name"
                            required
                          />
                        </label>
                        <label className="field">
                          <span>Card number {brand && <small className="brand-tag">{brand}</small>}</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="4242 4242 4242 4242"
                            value={cardNumber}
                            onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                            autoComplete="cc-number"
                            maxLength={19}
                            required
                          />
                        </label>
                        <div className="field-row">
                          <label className="field">
                            <span>Expiry</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              placeholder="MM/YY"
                              value={expiry}
                              onChange={e => setExpiry(formatExpiry(e.target.value))}
                              autoComplete="cc-exp"
                              maxLength={5}
                              required
                            />
                          </label>
                          <label className="field">
                            <span>CVV</span>
                            <input
                              type="password"
                              inputMode="numeric"
                              placeholder="•••"
                              value={cvv}
                              onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                              autoComplete="cc-csc"
                              maxLength={4}
                              required
                            />
                          </label>
                        </div>
                      </>
                    )}

                    {method === 'upi' && (
                      <UpiQrSection
                        amount={subtotal}
                        orderRef={pendingOrder?.id || 'Litgrid order'}
                        upiId={upiId}
                        onUpiChange={setUpiId}
                        onModeChange={setUpiSubMode}
                      />
                    )}

                    {method === 'netbanking' && (
                      <label className="field">
                        <span>Select your bank</span>
                        <select value={bank} onChange={e => setBank(e.target.value)}>
                          {BANKS.map(b => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </label>
                    )}

                    <button className="primary-btn pay-submit" type="submit" disabled={processing}>
                      {processing
                        ? 'Processing payment...'
                        : method === 'upi' && upiSubMode === 'payqr'
                          ? `I've paid — Confirm ${money(subtotal)}`
                          : `Pay ${money(subtotal)}`}
                      {!processing && <ArrowRight size={15} />}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
