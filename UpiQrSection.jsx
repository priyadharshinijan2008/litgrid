import React, { useCallback, useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import jsQR from 'jsqr'
import {
  Camera,
  CameraOff,
  Check,
  Copy,
  QrCode,
  ScanLine,
  Upload,
} from 'lucide-react'

const MERCHANT_VPA = 'litgrid.store@upi'
const MERCHANT_NAME = 'Litgrid'
const VPA_REGEX = /^[a-z0-9._-]{2,64}@[a-z]{2,32}$/

export function extractUpiId(rawText) {
  if (typeof rawText !== 'string') return ''
  const trimmed = rawText.trim()
  if (!trimmed || trimmed.length > 512) return ''

  // Direct plain VPA string
  if (VPA_REGEX.test(trimmed.toLowerCase())) {
    return trimmed.toLowerCase()
  }

  // Standard upi://pay?... URI
  if (/^upi:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol.toLowerCase() !== 'upi:') return ''
      const pa = (parsed.searchParams.get('pa') || '').trim().toLowerCase()
      return VPA_REGEX.test(pa) ? pa : ''
    } catch {
      return ''
    }
  }

  return ''
}

export default function UpiQrSection({
  amount,
  orderRef,
  upiId,
  onUpiChange,
  onModeChange,
}) {
  const [subMode, setSubMode] = useState('payqr') // 'payqr' | 'scan' | 'id'
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [cameraActive, setCameraActive] = useState(false)
  const [scanError, setScanError] = useState('')
  const [scanSuccess, setScanSuccess] = useState('')

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)
  const fileInputRef = useRef(null)

  const upiUri = `upi://pay?pa=${encodeURIComponent(MERCHANT_VPA)}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${Number(amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(orderRef || 'Litgrid order')}`

  useEffect(() => {
    onModeChange?.(subMode)
  }, [subMode, onModeChange])

  useEffect(() => {
    let active = true
    QRCode.toDataURL(upiUri, {
      width: 220,
      margin: 2,
      color: { dark: '#162436', light: '#ffffff' },
      errorCorrectionLevel: 'M',
    })
      .then(url => { if (active) setQrDataUrl(url) })
      .catch(() => { if (active) setQrDataUrl('') })
    return () => { active = false }
  }, [upiUri])

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) track.stop()
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setCameraActive(false)
  }, [])

  useEffect(() => {
    return () => stopCamera()
  }, [stopCamera])

  useEffect(() => {
    if (subMode !== 'scan') stopCamera()
  }, [subMode, stopCamera])

  const handleDecoded = useCallback((rawData) => {
    const vpa = extractUpiId(rawData)
    if (!vpa) {
      setScanError('This QR code does not contain a valid UPI ID (e.g. name@upi).')
      return false
    }
    onUpiChange(vpa)
    setScanError('')
    setScanSuccess(`Scanned UPI ID: ${vpa}`)
    stopCamera()
    return true
  }, [onUpiChange, stopCamera])

  const scanFrame = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || video.readyState !== 4) {
      rafRef.current = requestAnimationFrame(scanFrame)
      return
    }
    const width = video.videoWidth
    const height = video.videoHeight
    if (!width || !height) {
      rafRef.current = requestAnimationFrame(scanFrame)
      return
    }
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    ctx.drawImage(video, 0, 0, width, height)
    const imageData = ctx.getImageData(0, 0, width, height)
    const code = jsQR(imageData.data, width, height, { inversionAttempts: 'attemptBoth' })
    if (code?.data) {
      const ok = handleDecoded(code.data)
      if (ok) return
    }
    rafRef.current = requestAnimationFrame(scanFrame)
  }, [handleDecoded])

  const startCamera = async () => {
    setScanError('')
    setScanSuccess('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError('Camera access is not available in this browser. You can upload a QR code image instead.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current = stream
      setCameraActive(true)
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {})
          rafRef.current = requestAnimationFrame(scanFrame)
        }
      })
    } catch {
      setScanError('Could not access the camera. Allow camera permission or upload a QR image below.')
      setCameraActive(false)
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setScanError('')
    setScanSuccess('')

    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const canvas = canvasRef.current || document.createElement('canvas')
        const maxDim = 1024
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const code = jsQR(imageData.data, canvas.width, canvas.height, { inversionAttempts: 'attemptBoth' })
        if (!code?.data) {
          setScanError('No QR code detected in that image. Try a clearer photo.')
        } else {
          handleDecoded(code.data)
        }
      } catch {
        setScanError('Could not read that image. Please try another QR photo.')
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      setScanError('Could not load that image file.')
    }
    img.src = objectUrl
  }

  const handleCopyVpa = async () => {
    try {
      await navigator.clipboard.writeText(MERCHANT_VPA)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="upi-wrap">
      <div className="upi-subtabs" role="tablist">
        <button
          type="button"
          className={subMode === 'payqr' ? 'selected' : ''}
          onClick={() => setSubMode('payqr')}
        >
          <QrCode size={13} /> Show QR
        </button>
        <button
          type="button"
          className={subMode === 'scan' ? 'selected' : ''}
          onClick={() => setSubMode('scan')}
        >
          <ScanLine size={13} /> Scan QR
        </button>
        <button
          type="button"
          className={subMode === 'id' ? 'selected' : ''}
          onClick={() => setSubMode('id')}
        >
          UPI ID
        </button>
      </div>

      {subMode === 'payqr' && (
        <div className="upi-qr-card">
          <div className="upi-qr-frame">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt={`UPI QR code to pay ₹${amount}`} width={172} height={172} />
            ) : (
              <div className="upi-qr-placeholder">Generating QR...</div>
            )}
          </div>
          <div className="upi-qr-info">
            <span className="eyebrow">SCAN WITH ANY UPI APP</span>
            <b>Pay ₹{Number(amount).toLocaleString('en-IN')} to Litgrid</b>
            <div className="upi-vpa-row">
              <code>{MERCHANT_VPA}</code>
              <button type="button" className="copy-vpa-btn" onClick={handleCopyVpa}>
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <small className="upi-apps">GPay · PhonePe · Paytm · BHIM · Any BHIM UPI app</small>
          </div>
        </div>
      )}

      {subMode === 'scan' && (
        <div className="upi-scanner-box">
          <div className={`scanner-stage ${cameraActive ? 'active' : ''}`}>
            <video ref={videoRef} playsInline muted className={cameraActive ? 'show' : ''} />
            {cameraActive ? (
              <div className="scanner-reticle" aria-hidden="true">
                <span className="scan-line" />
              </div>
            ) : (
              <div className="scanner-idle">
                <ScanLine size={28} />
                <p>Point your camera at a UPI QR code or upload a screenshot to auto-fill the UPI ID.</p>
              </div>
            )}
          </div>

          <canvas ref={canvasRef} className="sr-canvas" aria-hidden="true" />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-canvas"
            onChange={handleFileUpload}
          />

          <div className="scanner-actions">
            {!cameraActive ? (
              <button type="button" className="outline-btn" onClick={startCamera}>
                <Camera size={14} /> Start camera
              </button>
            ) : (
              <button type="button" className="outline-btn" onClick={stopCamera}>
                <CameraOff size={14} /> Stop camera
              </button>
            )}
            <button
              type="button"
              className="outline-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} /> Upload QR image
            </button>
          </div>

          {scanError && <div className="form-error scanner-msg" role="alert">{scanError}</div>}
          {scanSuccess && (
            <div className="scanner-ok" role="status">
              <Check size={14} /> {scanSuccess}
            </div>
          )}

          {upiId && (
            <label className="field">
              <span>Scanned UPI ID</span>
              <input
                type="text"
                value={upiId}
                onChange={e => onUpiChange(e.target.value)}
                placeholder="yourname@upi"
                required
              />
            </label>
          )}
        </div>
      )}

      {subMode === 'id' && (
        <div className="upi-id-panel">
          <div className="test-helper">
            <span>Enter a UPI handle to simulate instant confirmation.</span>
            <button type="button" className="text-btn" onClick={() => onUpiChange('reader@upi')}>
              Use reader@upi
            </button>
          </div>
          <label className="field">
            <span>UPI ID</span>
            <input
              type="text"
              placeholder="yourname@upi"
              value={upiId}
              onChange={e => onUpiChange(e.target.value)}
              required
            />
          </label>
        </div>
      )}
    </div>
  )
}
