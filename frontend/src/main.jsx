import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/index.css';

function showRootWhenCssReady() {
  const link = document.querySelector('link[rel="stylesheet"][href*="index.css"]');
  if (link) {
    if (link.sheet) document.documentElement.classList.add('css-ready');
    else link.addEventListener('load', () => document.documentElement.classList.add('css-ready'));
  } else {
    document.documentElement.classList.add('css-ready');
  }
  setTimeout(() => document.documentElement.classList.add('css-ready'), 100);
}
showRootWhenCssReady();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
