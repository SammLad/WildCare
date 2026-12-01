import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import deerImage from '../../assets/deer.png';
import { getSession, rolePath, signOut } from '../../servicios/auth';
import '../../assets/styles/home.css';

const currentYear = new Date().getFullYear();

const fauna = [
  {
    commonName: 'Alcaraván',
    scientificName: 'Vanellus chilensis',
    habitat: 'Orillas abiertas y pastizales',
    symbol: '🐦',
    theme: 'wetland',
  },
  {
    commonName: 'Gallinazo negro',
    scientificName: 'Coragyps atratus',
    habitat: 'Zonas abiertas y áreas urbanas',
    symbol: '🦅',
    theme: 'earth',
  },
  {
    commonName: 'Cernícalo americano',
    scientificName: 'Falco sparverius',
    habitat: 'Pastizales y espacios abiertos',
    symbol: '🦅',
    theme: 'sunset',
  },
  {
    commonName: 'Copetón',
    scientificName: 'Zonotrichia capensis',
    habitat: 'Jardines, bordes y matorrales',
    symbol: '🐦',
    theme: 'garden',
  },
  {
    commonName: 'Chirlobirlo',
    scientificName: 'Sturnella magna',
    habitat: 'Pastizales y humedales',
    symbol: '🐤',
    theme: 'grassland',
  },
  {
    commonName: 'Búho campestre',
    scientificName: 'Asio flammeus',
    habitat: 'Humedales y áreas abiertas',
    symbol: '🦉',
    theme: 'twilight',
  },
];

function BrandName() {
  return (
    <span className="brand__name" aria-label="Wild Care">
      <span className="brand__word--wild">WILD</span>
      <span className="brand__word--care">CARE</span>
    </span>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [session, setSession] = useState(getSession);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactMessage, setContactMessage] = useState('');
  const moreMenuRef = useRef(null);

  function closeMenu() {
    setMenuOpen(false);
    if (moreMenuRef.current) moreMenuRef.current.open = false;
  }

  function handleSignOut() {
    signOut();
    setSession(null);
    navigate('/', { replace: true });
  }

  function handleContactSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get('nombre') || '').trim();
    setContactMessage(
      `Gracias${name ? `, ${name}` : ''}. El formulario de demostración se completó; todavía no envía mensajes.`,
    );
    form.reset();
  }

  return (
    <div className="home-wrapper wildlife-home">
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="brand" aria-label="Wild Care, inicio" onClick={closeMenu}>
            <img className="brand__mark" src={deerImage} alt="" />
            <BrandName />
          </Link>

          <button
            className="mobile-menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
          >
            <span />
            <span />
            <span />
          </button>

          <nav id="main-nav" className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Navegación principal">
            <a href="#fauna" onClick={closeMenu}>Fauna de Mosquera</a>
            <Link to="/guia" onClick={closeMenu}>Guía de auxilio</Link>
            <a href="#contacto" onClick={closeMenu}>Conversemos</a>
            <details className="main-nav__more" ref={moreMenuRef}>
              <summary className="main-nav__more-trigger">
                Descubre más <span aria-hidden="true">⌄</span>
              </summary>
              <div className="main-nav__more-menu">
                <Link to="/donacion" onClick={closeMenu}>Donación</Link>
                <Link to="/reportes" onClick={closeMenu}>Reportes comunitarios</Link>
                <Link to="/contacto" onClick={closeMenu}>Contacto</Link>
              </div>
            </details>
          </nav>

          <div className="header-actions">
            {session ? (
              <>
                <span className="session-greeting">Hola, {session.nombre}</span>
                <Link className="button button--outline" to={rolePath(session.rol)}>Mi panel</Link>
                <button className="button button--quiet" type="button" onClick={handleSignOut}>
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link className="button button--quiet" to="/login">Iniciar sesión</Link>
                <Link className="button button--primary" to="/crear-cuenta">Crear cuenta</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="public-main wildlife-main">
        <section className="wildlife-hero" aria-labelledby="home-title">
          <div className="wildlife-hero__copy">
            <span className="wildlife-eyebrow">
              <span aria-hidden="true" />
              Mosquera · Cundinamarca
            </span>
            <h1 id="home-title">La vida silvestre también vive <em>cerca de casa.</em></h1>
            <p>
              Conoce la fauna que comparte nuestros humedales y paisajes. Wild Care conecta a la comunidad
              con el cuidado responsable de la naturaleza.
            </p>
            <div className="wildlife-hero__actions">
              <a className="button button--primary" href="#fauna">Explorar especies <span aria-hidden="true">↓</span></a>
              <Link className="button button--outline" to="/guia">Guía de auxilio</Link>
            </div>
            <div className="wildlife-hero__note">
              <span className="wildlife-hero__note-icon" aria-hidden="true">✳</span>
              <span>Conocer primero. Cuidar siempre.</span>
            </div>
          </div>

          <div className="wildlife-hero__art" aria-label="Venado animado de Wild Care sobre un fondo con puntos blancos">
            <div className="wildlife-hero__art-label">
              <span>FAUNA LOCAL</span>
              <span>MOSQUERA, CO</span>
            </div>
            <div className="wildlife-hero__image-wrap">
              <img src="/venado-animado.gif" alt="Venado de Wild Care animando suavemente las patas y las orejas" />
            </div>
            <div className="wildlife-hero__caption">
              <span className="wildlife-hero__caption-mark" aria-hidden="true">✦</span>
              <span><strong>Un hogar compartido</strong><small>Humedales · sabana · comunidad</small></span>
            </div>
          </div>
        </section>

        <section className="wildlife-fauna" id="fauna" aria-labelledby="fauna-title">
          <div className="wildlife-section-heading">
            <div>
              <span className="wildlife-eyebrow">Vecinos silvestres</span>
              <h2 id="fauna-title">Mosquera está llena de vida.</h2>
            </div>
            <p>
              Una pequeña ventana a las aves registradas en el municipio. Las imágenes son simulaciones:
              estamos preparando fotografías propias.
            </p>
          </div>

          <div className="wildlife-species-grid">
            {fauna.map((species, index) => (
              <article className="wildlife-species-card" key={species.scientificName}>
                <div className={`wildlife-species-card__scene wildlife-scene--${species.theme}`}>
                  <span className="wildlife-species-card__sun" />
                  <span className="wildlife-species-card__symbol" aria-hidden="true">{species.symbol}</span>
                  <span className="wildlife-species-card__index">0{index + 1}</span>
                  <span className="wildlife-species-card__simulated">Ilustración simulada</span>
                </div>
                <div className="wildlife-species-card__details">
                  <div>
                    <h3>{species.commonName}</h3>
                    <p className="wildlife-species-card__latin">{species.scientificName}</p>
                  </div>
                  <p className="wildlife-species-card__habitat">{species.habitat}</p>
                </div>
              </article>
            ))}
          </div>

          <p className="wildlife-fauna__source">
            Selección inspirada en observaciones ciudadanas registradas en Mosquera; no es un inventario
            exhaustivo.{' '}
            <a href="https://www.inaturalist.org/observations?place_id=28762" target="_blank" rel="noreferrer">
              Consultar registros de iNaturalist
            </a>
            .
          </p>
        </section>

        <section className="wildlife-contact" id="contacto" aria-labelledby="contact-title">
          <div className="wildlife-contact__intro">
            <span className="wildlife-eyebrow wildlife-eyebrow--light">Estamos para escucharte</span>
            <h2 id="contact-title">Conversemos.</h2>
            <p>
              ¿Tienes una pregunta, una idea o quieres sumarte al cuidado de la fauna? Déjanos un mensaje.
            </p>
            <div className="wildlife-contact__location">
              <span className="wildlife-contact__location-icon" aria-hidden="true">⌖</span>
              <span><strong>Mosquera, Cundinamarca</strong><small>Unidos por la vida silvestre local</small></span>
            </div>
            <Link className="wildlife-contact__guide" to="/guia">
              ¿Encontraste un animal en riesgo? Revisa la guía de auxilio <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <form className="wildlife-contact__form" onSubmit={handleContactSubmit}>
            <div className="wildlife-contact__form-heading">
              <span>ESCRÍBENOS</span>
              <h3>¿Cómo podemos ayudarte?</h3>
            </div>
            <div className="wildlife-contact__fields">
              <label>
                Tu nombre
                <input name="nombre" autoComplete="name" placeholder="¿Cómo te llamas?" required />
              </label>
              <label>
                Correo electrónico
                <input name="correo" type="email" autoComplete="email" placeholder="tu@correo.com" required />
              </label>
              <label className="wildlife-contact__field--full">
                Tema
                <select name="tema" defaultValue="" required>
                  <option value="" disabled>Elige el motivo de tu mensaje</option>
                  <option value="fauna">Fauna silvestre</option>
                  <option value="comunidad">Participación comunitaria</option>
                  <option value="educacion">Educación y actividades</option>
                  <option value="otro">Otro tema</option>
                </select>
              </label>
              <label className="wildlife-contact__field--full">
                Tu mensaje
                <textarea name="mensaje" rows="4" placeholder="Cuéntanos un poco más..." required />
              </label>
            </div>
            <div className="wildlife-contact__form-bottom">
              <p>Este formulario es una demostración y no envía datos todavía.</p>
              <button className="button button--primary" type="submit">Enviar mensaje <span aria-hidden="true">→</span></button>
            </div>
            {contactMessage && <p className="wildlife-contact__status" role="status">{contactMessage}</p>}
          </form>
        </section>
      </main>

      <footer className="wildlife-footer">
        <div className="wildlife-footer__main">
          <div className="wildlife-footer__brand-block">
            <Link to="/" className="brand brand--footer" aria-label="Wild Care, inicio">
              <img className="brand__mark" src={deerImage} alt="" />
              <BrandName />
            </Link>
            <p>Cuidar la fauna empieza por conocerla. Somos una comunidad aprendiendo a convivir con la vida silvestre.</p>
            <span className="wildlife-footer__place">Mosquera · Sabana de Occidente</span>
          </div>
          <div className="wildlife-footer__links">
            <h3>Explora</h3>
            <a href="#fauna">Fauna de Mosquera</a>
            <Link to="/guia">Guía de auxilio</Link>
            <Link to="/reportes">Reportes comunitarios</Link>
          </div>
          <div className="wildlife-footer__links wildlife-footer__links--contact">
            <h3>Conversemos</h3>
            <a href="#contacto">Escríbenos</a>
            <Link to="/login">Iniciar sesión</Link>
            <Link to="/crear-cuenta">Crear cuenta</Link>
          </div>
        </div>
        <div className="wildlife-footer__bottom">
          <span>© {currentYear} Wild Care</span>
          <span>Hecho con respeto por la vida silvestre.</span>
        </div>
      </footer>
    </div>
  );
}
