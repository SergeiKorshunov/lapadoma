import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import '@fontsource-variable/manrope';
import '@fontsource-variable/unbounded';
import '@/styles/globals.css';
import { AppBootstrap } from '@/app/AppBootstrap';
import { store } from '@/store/store';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <AppBootstrap />
    </Provider>
  </StrictMode>,
);
