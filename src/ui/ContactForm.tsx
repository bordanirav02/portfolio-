import { useState, lazy, Suspense } from 'react'
import { useForm } from 'react-hook-form'

const LazyConfetti = lazy(() =>
  import('canvas-confetti').then((mod) => {
    const fire = mod.default
    return {
      default: function ConfettiFirer({ onDone }: { onDone: () => void }) {
        fire({
          particleCount: 120,
          spread: 90,
          origin: { y: 0.6 },
          colors: ['#FF85A1', '#7F77DD', '#1D9E75', '#EF9F27'],
        })
        onDone()
        return null
      },
    }
  })
)

interface FormData {
  name: string
  email: string
  message: string
}

interface ContactFormProps {
  visible: boolean
  onClose?: () => void
}

export default function ContactForm({ visible, onClose }: ContactFormProps) {
  const [submitted, setSubmitted] = useState(false)
  const [firing, setFiring] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>()

  const onSubmit = async (data: FormData) => {
    // EmailJS integration — add your service/template IDs here
    // await emailjs.send('SERVICE_ID', 'TEMPLATE_ID', data, 'PUBLIC_KEY')
    console.log('Form submitted:', data)
    setFiring(true)
    setTimeout(() => {
      setSubmitted(true)
      setFiring(false)
    }, 300)
  }

  if (!visible) return null

  return (
    <>
      {firing && (
        <Suspense fallback={null}>
          <LazyConfetti onDone={() => setFiring(false)} />
        </Suspense>
      )}

      <div
        style={{
          position: 'fixed',
          right: visible ? 0 : '-420px',
          top: 0,
          bottom: 0,
          width: 420,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 5000,
          transition: 'right 0.5s cubic-bezier(0.17, 0.67, 0.35, 1.1)',
          background: 'rgba(5,5,15,0.6)',
          backdropFilter: 'blur(4px)',
          padding: '24px',
        }}
      >
        {onClose && (
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: 16,
              left: 16,
              background: 'none',
              border: 'none',
              color: 'rgba(255,255,255,0.4)',
              fontSize: 20,
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            ✕
          </button>
        )}

        {submitted ? (
          <div className="contact-panel" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🎉</div>
            <h2>MESSAGE RECEIVED</h2>
            <p
              style={{
                marginTop: 16,
                fontSize: 14,
                color: 'rgba(255,255,255,0.6)',
                lineHeight: 1.6,
              }}
            >
              Let's create something amazing.
              <br />
              Nirav will get back to you soon.
            </p>
          </div>
        ) : (
          <div className="contact-panel">
            <h2>LET'S BUILD SOMETHING</h2>
            <p className="sub">SEND A MESSAGE</p>

            <form onSubmit={handleSubmit(onSubmit)}>
              <label>Name</label>
              <input
                {...register('name', { required: true })}
                placeholder="Your name"
                style={{ borderColor: errors.name ? '#D85A30' : undefined }}
              />

              <label>Email</label>
              <input
                {...register('email', {
                  required: true,
                  pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                })}
                placeholder="your@email.com"
                style={{ borderColor: errors.email ? '#D85A30' : undefined }}
              />

              <label>Message</label>
              <textarea
                {...register('message', { required: true, minLength: 10 })}
                placeholder="Tell me about your project..."
                style={{ borderColor: errors.message ? '#D85A30' : undefined }}
              />

              <button
                type="submit"
                className="submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'SENDING...' : 'SEND IT →'}
              </button>
            </form>

            <div className="contact-links">
              <a href="https://github.com/bordanirav02" target="_blank" rel="noopener noreferrer">
                github.com/bordanirav02
              </a>
              <a href="mailto:nirav.borda@email.com">nirav.borda@email.com</a>
              <a href="https://linkedin.com/in/niravborda" target="_blank" rel="noopener noreferrer">
                linkedin.com/in/niravborda
              </a>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
