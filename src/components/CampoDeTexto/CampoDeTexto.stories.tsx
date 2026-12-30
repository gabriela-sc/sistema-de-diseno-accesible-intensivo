import type { Meta, StoryObj } from '@storybook/react-vite'
import { conLector } from '../../pruebas/lector'
import { CampoDeTexto } from './CampoDeTexto'

const meta = {
  title: 'Componentes/Campo de texto',
  component: CampoDeTexto,
  tags: ['autodocs'],
  args: { Etiqueta: 'Correo electrónico', Type: 'Email' },
  argTypes: { Type: { control: 'inline-radio', options: ['Email', 'Password'] } },
} satisfies Meta<typeof CampoDeTexto>

export default meta
type Story = StoryObj<typeof meta>

export const Email: Story = {}
export const Password: Story = { args: { Type: 'Password', Etiqueta: 'Contraseña' } }
export const ConDescripción: Story = { args: { Descripción: 'Vas a recibir la confirmación en este correo.' } }
export const Error: Story = { args: { Error: 'Revisá este dato' } }
export const Disabled: Story = { args: { isDisabled: true } }

// Lector de pantalla (simulado). Lo esperado sale de la APG y WCAG.
export const Lector: Story = {
  args: { Descripción: 'Vas a recibir la confirmación en este correo.' },
  play: async ({ userEvent, step }) => {
    await conLector(async ({ oir }) => {
      await step('[L1] Al llegar se oye rol, etiqueta y descripción', async () => {
        await oir(() => userEvent.tab(), 'textbox, Correo electrónico, Vas a recibir la confirmación en este correo.')
      })
    })
  },
}

export const LectorError: Story = {
  args: { Error: 'Revisá este dato' },
  play: async ({ userEvent, step }) => {
    await conLector(async ({ oir }) => {
      await step('[L2] Se oye el mensaje de error y que no es válido', async () => {
        await oir(() => userEvent.tab(), 'textbox, Correo electrónico, Revisá este dato, invalid')
      })
    })
  },
}

export const LectorContraseña: Story = {
  args: { Type: 'Password', Etiqueta: 'Contraseña' },
  play: async ({ userEvent, step }) => {
    await conLector(async ({ oir }) => {
      await userEvent.tab()
      await step('[L3] El botón dice que muestra la contraseña', async () => {
        await oir(() => userEvent.tab(), 'button, Mostrar contraseña')
      })
      await step('[L4] Después de usarlo dice que la oculta', async () => {
        await userEvent.keyboard('{Enter}')
        await userEvent.tab({ shift: true })
        await oir(() => userEvent.tab(), 'button, Ocultar contraseña')
      })
    })
  },
}
