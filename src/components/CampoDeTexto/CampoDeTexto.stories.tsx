import type { Meta, StoryObj } from '@storybook/react-vite'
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
