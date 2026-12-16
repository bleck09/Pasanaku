import React, { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { createPortal } from "react-dom";
import { FiChevronDown, FiSearch, FiCheck } from "react-icons/fi";
import { useFuera } from "./useFuera";
import "./Pasanaku.css";

// Lista desplegable con buscador y altura limitada: sirve igual con 5 que con 100 opciones
const Combo = ({ valor, opciones, onChange, placeholder, etiqueta }) => {
  const [abierto, setAbierto] = useState(false);
  const [q, setQ] = useState("");
  const caja = useRef(null);
  const cerrar = useCallback(() => { setAbierto(false); setQ(""); }, []);
  const panel = useRef(null);
  // El panel vive en document.body (portal): un clic dentro de él no cuenta como "fuera"
  const dentro = useRef({ contains: (t) => !!(caja.current?.contains(t) || panel.current?.contains(t)) });
  useFuera(dentro, abierto, cerrar);

  // La lista se coloca con position: fixed para que ningún contenedor con overflow la recorte; si abajo no cabe, se abre hacia arriba
  const [pos, setPos] = useState(null);
  useEffect(() => {
    if (!abierto || !caja.current) return undefined;
    const medir = () => {
      const r = caja.current.getBoundingClientRect();
      const ancho = Math.max(r.width, 200);
      const left = Math.max(8, Math.min(r.left, window.innerWidth - ancho - 8));
      const abajo = window.innerHeight - r.bottom - 12;
      const arriba = r.top - 12;
      const alto = 300;
      if (abajo >= Math.min(alto, 200) || abajo >= arriba) setPos({ left, width: ancho, top: r.bottom + 6, maxHeight: Math.max(120, Math.min(alto, abajo)) });
      else setPos({ left, width: ancho, top: "auto", bottom: window.innerHeight - r.top + 6, maxHeight: Math.max(120, Math.min(alto, arriba)) });
    };
    medir();
    window.addEventListener("resize", medir);
    window.addEventListener("scroll", medir, true);
    return () => { window.removeEventListener("resize", medir); window.removeEventListener("scroll", medir, true); };
  }, [abierto]);

  const elegida = opciones.find((o) => String(o.valor) === String(valor));
  const filtradas = opciones.filter((o) => o.texto.toLowerCase().includes(q.trim().toLowerCase()));
  const elegir = (o) => { onChange(String(o.valor)); cerrar(); };

  return (
    <div className="pk-combo" ref={caja}>
      <button type="button" className={`pk-combo-boton ${elegida ? "" : "vacio"}`} onClick={() => setAbierto(!abierto)} aria-haspopup="listbox" aria-expanded={abierto} aria-label={etiqueta}>
        <span>{elegida ? elegida.texto : placeholder}</span>
        <FiChevronDown className={abierto ? "girado" : ""} />
      </button>
      {abierto && createPortal(
        <div className="pk-combo-panel" ref={panel} style={pos ? { position: "fixed", right: "auto", zIndex: 3000, ...pos } : { visibility: "hidden" }}>
          {opciones.length > 6 && (
            <label className="pk-combo-buscar">
              <FiSearch />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar..." onKeyDown={(e) => { if (e.key === "Enter" && filtradas[0]) { e.preventDefault(); elegir(filtradas[0]); } }} />
            </label>
          )}
          <ul role="listbox" style={pos ? { maxHeight: Math.max(80, pos.maxHeight - (opciones.length > 6 ? 56 : 20)) } : undefined}>
            {filtradas.length === 0 ? <li className="pk-combo-vacio">Sin resultados</li> : filtradas.map((o) => (
              <li key={o.valor}>
                <button type="button" role="option" aria-selected={String(o.valor) === String(valor)} onClick={() => elegir(o)}>
                  {o.texto}{String(o.valor) === String(valor) && <FiCheck />}
                </button>
              </li>
            ))}
          </ul>
        </div>,
        document.body
      )}
    </div>
  );
};

Combo.propTypes = {
  valor: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  opciones: PropTypes.arrayOf(PropTypes.shape({ valor: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired, texto: PropTypes.string.isRequired })).isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  etiqueta: PropTypes.string,
};

export default Combo;
