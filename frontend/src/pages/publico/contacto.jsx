import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import deerImage from '../../assets/deer.png';
import '../../assets/styles/home.css';

export default function ContactPage() {
  const [message, setMessage] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setMessage('Gracias por escribirnos. Nuestro equipo revisará tu mensaje y responderá pronto.');
    event.currentTarget.reset();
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
        <section className="page-panel page-panel--contact">
          <aside className="contact-copy-panel">
            <span className="contact-copy-panel__mark" aria-hidden="true">✦</span>
            <span className="eyebrow">Conversemos</span>
            <h1>Estamos para apoyar a la comunidad.</h1>
            <p>
              Si quieres colaborar, reportar una emergencia o participar en actividades de conservación, escríbenos.
            </p>
            <div className="contact-channels" aria-label="Canales de contacto">
              <a className="contact-channel" href="mailto:hola@wildcare.org">
                <span className="contact-channel__icon" aria-hidden="true">✉</span>
                <span><small>Correo electrónico</small><strong>hola@wildcare.org</strong></span>
                <span className="contact-channel__arrow" aria-hidden="true">↗</span>
              </a>
              <a className="contact-channel" href="tel:+573000000000">
                <span className="contact-channel__icon" aria-hidden="true">⌕</span>
                <span><small>Línea de contacto</small><strong>+57 300 000 0000</strong></span>
                <span className="contact-channel__arrow" aria-hidden="true">↗</span>
              </a>
              <div className="contact-channel contact-channel--location">
                <span className="contact-channel__icon" aria-hidden="true">⌖</span>
                <span><small>Estamos en</small><strong>Red de rescate regional</strong></span>
              </div>
            </div>
            <p className="contact-copy-panel__note">Si encontraste un animal en riesgo, consulta la guía de auxilio para saber cómo ayudar con seguridad.</p>
            <Link className="contact-guide-link" to="/guia">Ver guía de auxilio <span aria-hidden="true">→</span></Link>
          </aside>

          <form className="page-form contact-form" onSubmit={handleSubmit}>
            <header className="contact-form__heading">
              <span className="eyebrow">Escríbenos</span>
              <h2>¿Cómo podemos ayudarte?</h2>
              <p>Cuéntanos un poco sobre tu consulta y nos pondremos en contacto contigo.</p>
            </header>

            <div className="contact-form__fields">
              <label className="contact-field" htmlFor="contact-name">
                <span>Tu nombre <b>*</b></span>
                <input id="contact-name" name="nombre" autoComplete="name" placeholder="Escribe tu nombre" required />
              </label>

              <label className="contact-field" htmlFor="contact-email">
                <span>Correo electrónico <b>*</b></span>
                <input id="contact-email" name="correo" type="email" autoComplete="email" placeholder="tucorreo@ejemplo.com" required />
              </label>

              <label className="contact-field contact-field--wide" htmlFor="contact-topic">
                <span>¿Sobre qué quieres conversar?</span>
                <input id="contact-topic" name="tema" placeholder="Voluntariado, rescate, donación u otro tema" />
              </label>

              <label className="contact-field contact-field--wide" htmlFor="contact-message">
                <span>Tu mensaje <b>*</b></span>
                <textarea id="contact-message" name="mensaje" rows="5" maxLength="1200" placeholder="Cuéntanos cómo podemos ayudarte..." required />
                <small>Comparte solo la información necesaria para que podamos orientarte.</small>
              </label>
            </div>

            <button className="button button--primary contact-submit" type="submit">
              <span>Enviar mensaje</span><span aria-hidden="true">→</span>
            </button>

            {message && <p className="form-message form-message--success" role="status">{message}</p>}
          </form>
        </section>
      </main>
    </div>
  );
}
