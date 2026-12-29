import type { Meta, StoryObj } from '@storybook/react-vite'
import { GrupoRadioButton, RadioButton } from './RadioButton'

const meta = {
  title: 'Componentes/Radio button',
  component: GrupoRadioButton,
  subcomponents: { RadioButton },
  tags: ['autodocs'],
  args: {
    Etiqueta: 'Elegí una opción',
    children: (
      <>
        <RadioButton value="1" Etiqueta="Opción de viaje" Descripción="Descripción de la opción" />
        <RadioButton value="2" Etiqueta="Otra opción de viaje" Descripción="Descripción de la opción" />
      </>
    ),
  },
} satisfies Meta<typeof GrupoRadioButton>

export default meta
type Story = StoryObj<typeof meta>

export const NoSeleccionado: Story = {}
export const Seleccionado: Story = { args: { defaultValue: '1' } }
export const Disabled: Story = { args: { isDisabled: true, defaultValue: '1' } }
export const Error: Story = { args: { Error: 'Revisá esta opción.' } }
