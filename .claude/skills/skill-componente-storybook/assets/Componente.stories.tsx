// Plantilla: reemplazá «Componente» y las propiedades por las reales.
import preview from '#.storybook/preview'
import { expect, fn } from 'storybook/test'
import { conLector } from '../../pruebas/lector'
import { Componente } from './Componente'

const meta = preview.meta({
  title: 'Componentes/Componente',
  component: Componente,
  args: { children: 'Texto real del producto', onPress: fn() },
  argTypes: {
    Estilo: { control: 'inline-radio', options: ['Principal', 'Secundario'], description: 'Propiedad «Estilo» de Figma' },
  },
})

/** El caso más común. */
export const Predeterminada = meta.story({})

/** Cuándo usar esta variante. */
export const Secundario = meta.story({ args: { Estilo: 'Secundario' } })

/** Todas las variantes juntas. */
export const TodasLasVariantes = meta.story({
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
      <Componente {...args} Estilo="Principal" />
      <Componente {...args} Estilo="Secundario" />
    </div>
  ),
})

/** Recorrido con teclado. Cada paso cumple un requisito del contrato. */
export const Teclado = meta.story({
  play: async ({ canvas, userEvent, args, step }) => {
    const control = canvas.getByRole('button', { name: 'Texto real del producto' })
    await step('[T1] Recibe el foco con Tab', async () => {
      await userEvent.tab()
      await expect(control).toHaveFocus()
    })
    await step('[T2] Enter activa la acción', async () => {
      await userEvent.keyboard('{Enter}')
      await expect(args.onPress).toHaveBeenCalledTimes(1)
    })
  },
})

/** Qué dice el lector de pantalla (simulado). */
export const Lector = meta.story({
  play: async ({ userEvent, step }) => {
    await conLector(async ({ oir }) => {
      await step('[L1] Al llegar se oye el rol y el nombre', async () => {
        await oir(() => userEvent.tab(), 'button, Texto real del producto')
      })
    })
  },
})
