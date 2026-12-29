import type { Meta, StoryObj } from '@storybook/react-vite'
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
