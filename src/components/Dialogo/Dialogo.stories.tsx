import type { Meta, StoryObj } from '@storybook/react-vite'
import { conLector } from '../../pruebas/lector'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { Boton } from '../Boton/Boton'
import { Dialogo, DisparadorDialogo } from './Dialogo'

const meta = {
  title: 'Componentes/Diálogo',
  component: Dialogo,
  tags: ['autodocs'],
  args: {
    Título: '¿Cambiar de asientos?',
    Texto: 'Vas a perder la reserva de: Asiento 12 y Asiento 11. Tus datos se conservan y vas a tener que elegir asientos otra vez.',
    accionSegura: 'Mantener asientos',
    accionConfirmar: 'Cambiar asientos',
    onConfirmar: fn(),
  },
  render: (args) => (
    <DisparadorDialogo>
      <Boton>Abrir diálogo</Boton>
      <Dialogo {...args} />
    </DisparadorDialogo>
  ),
} satisfies Meta<typeof Dialogo>

export default meta
type Story = StoryObj<typeof meta>

export const Cerrado: Story = {}

export const Abierto: Story = {
  parameters: { docs: { disable: true } },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Abrir diálogo' }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: args.accionSegura })).toHaveFocus(),
    )
  },
}

// Lector de pantalla (simulado). Lo esperado sale de la APG y WCAG.
export const Lector: Story = {
  parameters: { docs: { disable: true } },
  play: async ({ canvas, userEvent, args, step }) => {
    await conLector(async ({ oir, leer }) => {
      const disparador = canvas.getByRole('button', { name: 'Abrir diálogo' })
      disparador.focus()
      await step('[L1] Al abrir se oye título, texto y el botón seguro', async () => {
        await oir(() => userEvent.keyboard('{Enter}'),
          `alertdialog, ${args.Título}, ${args.Texto}`, `button, ${args.accionSegura}`)
      })
      await step('[L2] Cada control dice su nombre', async () => {
        await oir(() => userEvent.tab(), `button, ${args.accionConfirmar}`)
        await oir(() => userEvent.tab(), 'button, Cerrar')
      })
      await step('[L3] El fondo no se lee', async () => {
        const oido = await leer()
        await expect(oido).toContain(`heading, ${args.Título}, level 2`)
        await expect(oido.join(' | ')).not.toContain('Abrir diálogo')
      })
      await step('[L4] Al cerrar se oye el botón que lo abrió', async () => {
        await oir(() => userEvent.keyboard('{Escape}'), 'button, Abrir diálogo, not expanded')
      })
    })
  },
}
