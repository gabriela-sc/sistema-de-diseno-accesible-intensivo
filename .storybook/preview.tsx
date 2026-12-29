import { definePreview } from '@storybook/react-vite'
import '../src/styles/tokens.css'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  parameters: {
    // Un fallo de accesibilidad detectado por axe hace fallar la prueba.
    a11y: { test: 'error' },
    options: {
      storySort: { order: ['Fundamentos', 'Componentes'] },
    },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});