import type { Meta, StoryObj } from '@storybook/react-vite'
import { conLector } from '../../pruebas/lector'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import { Boton } from '../Boton/Boton'
import { Tostada, type TostadaProps } from './Tostada'

const meta = {
  title: 'Componentes/Tostada',
  component: Tostada,
  tags: ['autodocs'],
  args: { children: 'La operación fue realizada con éxito.', onCerrar: fn() },
  play: async ({ canvas, args }) => {
    await canvas.findByText(args.children as string)
  },
  argTypes: { Status: { control: 'inline-radio', options: ['Success', 'Info', 'Error', 'Warning'] } },
} satisfies Meta<typeof Tostada>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}
export const Info: Story = { args: { Status: 'Info', children: 'Información importante sobre el beneficio CUD.' } }
export const Error: Story = { args: { Status: 'Error', children: 'No pudimos validar los datos ingresados.' } }
export const Warning: Story = { args: { Status: 'Warning', children: 'Revisá la información antes de continuar.' } }
export const SinCierre: Story = { args: { MostrarCierre: false } }

// Lector de pantalla (simulado). Lo esperado sale de la APG y WCAG.
export const Lector: Story = {
  play: async ({ canvas, userEvent, args, step }) => {
    await conLector(async ({ oir, leer }) => {
      await canvas.findByText(args.children as string)
      await step('[L1] El mensaje se lee como estado, sin el icono decorativo', async () => {
        const oido = await leer()
        await expect(oido).toContain('status')
        await expect(oido).toContain('La operación fue realizada con éxito.')
        await expect(oido).not.toContain('✓')
      })
      await step('[L2] El cierre dice qué cierra', async () => {
        await oir(() => userEvent.tab(), 'button, Cerrar notificación')
      })
    })
  },
}

function AlComprar(props: TostadaProps) {
  const [ver, setVer] = useState(false)
  return (
    <>
      <Boton onPress={() => setVer(true)}>Comprar</Boton>
      {ver && <Tostada {...props} />}
    </>
  )
}

/** Así se usa en una pantalla: aparece después de una acción. */
export const LectorAlAparecer: Story = {
  parameters: { docs: { disable: true } },
  render: (args) => <AlComprar {...args} />,
  play: async ({ canvas, userEvent, args, step }) => {
    await conLector(async ({ oir }) => {
      const comprar = canvas.getByRole('button', { name: 'Comprar' })
      comprar.focus()
      await step('[L3] Al aparecer se oye el mensaje sin mover el foco', async () => {
        await oir(() => userEvent.keyboard('{Enter}'), `polite: ${args.children}`)
        await expect(comprar).toHaveFocus()
      })
    })
  },
}

function ParaProbarAMano(props: TostadaProps) {
  const [ver, setVer] = useState(false)
  return (
    <>
      <Boton onPress={() => setVer(true)}>Comprar</Boton>
      {ver && <Tostada {...props} onCerrar={() => setVer(false)} />}
    </>
  )
}

/** Para probar con NVDA: no hace nada sola. Pulsá «Comprar» y escuchá. */
export const PruebaConNVDA: Story = {
  name: 'Prueba con NVDA',
  parameters: { docs: { disable: true } },
  render: (args) => <ParaProbarAMano {...args} />,
  play: async () => {},
}
