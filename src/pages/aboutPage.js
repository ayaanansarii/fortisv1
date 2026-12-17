import { ROUTES } from '../config/constants.js';
import { getSiteConfig } from '../config/site.js';
import { createElement } from '../utils/dom.js';
import {
  createCubeIcon,
  createGithubIcon,
  createLayersIcon,
  createLockIcon,
  createShieldOutlineIcon
} from '../utils/icons.js';

function createHorizonArcSvg() {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 1200 80');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const defs = document.createElementNS(SVG_NS, 'defs');
  const grad = document.createElementNS(SVG_NS, 'linearGradient');
  grad.setAttribute('id', 'horizon-stroke');
  grad.setAttribute('x1', '0%');
  grad.setAttribute('x2', '100%');

  for (const [offset, opacity] of [
    ['0%', '0'],
    ['25%', '0.35'],
    ['50%', '0.95'],
    ['75%', '0.35'],
    ['100%', '0']
  ]) {
    const stop = document.createElementNS(SVG_NS, 'stop');
    stop.setAttribute('offset', offset);
    stop.setAttribute('stop-color', '#8cb8e8');
    stop.setAttribute('stop-opacity', opacity);
    grad.appendChild(stop);
  }
  defs.appendChild(grad);
  svg.appendChild(defs);

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M 0 76 Q 600 -10 1200 76');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'url(#horizon-stroke)');
  path.setAttribute('stroke-width', '2');
  svg.appendChild(path);
  return svg;
}

export function renderAboutPage(siteConfig = getSiteConfig()) {
  const ossSection = createElement('section', { className: 'oss-centered', dataset: { reveal: 'true' } }, [
    createGithubIcon(),
    createElement('h2', { id: 'about-oss-heading' }, ['Open-Source Transparency']),
    createElement('p', { className: 'muted' }, [
      siteConfig.githubRepoUrl
        ? 'Explore the code, verify the security controls, and review the automated test suite.'
        : 'The official GitHub repository link will be published here once configured by the project owner.'
    ]),
    ...(siteConfig.githubRepoUrl
      ? [
          createElement(
            'a',
            {
              href: siteConfig.githubRepoUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'btn'
            },
            ['View Repository ↗']
          )
        ]
      : [])
  ]);

  const element = createElement('div', { className: 'stack-lg' }, [
    createElement('section', { className: 'about-hero', dataset: { reveal: 'true' } }, [
      createElement('span', { className: 'eyebrow' }, ['About Fortis']),
      createElement('h1', { className: 'page-title' }, [
        'A Privacy-First ',
        createElement('br'),
        createElement('span', { className: 'title-emphasis' }, ['Password']),
        ' Utility.'
      ]),
      createElement('p', { className: 'hero-subtitle muted' }, [
        'Generate strong passwords, analyze their security, and protect your digital identity — all in one place.'
      ])
    ]),
    createElement('div', { className: 'horizon-divider', 'aria-hidden': 'true' }, [
      createHorizonArcSvg()
    ]),
    createElement('section', { className: 'about-four-col', dataset: { reveal: 'true' } }, [
      createElement('article', { className: 'about-col' }, [
        createCubeIcon(),
        createElement('h2', {}, ['What is Fortis?']),
        createElement('p', {}, [
          'A focused cybersecurity utility to generate cryptographically random credentials and analyze password weaknesses.'
        ])
      ]),
      createElement('article', { className: 'about-col' }, [
        createShieldOutlineIcon(),
        createElement('h2', {}, ['Why It Matters?']),
        createElement('p', {}, [
          'Short, predictable, and reused passwords enable automated cracking, dictionary attacks, and credential stuffing.'
        ])
      ]),
      createElement('article', { className: 'about-col' }, [
        createLayersIcon(),
        createElement('h2', {}, ['How It Works?']),
        createElement('p', {}, [
          'Uses Web Crypto (crypto.getRandomValues) with rejection sampling and offline zxcvbn-ts evaluation—never Math.random().'
        ])
      ]),
      createElement('article', { className: 'about-col' }, [
        createLockIcon(),
        createElement('h2', {}, ['Privacy & Security']),
        createElement('p', {}, [
          'Runs strictly in browser memory. Secrets are never transmitted, logged, or stored in cookies or Web Storage.'
        ])
      ])
    ]),
    ossSection,
    createElement('section', { className: 'editorial-container card stack', dataset: { reveal: 'true' } }, [
      createElement('h2', { className: 'section-title' }, ['Security & Compliance Transparency']),
      createElement('p', { className: 'muted' }, [
        'Fortis aligns with Web Crypto API standards, OWASP Top 10:2021 hardening principles, NIST SP 800-63B password guidance, and RFC 9116 security.txt. Fortis has not undergone independent certification or external security auditing (such as ISO 27001 or SOC 2).'
      ]),
      createElement('p', { className: 'muted' }, [
        'Known limitations: JavaScript runtimes cannot guarantee immediate physical RAM erasure, OS clipboards remain under OS control after copying, and Fortis does not query external breach databases.'
      ]),
      createElement('div', { className: 'row' }, [
        createElement('a', { href: ROUTES.PRIVACY, className: 'btn btn-compact' }, ['Privacy Policy']),
        createElement('a', { href: ROUTES.SECURITY_DISCLOSURE, className: 'btn btn-compact' }, [
          'Vulnerability Disclosure'
        ])
      ])
    ])
  ]);

  return { element };
}
