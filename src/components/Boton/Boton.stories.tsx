import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Boton } from './Boton'

const meta = {
  title: 'Componentes/Botón',
  component: Boton,
  tags: ['autodocs'],
  args: { children: 'Buscar servicios', onPress: fn() },
  argTypes: {
    Style: { control: 'inline-radio', options: ['Primary', 'Secondary', 'Danger'] },
    isDisabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Boton>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = { args: { Style: 'Secondary', children: 'Cancelar' } }

export const Danger: Story = { args: { Style: 'Danger', children: 'Devolver pasaje' } }

export const Disabled: Story = { args: { isDisabled: true, children: 'Continuar' } }

export const Focused: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('button')).toHaveFocus()
  },
}
