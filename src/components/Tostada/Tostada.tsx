import type { ReactNode } from 'react'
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

/** Notificación breve. Se anuncia sin mover el foco y no desaparece sola. */
export function Tostada({ Status = 'Success', MostrarCierre = true, onCerrar, children }: TostadaProps) {
  return (
    <div role="status" className={`ta-tostada ta-tostada--${Status.toLowerCase()}`}>
      <span className="ta-tostada__icono" aria-hidden="true">{iconos[Status]}</span>
      <span className="ta-tostada__texto">{children}</span>
      {MostrarCierre && (
        <Button className="ta-tostada__cierre" aria-label="Cerrar notificación" onPress={onCerrar}>
          Cerrar
        </Button>
      )}
    </div>
  )
}
