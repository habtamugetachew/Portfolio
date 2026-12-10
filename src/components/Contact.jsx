import React, { useState, useRef } from 'react';

const contactItems = [
  {
    icon: 'fas fa-map-marker-alt',
    label: 'Location',
    value: 'Debre Berhan, Ethiopia',
    color: '#ec4899',
    href: null,
  },
  {
    icon: 'fas fa-envelope',
    label: 'Email',
    value: 'habtamugetachew101@gmail.com',
    color: '#6366f1',
    href: 'mailto:habtamugetachew101@gmail.com',
  },
  {
    icon: 'fas fa-phone-alt',
    label: 'Phone',
    value: '+251 942 306 750',
    color: '#10b981',
    href: 'tel:+251942306750',
  },
  {
    icon: 'fab fa-github',
    label: 'GitHub',
    value: 'github.com/HabtamuGetachew',
    color: '#f0f0f0',
    href: 'https://github.com/HabtamuGetachew',
  },
];

const CONTACT_EMAIL = 'habtamugetachew101@gmail.com';
// Paste your free Web3Forms key from https://web3forms.com/ (or set VITE_WEB3FORMS_ACCESS_KEY in .env)
const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '';

const Contact = () => {
  const [status, setStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [mailtoHref, setMailtoHref] = useState(`mailto:${CONTACT_EMAIL}`);
  const [gmailHref, setGmailHref] = useState(
    `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}`
  );
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState('');
  const formRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const subject = String(formData.get('subject') || '').trim();
    const message = String(formData.get('message') || '').trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address (for example, name@gmail.com).');
      return;
    }

    const fallbackSubject = encodeURIComponent(subject || `Portfolio message from ${name}`);
    const fallbackBody = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
    setMailtoHref(`mailto:${CONTACT_EMAIL}?subject=${fallbackSubject}&body=${fallbackBody}`);
    setGmailHref(
      `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}&su=${fallbackSubject}&body=${fallbackBody}`
    );

    setLoading(true);
    setStatus('sending');
    setErrorMessage('');

    try {
      const endpoint = WEB3FORMS_ACCESS_KEY
        ? 'https://api.web3forms.com/submit'
        : `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

      const payload = WEB3FORMS_ACCESS_KEY
        ? {
            access_key: WEB3FORMS_ACCESS_KEY,
            from_name: 'Habtamu Portfolio',
            name,
            email,
            replyto: email,
            subject: subject ? `${subject} — Portfolio Contact` : `New message from ${name}`,
            message,
          }
        : {
            name,
            email,
            subject: subject || 'New message from Portfolio',
            message,
            _replyto: email,
            _subject: subject ? `${subject} — Portfolio Contact` : `New message from ${name}`,
            _template: 'box',
            _captcha: 'false',
          };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);
      const isSuccess =
        response.ok && (!data || data.success === true || data.success === 'true');

      if (isSuccess) {
        setStatus('success');
        e.target.reset();
        setTimeout(() => setStatus(''), 6000);
      } else {
        setStatus('error');
        setErrorMessage(
          data?.message ||
            'FormSubmit could not deliver the message right now. Use Gmail or Email directly below:'
        );
      }
    } catch {
      setStatus('error');
      setErrorMessage(
        'The FormSubmit mail service is temporarily unreachable (server down/blocked). Send instantly via Gmail or Email app:'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="contact-premium-section">
      {/* Background blobs */}
      <div className="contact-blob contact-blob-1"></div>
      <div className="contact-blob contact-blob-2"></div>
      <div className="contact-blob contact-blob-3"></div>

      <div className="container">
        <h2 className="section-title reveal">Get In <span>Touch</span></h2>
        <p className="contact-subtitle reveal">Have a project in mind? Let's build something amazing together.</p>

        <div className="contact-premium-grid">

          {/* ── LEFT: Info panel ── */}
          <div className="contact-info-panel reveal fade-left">

            {/* Availability badge */}
            <div className="contact-available-badge">
              <span className="contact-pulse-dot"></span>
              Available for freelance &amp; full-time
            </div>

            <h3 className="contact-panel-title">Let's work<br /><span>together</span></h3>
            <p className="contact-panel-desc">
              I'm always open to new opportunities, collaborations, and interesting projects.
              Drop me a message and I'll get back to you within 24 hours.
            </p>

            {/* Contact detail cards */}
            <div className="contact-cards-list">
              {contactItems.map((item, i) => (
                <div className="contact-detail-card" key={i}
                  style={{ '--card-color': item.color }}>
                  <div className="contact-detail-icon" style={{ background: `${item.color}22`, color: item.color }}>
                    <i className={item.icon}></i>
                  </div>
                  <div className="contact-detail-text">
                    <span>{item.label}</span>
                    {item.href
                      ? <a href={item.href} target="_blank" rel="noopener noreferrer">{item.value}</a>
                      : <p>{item.value}</p>
                    }
                  </div>
                  <div className="contact-detail-arrow">
                    <i className="fas fa-arrow-right"></i>
                  </div>
                </div>
              ))}
            </div>

            {/* Response time card */}
            <div className="contact-response-card">
              <i className="fas fa-clock"></i>
              <div>
                <strong>Quick Response</strong>
                <p>Usually replies within 24 hours</p>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Form ── */}
          <div className="contact-form-panel reveal fade-right delay-1">
            <div className="contact-form-header">
              <div className="contact-form-icon">
                <i className="fas fa-paper-plane"></i>
              </div>
              <div>
                <h3>Send a Message</h3>
                <p>Fill out the form and I'll get back to you soon</p>
              </div>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="contact-premium-form">
              <input type="hidden" name="_subject" value="New message from Portfolio" />
              <input type="hidden" name="_template" value="box" />
              <input type="hidden" name="_captcha" value="false" />

              {/* Name & Email row */}
              <div className="contact-form-row">
                <div className={`pf-input-group ${focused === 'name' ? 'active' : ''}`}>
                  <i className="fas fa-user pf-input-icon"></i>
                  <input
                    type="text" name="name" id="pf-name"
                    placeholder="Your Name" required
                    onFocus={() => setFocused('name')}
                    onBlur={() => setFocused('')}
                  />
                </div>
                <div className={`pf-input-group ${focused === 'email' ? 'active' : ''}`}>
                  <i className="fas fa-envelope pf-input-icon"></i>
                  <input
                    type="email" name="email" id="pf-email"
                    placeholder="Your Email" required
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused('')}
                  />
                </div>
              </div>

              {/* Subject */}
              <div className={`pf-input-group ${focused === 'subject' ? 'active' : ''}`}>
                <i className="fas fa-tag pf-input-icon"></i>
                <input
                  type="text" name="subject" id="pf-subject"
                  placeholder="Subject"
                  onFocus={() => setFocused('subject')}
                  onBlur={() => setFocused('')}
                />
              </div>

              {/* Message */}
              <div className={`pf-input-group pf-textarea-group ${focused === 'message' ? 'active' : ''}`}>
                <i className="fas fa-comment-alt pf-input-icon pf-textarea-icon"></i>
                <textarea
                  name="message" id="pf-message"
                  placeholder="Your Message" rows="5" required
                  onFocus={() => setFocused('message')}
                  onBlur={() => setFocused('')}
                ></textarea>
              </div>

              {/* Submit */}
              <button type="submit" className="contact-submit-btn" disabled={loading}>
                {loading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Sending...</>
                ) : (
                  <><i className="fas fa-paper-plane"></i> Send Message</>
                )}
                <span className="submit-btn-shine"></span>
              </button>

              {/* Status */}
              {status === 'success' && (
                <div className="pf-status pf-success">
                  <i className="fas fa-check-circle"></i>
                  Message sent! I'll get back to you within 24 hours.
                </div>
              )}
              {status === 'error' && (
                <div className="pf-status pf-error">
                  <i className="fas fa-exclamation-circle"></i>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <span>{errorMessage}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      <a
                        href={gmailHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: 'inherit',
                          fontWeight: 600,
                          textDecoration: 'none',
                          padding: '4px 10px',
                          borderRadius: '8px',
                          border: '1px solid currentColor',
                          fontSize: '0.85rem',
                        }}
                      >
                        <i className="fas fa-envelope" style={{ marginRight: '6px' }}></i>
                        Send via Gmail
                      </a>
                      <a
                        href={mailtoHref}
                        style={{
                          color: 'inherit',
                          fontWeight: 600,
                          textDecoration: 'none',
                          padding: '4px 10px',
                          borderRadius: '8px',
                          border: '1px solid currentColor',
                          fontSize: '0.85rem',
                        }}
                      >
                        <i className="fas fa-paper-plane" style={{ marginRight: '6px' }}></i>
                        Email app
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </form>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Contact;
