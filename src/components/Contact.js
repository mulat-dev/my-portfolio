import React, { useState } from 'react';
import {
  FaGithub,
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaMapMarkerAlt,
  FaEnvelope,
  FaPhone,
  FaPaperPlane,
} from 'react-icons/fa';
import { SiTelegram } from 'react-icons/si';
import TiltFrame3D from './TiltFrame3D';
import '../Styles/Contact.css';

const SOCIALS = [
  { href: 'https://t.me/j_amahus', label: 'Telegram', icon: SiTelegram },
  { href: 'https://github.com/mulat-dev', label: 'GitHub', icon: FaGithub },
  { href: 'https://instagram.com/mulat_tesfay1', label: 'Instagram', icon: FaInstagram },
  { href: 'https://web.facebook.com/wedi.ngas.202', label: 'Facebook', icon: FaFacebookF },
  { href: 'https://twitter.com/yourhandle', label: 'Twitter', icon: FaTwitter },
];

const Contact = () => {
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      setStatus({
        type: 'error',
        message: 'Please fill out your name, email, and message.',
      });
      return;
    }

    setSubmitting(true);
    setStatus({ type: 'idle', message: '' });

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (res.ok) {
        setStatus({ type: 'success', message: 'Message sent. Thanks for reaching out!' });
        form.reset();
        return;
      }

      if (res.status === 503 || res.status === 404) {
        setStatus({
          type: 'notice',
          message:
            'Contact delivery is not configured on the server yet. Please email mullertesfaye101@gmail.com directly or reach out on Telegram.',
        });
        return;
      }

      setStatus({
        type: 'error',
        message: data?.error || 'Could not send message. Please try again later.',
      });
    } catch {
      setStatus({
        type: 'error',
        message: 'Could not send message. Please check your connection or email directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section-shell contact-section">
      <div className="section-inner">
        <div className="section-head">
          <span className="section-kicker">04. Contact</span>
          <h2 className="section-title">Start a conversation.</h2>
          <p className="section-lead">
            Available for custom builds, Telegram apps, and collaborative product work.
          </p>
        </div>

        <div className="contact-layout">
          <TiltFrame3D className="contact-form-wrap" maxTilt={4}>
            <form onSubmit={handleSubmit} className="contact-form" noValidate>
              <div className="form-field">
                <label htmlFor="contact-name">Name</label>
                <input id="contact-name" type="text" name="name" placeholder="Your name" required />
              </div>

              <div className="form-field">
                <label htmlFor="contact-email">Email</label>
                <input id="contact-email" type="email" name="email" placeholder="you@example.com" required />
              </div>

              <div className="form-field">
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  placeholder="Tell me about your project..."
                  rows="5"
                  required
                />
              </div>

              {status.message && (
                <p
                  role="status"
                  className={`form-status form-status-${status.type}`}
                >
                  {status.message}
                </p>
              )}

              <button type="submit" className="btn-primary form-submit" disabled={submitting}>
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                <FaPaperPlane aria-hidden="true" />
              </button>
            </form>
          </TiltFrame3D>

          <div className="contact-info">
            <div className="info-list">
              <div className="info-row">
                <div className="info-icon" aria-hidden="true">
                  <FaMapMarkerAlt />
                </div>
                <div>
                  <h3>Location</h3>
                  <p>Addis Ababa, Ethiopia</p>
                </div>
              </div>

              <div className="info-row">
                <div className="info-icon" aria-hidden="true">
                  <FaEnvelope />
                </div>
                <div>
                  <h3>Email</h3>
                  <a href="mailto:mullertesfaye101@gmail.com">mullertesfaye101@gmail.com</a>
                </div>
              </div>

              <div className="info-row">
                <div className="info-icon" aria-hidden="true">
                  <FaPhone />
                </div>
                <div>
                  <h3>Phone</h3>
                  <p className="tabular">+251 900 416 595</p>
                  <p className="tabular">+251 704 033 436</p>
                </div>
              </div>
            </div>

            <div className="social-block">
              <h4>Connect Online</h4>
              <div className="social-links">
                {SOCIALS.map(({ href, label, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    aria-label={label}
                    title={label}
                  >
                    <Icon aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
