import './Documentacion.css'

/** Tabla de las páginas de documentación de los componentes. */
export function Tabla({ columnas, filas }: { columnas: string[]; filas: string[][] }) {
  return (
    <table className="ta-doc-tabla">
      <thead>
        <tr>
          {columnas.map((columna) => (
            <th key={columna} scope="col">{columna}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {filas.map((fila) => (
          <tr key={fila.join('|')}>
            {fila.map((celda, i) => (
              <td key={columnas[i]}>{celda}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Las dos recomendaciones de uso, como en las fichas de Figma. */
export function HaceEvita({ hace, evita }: { hace: string; evita: string }) {
  return (
    <div className="ta-doc-uso">
      <div className="ta-doc-uso__tarjeta">
        <strong className="ta-doc-uso__hace">Hacé</strong>
        <p>{hace}</p>
      </div>
      <div className="ta-doc-uso__tarjeta">
        <strong className="ta-doc-uso__evita">Evitá</strong>
        <p>{evita}</p>
      </div>
    </div>
  )
}
