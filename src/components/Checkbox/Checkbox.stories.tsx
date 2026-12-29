import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from './Checkbox'

const meta = {
  title: 'Componentes/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: { Etiqueta: 'Opción', Descripción: 'Descripción de la opción' },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const NoSeleccionado: Story = {}
export const Seleccionado: Story = { args: { defaultSelected: true } }
export const Disabled: Story = { args: { isDisabled: true } }
export const Error: Story = { args: { Error: 'Revisá esta opción.' } }
