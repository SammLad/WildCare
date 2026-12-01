import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import deerImage from '../../assets/deer.png';
import '../../assets/styles/home.css';

export default function DonationPage() {
  const presetAmounts = [
    { value: 50000, title: 'Aporte inicial' },
    { value: 100000, title: 'Apoyo constante' },
    { value: 250000, title: 'Cuidado ampliado' },
    { value: 500000, title: 'Gran aporte' },
  ];
  const [amount, setAmount] = useState('20000');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  function handleSubmit(event) {
    event.preventDefault();
    const value = Number(amount);

    if (!Number.isFinite(value) || value < 20000) {
      setMessage('El monto mínimo de apoyo es de $20.000 COP.');
      setMessageType('error');
      return;
    }

    const donations = JSON.parse(localStorage.getItem('anima_donations') || '[]');
    const nextDonations = [
      { id: `DON-${Date.now()}`, monto: value, fecha: new Date().toISOString() },
      ...donations,
    ];

    localStorage.setItem('anima_donations', JSON.stringify(nextDonations));
    setMessage(`¡Gracias! Registramos tu aporte de $${value.toLocaleString('es-CO')} para apoyar rescates y refugios.`);
    setMessageType('success');
    setAmount('20000');
  }

  function handlePresetSelect(value) {
    setAmount(String(value));
    setMessage('');
    setMessageType('success');
  }

  return (
    <div className="page-shell page-shell--compact">
      <header className="page-header">
        <Link to="/" className="brand" aria-label="Wild Care, inicio">
          <img className="brand__mark" src={deerImage} alt="" />
          <span className="brand__name" aria-label="Wild Care">
            <span className="brand__word--wild">WILD</span>
            <span className="brand__word--care">CARE</span>
          </span>
        </Link>

        <nav className="page-nav" aria-label="Navegación secundaria">
          <Link className="page-back-link" to="/"><span aria-hidden="true">←</span> Volver al inicio</Link>
        </nav>
      </header>

      <main className="page-main page-main--centered">
        <section className="page-panel page-panel--donation">
          <div className="donation-intro">
            <span className="donation-intro__mark" aria-hidden="true">✦</span>
            <span className="eyebrow">Una red que cuida</span>
            <h1>Tu apoyo salva vidas silvestres.</h1>
            <p>
              Cada aporte ayuda a cubrir transporte, atención veterinaria, alimentación y refugio para animales en recuperación.
            </p>
            <div className="donation-impact" aria-label="En qué ayuda tu aporte">
              <div className="donation-impact__item">
                <span>01</span>
                <div><strong>Atención veterinaria</strong><small>Valoración y cuidados para su recuperación.</small></div>
              </div>
              <div className="donation-impact__item">
                <span>02</span>
                <div><strong>Traslado seguro</strong><small>Apoyo para llevarlo con personas expertas.</small></div>
              </div>
              <div className="donation-impact__item">
                <span>03</span>
                <div><strong>Refugio y alimento</strong><small>Un espacio protegido durante su cuidado.</small></div>
              </div>
            </div>
            <div className="donation-trust">
              <span aria-hidden="true">♡</span>
              <p>Un aporte, grande o pequeño, suma a una comunidad que protege la vida silvestre.</p>
            </div>
          </div>

          <form className="page-form donation-form" onSubmit={handleSubmit}>
            <div className="donation-form__heading">
              <div>
                <span className="eyebrow">Tu aporte</span>
                <h2>Elige cuánto aportar</h2>
                <p>Selecciona una cantidad o escribe un monto personalizado.</p>
              </div>
              <span className="donation-form__currency">COP</span>
            </div>

            <div className="donation-form__section">
              <div className="donation-form__section-heading">
                <h3>Montos sugeridos</h3>
                <span>Elige uno</span>
              </div>
              <div className="amount-pills" role="group" aria-label="Montos sugeridos">
                {presetAmounts.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    className={`amount-pill ${Number(amount) === preset.value ? 'is-selected' : ''}`}
                    onClick={() => handlePresetSelect(preset.value)}
                    aria-pressed={Number(amount) === preset.value}
                  >
                    <strong>${preset.value.toLocaleString('es-CO')}</strong>
                    <small>{preset.title}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="donation-custom">
              <label htmlFor="donation-amount">O escribe otro monto</label>
              <div className="donation-custom__input">
                <span aria-hidden="true">$</span>
                <input
                  id="donation-amount"
                  type="number"
                  min="20000"
                  step="1000"
                  placeholder="20.000"
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value);
                    setMessage('');
                    setMessageType('success');
                  }}
                  aria-describedby="donation-amount-help"
                  required
                />
                <span>COP</span>
              </div>
              <small id="donation-amount-help">El aporte mínimo es de $20.000 COP.</small>
            </div>

            <button className="button button--primary donation-submit" type="submit">
              <span>Hacer donación</span>
              <span aria-hidden="true">→</span>
            </button>
            {message && (
              <p className={`form-message ${messageType === 'error' ? 'form-message--error' : 'form-message--success'}`} role={messageType === 'error' ? 'alert' : 'status'}>
                {message}
              </p>
            )}
          </form>
        </section>
      </main>
    </div>
  );
}
