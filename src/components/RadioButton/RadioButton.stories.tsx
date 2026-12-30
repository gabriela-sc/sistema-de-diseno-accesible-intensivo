import type { Meta, StoryObj } from '@storybook/react-vite'
import { conLector } from '../../pruebas/lector'
import { expect } from 'storybook/test'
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

// Lector de pantalla (simulado). Lo esperado sale de la APG y WCAG.
export const Lector: Story = {
  play: async ({ userEvent, step }) => {
    await conLector(async ({ oir, leer }) => {
      await step('[L1] Se oye el nombre del grupo', async () => {
        await expect(await leer()).toContain('radiogroup, Elegí una opción, orientated vertically')
      })
      await step('[L2] Al llegar se oye rol, nombre, descripción y estado', async () => {
        await oir(() => userEvent.tab(), 'radio, Opción de viaje, Descripción de la opción, not checked, position 1, set size 2')
      })
    })
  },
}

// El simulador no ve cambios de estado en controles nativos: se comprueba el
// estado inicial. El cambio con las flechas queda para NVDA.
export const LectorMarcado: Story = {
  args: { defaultValue: '1' },
  play: async ({ step }) => {
    await conLector(async ({ leer }) => {
      await step('[L3] Se oye cuál está marcada', async () => {
        await expect(await leer()).toContain('radio, Opción de viaje, Descripción de la opción, checked, position 1, set size 2')
      })
    })
  },
}

export const LectorError: Story = {
  args: { Error: 'Revisá esta opción.' },
  play: async ({ step }) => {
    await conLector(async ({ leer }) => {
      await step('[L4] El grupo dice el error y que no es válido', async () => {
        await expect(await leer()).toContain('radiogroup, Elegí una opción, Revisá esta opción., invalid, orientated vertically')
      })
    })
  },
}
