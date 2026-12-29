import { Button, composeRenderProps, type ButtonProps } from 'react-aria-components'
import './Boton.css'

export type BotonProps = ButtonProps & {
  /** Propiedad «Style» de Figma. Con mayúscula: `style` ya es el CSS en línea de React. */
  Style?: 'Primary' | 'Secondary' | 'Danger'
}

/**
 * Inicia una acción en la página, como continuar, confirmar o eliminar.
 * Si el destino es otra página, usá un enlace.
 */
export function Boton({ Style = 'Primary', className, ...props }: BotonProps) {
  return (
    <Button
      {...props}
      className={composeRenderProps(className, (extra) =>
        ['ta-boton', `ta-boton--${Style.toLowerCase()}`, extra].filter(Boolean).join(' '),
      )}
    />
  )
}
