import { createPasswordAnalyzerPanel } from '../components/passwordAnalyzerPanel.js';
import { createElement } from '../utils/dom.js';
import { createLayersIcon, createLockIcon, createShieldCheckIcon } from '../utils/icons.js';

export function renderAnalyzerPage() {
  const analyzerPanel = createPasswordAnalyzerPanel();

  const leftColumn = createElement('div', { className: 'split-left', dataset: { reveal: 'true' } }, [
    createElement('div', { className: 'stack' }, [
      createElement('h1', { className: 'split-title' }, [
        'Password ',
        createElement('br'),
        createElement('span', { className: 'title-emphasis' }, ['Analyzer'])
      ]),
      createElement('p', { className: 'split-subtitle' }, [
        'Check the strength, risks, and improvement tips for any password locally.'
      ])
    ]),
    createElement('div', { className: 'feature-list' }, [
      createElement('div', { className: 'feature-item' }, [
        createElement('span', { className: 'feature-icon-box' }, [createShieldCheckIcon()]),
        createElement('div', {}, [
          createElement('div', { className: 'feature-item-title' }, ['Strength Check']),
          createElement('div', { className: 'feature-item-desc' }, ['Know how strong your password is'])
        ])
      ]),
      createElement('div', { className: 'feature-item' }, [
        createElement('span', { className: 'feature-icon-box' }, [createLayersIcon()]),
        createElement('div', {}, [
          createElement('div', { className: 'feature-item-title' }, ['Pattern Detection']),
          createElement('div', { className: 'feature-item-desc' }, ['Identify common and risky patterns'])
        ])
      ]),
      createElement('div', { className: 'feature-item' }, [
        createElement('span', { className: 'feature-icon-box' }, [createLockIcon()]),
        createElement('div', {}, [
          createElement('div', { className: 'feature-item-title' }, ['Actionable Tips']),
          createElement('div', { className: 'feature-item-desc' }, ['Get practical improvement suggestions'])
        ])
      ])
    ])
  ]);

  const rightColumn = createElement(
    'div',
    { className: 'utility-card', dataset: { reveal: 'true' } },
    [analyzerPanel.element]
  );

  const element = createElement('div', { className: 'split-utility-layout' }, [
    leftColumn,
    rightColumn
  ]);

  return {
    element,
    cleanup() {
      analyzerPanel.cleanup();
    }
  };
}
