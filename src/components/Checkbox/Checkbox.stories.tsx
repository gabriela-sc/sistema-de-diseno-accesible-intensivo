import type { Meta, StoryObj } from '@storybook/react-vite'
import { conLector } from '../../pruebas/lector'
import { expect } from 'storybook/test'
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

// Lector de pantalla (simulado). Lo esperado sale de la APG y WCAG.
export const Lector: Story = {
  play: async ({ userEvent, step }) => {
    await conLector(async ({ oir }) => {
      await step('[L1] Al llegar se oye rol, nombre, descripción y estado', async () => {
        await oir(() => userEvent.tab(), 'checkbox, Opción, Descripción de la opción, not checked')
      })
    })
  },
}

// El simulador no ve cambios de estado en casillas nativas: se comprueba el
// estado inicial. El cambio al pulsar Espacio queda para NVDA.
export const LectorMarcada: Story = {
  args: { defaultSelected: true },
  play: async ({ step }) => {
    await conLector(async ({ leer }) => {
      await step('[L2] Se oye que está marcada', async () => {
        await expect(await leer()).toContain('checkbox, Opción, Descripción de la opción, checked')
      })
    })
  },
}

export const LectorError: Story = {
  args: { Error: 'Revisá esta opción.' },
  play: async ({ userEvent, step }) => {
    await conLector(async ({ oir }) => {
      await step('[L3] Se oye el error y que no es válida', async () => {
        await oir(() => userEvent.tab(), 'checkbox, Opción, Descripción de la opción Revisá esta opción., not checked, invalid')
      })
    })
  },
}

export const LectorDeshabilitado: Story = {
  args: { isDisabled: true },
  play: async ({ step }) => {
    await conLector(async ({ leer }) => {
      await step('[L4] Se oye que está deshabilitada', async () => {
        await expect(await leer()).toContain('checkbox, Opción, Descripción de la opción, not checked, disabled')
      })
    })
  },
}
