import { ROUTES } from '../config/constants.js';
import { createElement } from '../utils/dom.js';

const TOPICS = [
  {
    title: 'Strong Passwords',
    summary:
      'A strong password is long, unpredictable, and unique to a single account. Length (15+ characters for single-factor logins) expands the search space far more effectively than short passwords with predictable symbol substitutions.'
  },
  {
    title: 'Password Reuse',
    summary:
      'Reusing the same password across multiple websites turns a single third-party breach into a risk for every account you own—especially email, banking, and cloud accounts.'
  },
  {
    title: 'Dictionary Attacks',
    summary:
      'Attackers test millions of real words, common names, seasons, and leaked passwords along with predictable l33t substitutions (such as @ for a or 0 for o).'
  },
  {
    title: 'Brute-Force Attacks',
    summary:
      'Automated tools systematically try character combinations. Against fast unsalted hashes on modern GPUs, short or low-entropy passwords can be exhausted rapidly.'
  },
  {
    title: 'Credential Stuffing',
    summary:
      'Attackers replay username-and-password pairs leaked from one breached service against other websites at scale. Unique passwords per service prevent cross-site account takeover via reused credentials.'
  },
  {
    title: 'Password Entropy',
    summary:
      'Entropy measures unpredictability in bits. Only genuinely independent random selection (such as Web Crypto sampling) yields reliable mathematical entropy; human-chosen patterns have far lower effective guessing resistance.'
  },
  {
    title: 'Passphrases',
    summary:
      'Randomly selected unrelated words—such as 5 to 7 words drawn from the 7,776-word EFF Large Wordlist—are easier for humans to type and memorize while providing high guessing resistance.'
  },
  {
    title: 'Password Managers',
    summary:
      'A reputable password manager lets you generate and store a distinct, high-entropy password for every account so you only need to memorize one strong master passphrase.'
  },
  {
    title: 'Multi-Factor Authentication (MFA)',
    summary:
      'MFA requires a second verification factor beyond your password (such as an authenticator app or hardware security key), reducing the impact if a password is ever exposed.'
  },
  {
    title: 'Passkeys',
    summary:
      'Passkeys use public-key cryptography (FIDO2/WebAuthn) bound to your device and website origin, eliminating shared password secrets and providing built-in resistance to classic phishing.'
  },
  {
    title: 'Phishing Awareness',
    summary:
      'Strong passwords alone cannot stop phishing if entered on a look-alike domain. Always verify website domains carefully and prefer phishing-resistant passkeys or hardware security keys where supported.'
  }
];

const REFERENCES = [
  {
    label: 'NIST SP 800-63B — Digital Identity Guidelines (Authentication)',
    url: 'https://pages.nist.gov/800-63-3/sp800-63b.html'
  },
  {
    label: 'OWASP Authentication Cheat Sheet',
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html'
  },
  {
    label: 'CISA — Requiring Phishing-Resistant MFA & Credential Hygiene',
    url: 'https://www.cisa.gov/MFA'
  },
  {
    label: 'EFF — Deep Dive: New Wordlists for Random Passphrases',
    url: 'https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases'
  }
];

export function renderResourcesPage() {
  const element = createElement('div', { className: 'editorial-container stack' }, [
    createElement('section', { className: 'card stack', dataset: { reveal: 'true' } }, [
      createElement('h1', { className: 'page-title' }, [
        'Password ',
        createElement('span', { className: 'title-emphasis' }, ['Security Resources'])
      ]),
      createElement('p', {}, [
        'Practical, standards-aligned educational guides on password hygiene, common attack techniques, and modern authentication defenses. Fortis provides static educational guidance rather than live threat-intelligence feeds.'
      ])
    ]),
    createElement('section', { className: 'card stack', 'aria-labelledby': 'topics-heading', dataset: { reveal: 'true' } }, [
      createElement('h2', { id: 'topics-heading' }, ['Core Security Concepts']),
      createElement(
        'div',
        { className: 'resource-grid' },
        TOPICS.map((topic) =>
          createElement('article', { className: 'scenario-card stack' }, [
            createElement('h3', {}, [topic.title]),
            createElement('p', {}, [topic.summary])
          ])
        )
      )
    ]),
    createElement('section', { className: 'card stack', 'aria-labelledby': 'scenarios-heading', dataset: { reveal: 'true' } }, [
      createElement('h2', { id: 'scenarios-heading' }, [
        'Educational Scenarios: Weak vs. Strong Practices'
      ]),
      createElement('p', { className: 'muted' }, [
        'Illustrative educational examples showing why pattern-based passwords fail compared to high-entropy random credentials.'
      ]),
      createElement('div', { className: 'scenario-grid' }, [
        createElement('article', { className: 'scenario-card stack' }, [
          createElement('span', { className: 'badge badge-warning' }, ['Weak Practice']),
          createElement('h3', {}, ['Predictable Substitutions & Years']),
          createElement('p', {}, [
            'Example pattern: "Summer2024!" or "P@ssw0rd123!". Even with uppercase, lowercase, digits, and symbols, attackers test common words, l33t substitutions, and recent years immediately.'
          ])
        ]),
        createElement('article', { className: 'scenario-card stack' }, [
          createElement('span', { className: 'badge badge-success' }, ['Strong Practice']),
          createElement('h3', {}, ['Unbiased Random Credentials + MFA']),
          createElement('p', {}, [
            'Generate a unique 16+ character random password or 6-word EFF passphrase per account, store it in a password manager, and enable MFA or passkeys.'
          ])
        ])
      ])
    ]),
    createElement('section', { className: 'card stack', 'aria-labelledby': 'verification-heading', dataset: { reveal: 'true' } }, [
      createElement('h2', { id: 'verification-heading' }, ['Project Verification & References']),
      createElement('p', {}, [
        'Fortis verifies its core generation and analysis behavior using an automated Vitest suite covering Web Crypto rejection sampling, all 15 character-category combinations, pattern detection, and HTTP security header enforcement.'
      ]),
      createElement(
        'ul',
        { className: 'finding-list' },
        REFERENCES.map((ref) =>
          createElement('li', {}, [
            createElement(
              'a',
              { href: ref.url, target: '_blank', rel: 'noopener noreferrer' },
              [ref.label]
            )
          ])
        )
      ),
      createElement('div', { className: 'row' }, [
        createElement('a', { href: ROUTES.GENERATOR, className: 'btn btn-primary' }, [
          'Generate a Strong Password'
        ]),
        createElement('a', { href: ROUTES.ANALYZER, className: 'btn' }, [
          'Test a Password Locally'
        ])
      ])
    ])
  ]);

  return { element };
}
