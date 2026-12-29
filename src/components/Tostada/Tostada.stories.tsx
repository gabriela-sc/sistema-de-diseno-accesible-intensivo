import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Tostada } from './Tostada'

const meta = {
  title: 'Componentes/Tostada',
  component: Tostada,
  tags: ['autodocs'],
  args: { children: 'La operación fue realizada con éxito.', onCerrar: fn() },
  argTypes: { Status: { control: 'inline-radio', options: ['Success', 'Info', 'Error', 'Warning'] } },
} satisfies Meta<typeof Tostada>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}
export const Info: Story = { args: { Status: 'Info', children: 'Información importante sobre el beneficio CUD.' } }
export const Error: Story = { args: { Status: 'Error', children: 'No pudimos validar los datos ingresados.' } }
export const Warning: Story = { args: { Status: 'Warning', children: 'Revisá la información antes de continuar.' } }
export const SinCierre: Story = { args: { MostrarCierre: false } }
