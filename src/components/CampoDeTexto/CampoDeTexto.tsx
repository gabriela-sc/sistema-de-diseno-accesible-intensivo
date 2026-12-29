import { useState } from 'react'
import { Button, FieldError, Input, Label, Text, TextField, type TextFieldProps } from 'react-aria-components'
import './CampoDeTexto.css'

export type CampoDeTextoProps = Omit<TextFieldProps, 'type' | 'className' | 'children'> & {
  /** Propiedad «Type» de Figma */
  Type?: 'Email' | 'Password'
  /** Etiqueta visible y persistente */
  Etiqueta: string
  /** Texto de ayuda. Se muestra solo si se pasa. */
  Descripción?: string
  /** Mensaje de error. Si se pasa, el campo queda inválido. */
  Error?: string
}

/** Campo de correo electrónico o contraseña, con etiqueta y descripción opcional. */
export function CampoDeTexto({ Type = 'Email', Etiqueta, Descripción, Error, ...props }: CampoDeTextoProps) {
  const [visible, setVisible] = useState(false)
  const esClave = Type === 'Password'

  return (
    <TextField
      autoComplete={esClave ? 'current-password' : 'email'}
      {...props}
      type={esClave && !visible ? 'password' : esClave ? 'text' : 'email'}
      isInvalid={Error ? true : props.isInvalid}
      className="ta-campo"
    >
      <Label className="ta-campo__etiqueta">{Etiqueta}</Label>
      <div className="ta-campo__caja">
        <Input className="ta-campo__valor" />
        {esClave && (
          <Button
            className="ta-campo__accion"
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            isDisabled={props.isDisabled}
            onPress={() => setVisible(!visible)}
          >
            {visible ? 'Ocultar' : 'Mostrar'}
          </Button>
        )}
      </div>
      {Descripción && <Text slot="description" className="ta-campo__descripcion">{Descripción}</Text>}
      <FieldError className="ta-campo__error">{Error}</FieldError>
    </TextField>
  )
}
