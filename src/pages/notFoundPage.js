import { ROUTES } from '../config/constants.js';
import { createElement } from '../utils/dom.js';

export function renderNotFoundPage({ path }) {
  const backBtn = createElement(
    'button',
    {
      id: 'notfound-back-btn',
      type: 'button',
      className: 'btn',
      onClick: () => {
        if (typeof window !== 'undefined' && window.history.length > 1) {
          window.history.back();
        } else if (typeof window !== 'undefined') {
          window.location.assign(ROUTES.HOME);
        }
      }
    },
    ['Back']
  );

  const element = createElement('section', { className: 'notfound-stage', dataset: { reveal: 'true' } }, [
    createElement('div', { className: 'notfound-copy' }, [
      createElement('div', { className: 'notfound-code', 'aria-hidden': 'true' }, ['404']),
      createElement('h1', { className: 'page-title' }, [
        'Page ',
        createElement('span', { className: 'title-emphasis' }, ['Not Found'])
      ]),
      createElement('p', {}, [
        `The page "${path}" you're looking for doesn't exist or has been moved.`
      ]),
      createElement('div', { className: 'row' }, [
        createElement('a', { href: ROUTES.HOME, className: 'btn btn-primary' }, [
          'Go to Home →'
        ]),
        backBtn
      ])
    ]),
    createElement('div', { className: 'notfound-visual' }, [
      createElement('img', {
        src: '/images/404-sentinel.webp',
        alt: 'Dark brushed titanium cybersecurity sentinel silhouette overlooking an obsidian ridge with a glowing horizon arc',
        className: 'notfound-img',
        width: 960,
        height: 540,
        decoding: 'async',
        dataset: { parallax: '0.03' }
      })
    ])
  ]);

  return { element };
}
