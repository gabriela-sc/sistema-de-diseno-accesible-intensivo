import { useId } from 'react'
import { Button, Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components'
import { Boton } from '../Boton/Boton'
import './Dialogo.css'

export { DialogTrigger as DisparadorDialogo } from 'react-aria-components'

export type DialogoProps = {
  Título: string
  Texto: string
  /** Etiqueta de la opción segura. Recibe el foco al abrir. */
  accionSegura: string
  /** Etiqueta de la acción que se confirma */
  accionConfirmar: string
  onConfirmar?: () => void
}

/** Confirma una acción irreversible. Va dentro de un DisparadorDialogo. */
export function Dialogo({ Título, Texto, accionSegura, accionConfirmar, onConfirmar }: DialogoProps) {
  const idTexto = useId()

  return (
    <ModalOverlay className="ta-dialogo__fondo">
      <Modal className="ta-dialogo__modal">
        <Dialog role="alertdialog" aria-describedby={idTexto} className="ta-dialogo">
          {({ close }) => (
            <>
              <Heading slot="title" className="ta-dialogo__titulo">{Título}</Heading>
              <p id={idTexto} className="ta-dialogo__texto">{Texto}</p>
              <div className="ta-dialogo__acciones">
                <Boton Style="Secondary" autoFocus onPress={close}>{accionSegura}</Boton>
                <Boton onPress={() => { onConfirmar?.(); close() }}>{accionConfirmar}</Boton>
              </div>
              <Button className="ta-dialogo__cierre" aria-label="Cerrar" onPress={close}>
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6 18 18M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </Button>
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
