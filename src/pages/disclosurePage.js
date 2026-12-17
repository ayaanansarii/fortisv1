import { ROUTES } from '../config/constants.js';
import { getSiteConfig } from '../config/site.js';
import { createElement } from '../utils/dom.js';

export function renderDisclosurePage(siteConfig = getSiteConfig()) {
  const element = createElement(
    'article',
    { className: 'editorial-container card stack editorial-prose', dataset: { reveal: 'true' } },
    [
      createElement('div', { className: 'row' }, [
        createElement('h1', { className: 'page-title' }, ['Responsible Vulnerability Disclosure']),
        createElement('span', { className: 'badge badge-warning' }, [
          'Owner Review Required Before Public Deployment'
        ])
      ]),
      createElement('p', {}, [
        'Fortis welcomes good-faith security reports that help protect users and improve the reliability of the application.'
      ]),
      createElement('h2', {}, ['1. How to Report a Vulnerability']),
      createElement('p', {}, [
        siteConfig.securityEmail
          ? `Send vulnerability details to ${siteConfig.securityEmail} and refer to /.well-known/security.txt.`
          : 'Refer to the RFC 9116 template at /.well-known/security.txt (placeholder contact details must be replaced by the site owner prior to production launch).'
      ]),
      ...(siteConfig.pgpFingerprint || siteConfig.pgpKeyUrl
        ? [
            createElement('p', {}, [
              'PGP verification: ',
              siteConfig.pgpKeyUrl
                ? createElement(
                    'a',
                    { href: siteConfig.pgpKeyUrl, target: '_blank', rel: 'noopener noreferrer' },
                    [siteConfig.pgpFingerprint || 'Download verified PGP public key']
                  )
                : siteConfig.pgpFingerprint
            ])
          ]
        : []),
      createElement('p', {}, [
        'Machine-readable security policy: ',
        createElement('a', { href: '/.well-known/security.txt', target: '_blank' }, [
          '/.well-known/security.txt'
        ])
      ]),
      createElement('h2', {}, ['2. Testing Boundaries & Expectations']),
      createElement('ul', { className: 'finding-list' }, [
        createElement('li', {}, [
          'Test only against your own local instance or authorized targets, and never disrupt service availability (no denial-of-service or automated flooding).'
        ]),
        createElement('li', {}, [
          'Accessing, modifying, or exfiltrating data belonging to other users or unrelated systems is strictly prohibited.'
        ]),
        createElement('li', {}, [
          'Do not include real user passwords, secrets, or sensitive personal information in reports.'
        ]),
        createElement('li', {}, [
          'Allow reasonable time for investigation and remediation before public disclosure.'
        ])
      ]),
      createElement('div', { className: 'row' }, [
        createElement('a', { href: ROUTES.ABOUT, className: 'btn btn-compact' }, [
          'About & Security Architecture'
        ]),
        createElement('a', { href: ROUTES.HOME, className: 'btn btn-compact' }, ['Back to Home'])
      ])
    ]
  );

  return { element };
}
