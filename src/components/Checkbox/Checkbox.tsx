import { CheckboxButton, CheckboxField, FieldError, Text, type CheckboxFieldProps } from 'react-aria-components'
import './Checkbox.css'

export type CheckboxProps = Omit<CheckboxFieldProps, 'className' | 'children'> & {
  Etiqueta: string
  /** Se muestra solo si se pasa */
  Descripción?: string
  /** Mensaje de error. Si se pasa, la casilla queda inválida. */
  Error?: string
}

/** Selección independiente con etiqueta y descripción. */
export function Checkbox({ Etiqueta, Descripción, Error, ...props }: CheckboxProps) {
  return (
    <CheckboxField {...props} isInvalid={Error ? true : props.isInvalid} className="ta-opcion">
      <CheckboxButton className="ta-opcion__boton">
        {({ isSelected }) => (
          <>
            <span className="ta-opcion__area">
              <span className="ta-opcion__control ta-opcion__control--casilla" aria-hidden="true">
                {isSelected && '✓'}
              </span>
            </span>
            <span className="ta-opcion__etiqueta">{Etiqueta}</span>
          </>
        )}
      </CheckboxButton>
      {Descripción && <Text slot="description" className="ta-opcion__descripcion">{Descripción}</Text>}
      <FieldError className="ta-opcion__error">{Error}</FieldError>
    </CheckboxField>
  )
}
