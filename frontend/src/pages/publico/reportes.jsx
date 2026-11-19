import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import deerImage from '../../assets/deer.png';
import { getReports } from '../../servicios/auth';
import '../../assets/styles/home.css';

export default function ReportsPage() {
    const reports = getReports();
    const [code, setCode] = useState('');
    const [status, setStatus] = useState('');
    const [date, setDate] = useState('');

    const statuses = useMemo(() => [...new Set(reports.map((report) => report.estado).filter(Boolean))], [reports]);

    const results = useMemo(() => reports.filter((report) => {
        const matchesCode = !code.trim() || report.id.toLowerCase().includes(code.trim().toLowerCase());
        const matchesStatus = !status || report.estado === status;
        const rawDate = String(report.fecha || report.fechaHora || '');
        const matchesDate = !date || rawDate.includes(date) || (/^\d{4}-\d{2}-\d{2}/.test(rawDate) && rawDate.startsWith(date));
        return matchesCode && matchesStatus && matchesDate;
    }), [reports, code, status, date]);

    function clearFilters() {
        setCode('');
        setStatus('');
        setDate('');
    }

    return (
        <div className="page-shell">
            <header className="page-header">
                <Link to="/" className="brand" aria-label="Wild Care, inicio">
                    <img className="brand__mark" src={deerImage} alt="" />
                    <span>Wild Care</span>
                </Link>
                <nav className="page-nav" aria-label="Navegación secundaria">
                    <Link to="/">Inicio</Link>
                    <Link to="/guia">Guía</Link>
                    <Link to="/donacion">Donación</Link>
                </nav>
            </header>

            <main className="page-main report-search-page">
                <div className="section-heading">
                    <span className="eyebrow">Consulta pública</span>
                    <h1>Consulta y listado de reportes</h1>
                    <p>Busca un caso por su código de radicado o filtra la bandeja por estado y fecha.</p>
                </div>

                <section className="report-search-toolbar" aria-label="Filtros de reportes">
                    <div className="field">
                        <label htmlFor="report-code">Código de radicado</label>
                        <input id="report-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Ej. REP-1042" />
                    </div>
                    <div className="field">
                        <label htmlFor="report-status">Estado</label>
                        <select id="report-status" value={status} onChange={(event) => setStatus(event.target.value)}>
                            <option value="">Todos los estados</option>
                            {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                    </div>
                    <div className="field">
                        <label htmlFor="report-date">Fecha</label>
                        <input id="report-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
                    </div>
                    <button type="button" className="button button--outline" onClick={clearFilters}>Limpiar filtros</button>
                </section>

                <section className="report-results" aria-live="polite">
                    <div className="report-results__header">
                        <strong>{results.length} resultado{results.length === 1 ? '' : 's'}</strong>
                    </div>
                    {results.length === 0 ? (
                        <p className="report-empty">No encontramos reportes con los filtros seleccionados.</p>
                    ) : results.map((report) => (
                        <article className="public-report-row" key={report.id}>
                            <div>
                                <strong>{report.id}</strong>
                                <h2>{report.especie || 'Especie por confirmar'}</h2>
                                <p>{report.municipio || report.ubicacion || 'Ubicación general no disponible'}</p>
                            </div>
                            <span className="status-pill">{report.estado}</span>
                            <small>{report.fecha || 'Fecha no registrada'}</small>
                            <Link className="button button--outline" to={`/reportes/${encodeURIComponent(report.id)}`}>Ver detalle</Link>
                        </article>
                    ))}
                </section>
            </main>
        </div>
    );
}
