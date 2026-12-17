import { ROUTES } from '../config/constants.js';
import { createElement } from '../utils/dom.js';
import { createBoltIcon, createLayersIcon, createShieldCheckIcon } from '../utils/icons.js';

export function renderHomePage() {
  const stickyMobileCta = createElement(
    'div',
    {
      id: 'home-sticky-cta',
      className: 'sticky-mobile-cta',
      role: 'region',
      'aria-label': 'Quick action'
    },
    [
      createElement('a', { href: ROUTES.GENERATOR, className: 'btn btn-primary' }, [
        'Generate Password ↗'
      ])
    ]
  );

  const element = createElement('div', { className: 'stack-lg' }, [
    createElement('section', { className: 'home-hero', 'aria-labelledby': 'home-hero-heading' }, [
      createElement('div', { className: 'home-hero-copy', dataset: { reveal: 'true' } }, [
        createElement('h1', { id: 'home-hero-heading', className: 'home-hero-title' }, [
          'Advanced Password ',
          createElement('span', { className: 'title-emphasis' }, ['Security']),
          createElement('br'),
          createElement('span', { className: 'title-emphasis' }, ['For A Safer Digital World.'])
        ]),
        createElement('p', { className: 'home-hero-subtitle' }, [
          'Fortis helps you create strong, unpredictable passwords and analyze their security — all in your browser, with complete privacy.'
        ]),
        createElement('div', { className: 'home-trust-strip' }, [
          createElement('span', { className: 'home-trust-item' }, [
            createShieldCheckIcon(),
            'Secure Generation'
          ]),
          createElement('span', { className: 'home-trust-divider', 'aria-hidden': 'true' }),
          createElement('span', { className: 'home-trust-item' }, [
            createLayersIcon(),
            'Privacy First'
          ]),
          createElement('span', { className: 'home-trust-divider', 'aria-hidden': 'true' }),
          createElement('span', { className: 'home-trust-item' }, [
            createBoltIcon(),
            'Instant & Local'
          ])
        ]),
        createElement('div', { className: 'home-ctas' }, [
          createElement('a', { href: ROUTES.GENERATOR, className: 'btn btn-primary' }, [
            'Generate Password ↗'
          ]),
          createElement('a', { href: ROUTES.ANALYZER, className: 'btn' }, [
            'Analyze Password'
          ])
        ])
      ]),
      createElement('div', { className: 'home-sentinel-stage', dataset: { reveal: 'true' } }, [
        createElement('div', { className: 'home-sentinel-arc', 'aria-hidden': 'true' }),
        createElement('div', { className: 'home-sentinel-wordmark', 'aria-hidden': 'true' }, [
          'FORTIS'
        ]),
        createElement('div', { className: 'home-sentinel-callouts' }, [
          createElement('div', { className: 'corner-callout', 'aria-hidden': 'true' }, [
            createElement('span', {}, ['Stronger']),
            createElement('span', {}, ['Passwords'])
          ]),
          createElement('img', {
            src: '/images/hero-sentinel.webp',
            alt: 'Minimalist dark brushed titanium cybersecurity sentinel bust illuminated by cool ice-blue rim light',
            className: 'home-sentinel-img hero-visual-img',
            width: 680,
            height: 440,
            decoding: 'async',
            fetchpriority: 'high',
            dataset: { parallax: '0.04' }
          }),
          createElement('div', { className: 'corner-callout', 'aria-hidden': 'true' }, [
            createElement('span', {}, ['Better']),
            createElement('span', {}, ['Security'])
          ])
        ])
      ])
    ]),
    stickyMobileCta
  ]);

  return { element };
}
