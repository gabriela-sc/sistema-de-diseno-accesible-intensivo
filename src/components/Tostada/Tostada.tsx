import { useEffect, useState, type ReactNode } from 'react'
import { Button } from 'react-aria-components'
import './Tostada.css'

const iconos = { Success: '✓', Info: 'i', Error: '!', Warning: '!' }

export type TostadaProps = {
  /** Propiedad «Status» de Figma */
  Status?: keyof typeof iconos
  /** Propiedad «Mostrar cierre» de Figma */
  MostrarCierre?: boolean
  onCerrar?: () => void
  /** El mensaje */
  children: ReactNode
}

// Los lectores solo anuncian cambios en una región viva que ya existía: la región
// se monta vacía y el mensaje entra después.
const ESPERA_DEL_ANUNCIO_MS = 100

/** Notificación breve. Se anuncia sin mover el foco y no desaparece sola. */
export function Tostada({ Status = 'Success', MostrarCierre = true, onCerrar, children }: TostadaProps) {
  const [listo, setListo] = useState(false)

  useEffect(() => {
    const espera = setTimeout(() => setListo(true), ESPERA_DEL_ANUNCIO_MS)
    return () => clearTimeout(espera)
  }, [])

  return (
    <div className={`ta-tostada ta-tostada--${Status.toLowerCase()}`}>
      <span className="ta-tostada__icono" aria-hidden="true">{iconos[Status]}</span>
      <span role="status" className="ta-tostada__texto">{listo && children}</span>
      {MostrarCierre && (
        <Button className="ta-tostada__cierre" aria-label="Cerrar notificación" onPress={onCerrar}>
          Cerrar
        </Button>
      )}
    </div>
  )
}
