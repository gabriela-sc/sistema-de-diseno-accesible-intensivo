import type { ReactNode } from 'react'
import {
  FieldError, Label, RadioButton as Boton, RadioField, RadioGroup, Text,
  type RadioFieldProps, type RadioGroupProps,
} from 'react-aria-components'
import '../Checkbox/Checkbox.css'
import './RadioButton.css'

export type RadioButtonProps = Omit<RadioFieldProps, 'className' | 'children'> & {
  Etiqueta: string
  /** Se muestra solo si se pasa */
  Descripción?: string
}

/** Una opción de un GrupoRadioButton. */
export function RadioButton({ Etiqueta, Descripción, ...props }: RadioButtonProps) {
  return (
    <RadioField {...props} className="ta-opcion">
      <Boton className="ta-opcion__boton">
        <span className="ta-opcion__area">
          <span className="ta-opcion__control ta-opcion__control--radio" aria-hidden="true" />
        </span>
        <span className="ta-opcion__etiqueta">{Etiqueta}</span>
      </Boton>
      {Descripción && <Text slot="description" className="ta-opcion__descripcion">{Descripción}</Text>}
    </RadioField>
  )
}

export type GrupoRadioButtonProps = Omit<RadioGroupProps, 'className' | 'children'> & {
  /** Nombre del grupo */
  Etiqueta: string
  /** Un único mensaje de error para todo el grupo */
  Error?: string
  children: ReactNode
}

/** Selección exclusiva de una opción dentro de un grupo con nombre. */
export function GrupoRadioButton({ Etiqueta, Error, children, ...props }: GrupoRadioButtonProps) {
  return (
    <RadioGroup {...props} isInvalid={Error ? true : props.isInvalid} className="ta-grupo">
      <Label className="ta-grupo__etiqueta">{Etiqueta}</Label>
      {children}
      <FieldError className="ta-opcion__error">{Error}</FieldError>
    </RadioGroup>
  )
}
