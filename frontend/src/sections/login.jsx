import React from "react";
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import deerIcon from '../assets/deer.png';
import { clearSessionExpired, DEMO_ACCOUNTS, isSessionExpired, ROLE_LABELS, rolePath, signIn } from '../servicios/auth';
import '../assets/styles/login.css';

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [invalidFields, setInvalidFields] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const [sessionExpired] = useState(
    () => Boolean(location.state?.sessionExpired || isSessionExpired()),
  );
  const [notice] = useState(() => location.state?.notice || '');

  useEffect(() => {
    clearSessionExpired();
    if (location.state) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const invalid = [];
    if (!identifier.trim()) invalid.push('identifier');
    if (!password) invalid.push('password');
    setInvalidFields(invalid);
    if (invalid.length) {
      setError('Completa los campos marcados para continuar.');
      return;
    }

    try {
      const session = signIn(identifier, password);
      navigate(rolePath(session.rol), { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-decor auth-decor-left" aria-hidden="true" />
      <div className="auth-decor auth-decor-right" aria-hidden="true" />

      <section className="auth-card" aria-labelledby="login-title">
        <Link className="auth-brand" to="/">
          <img className="brand__mark" src={deerIcon} alt="" />
          <span>Wild Care</span>
        </Link>
        <p className="auth-eyebrow">Tu comunidad de cuidado animal</p>
        <h1 id="login-title">Iniciar sesión</h1>
        <p className="auth-subtitle">Ingresa para continuar a tu espacio de trabajo.</p>

        {sessionExpired && (
          <p className="form-message form-message--warning" role="status">
            Tu sesión venció por seguridad. Inicia sesión nuevamente para continuar.
          </p>
        )}

        {notice && (
          <p className="form-message form-message--success" role="status">
            {notice}
          </p>
        )}

        {error && (
          <p className="form-message form-message--error" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <label htmlFor="identifier">Correo o nombre de usuario</label>
          <input
            id="identifier"
            name="identifier"
            type="text"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder="nombre@correo.com"
            autoComplete="username"
            required
            aria-invalid={invalidFields.includes('identifier')}
          />

          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Escribe tu contraseña"
            autoComplete="current-password"
            required
            aria-invalid={invalidFields.includes('password')}
          />

          <button className="button button--primary auth-submit" type="submit">
            Ingresar
          </button>
        </form>

        <aside className="demo-credentials">
          <strong>Cuentas de prueba por rol</strong>
          {DEMO_ACCOUNTS.map((account) => (
            <span key={account.email}>
              {ROLE_LABELS[account.rol || 'admin']}: {account.email} / {account.password}
            </span>
          ))}
        </aside>

        <p className="auth-switch">
          ¿Aún no tienes cuenta? <Link to="/crear-cuenta">Crear cuenta</Link>
        </p>
        <Link className="auth-back" to="/">
          ← Volver al inicio público
        </Link>
      </section>
    </main>
  );
}