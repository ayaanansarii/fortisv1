const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvg(viewBox, className, children, attrs = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  if (className) {
    svg.setAttribute('class', className);
  }
  for (const [key, val] of Object.entries(attrs)) {
    svg.setAttribute(key, String(val));
  }
  for (const child of children) {
    svg.appendChild(child);
  }
  return svg;
}

function el(tag, attrs) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

/**
 * Fortis faceted shield emblem matching the reference header logo.
 */
export function createFortisMark(className = 'brand-mark') {
  return createSvg('0 0 32 32', className, [
    el('path', {
      d: 'M16 3L27 7.5V16.2C27 22.8 22.2 27.6 16 29.5C9.8 27.6 5 22.8 5 16.2V7.5L16 3Z',
      fill: 'rgba(130, 174, 218, 0.14)',
      stroke: 'currentColor',
      'stroke-width': '1.75'
    }),
    el('path', {
      d: 'M16 3V29.5C22.2 27.6 27 22.8 27 16.2V7.5L16 3Z',
      fill: 'rgba(130, 174, 218, 0.22)'
    }),
    el('path', {
      d: 'M16 8.5L22 11V16C22 19.9 19.3 22.8 16 24.2C12.7 22.8 10 19.9 10 16V11L16 8.5Z',
      fill: 'var(--accent)',
      opacity: '0.9'
    })
  ]);
}

export function createShieldCheckIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('path', {
      d: 'M12 3l8 3.2v5.4c0 5.1-3.4 9.1-8 10.6-4.6-1.5-8-5.5-8-10.6V6.2L12 3z',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linejoin': 'round'
    }),
    el('path', {
      d: 'M9 12.2l2.1 2.1 4-4.2',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    })
  ]);
}

export function createLayersIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('path', {
      d: 'M12 3.5L3.5 8l8.5 4.5L20.5 8 12 3.5z',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linejoin': 'round'
    }),
    el('path', {
      d: 'M3.5 12.2l8.5 4.5 8.5-4.5M3.5 16.4l8.5 4.5 8.5-4.5',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    })
  ]);
}

export function createBoltIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('path', {
      d: 'M13.2 2.8L5.5 13h6.2l-1.1 8.2L18.5 11h-6.2l.9-8.2z',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linejoin': 'round'
    })
  ]);
}

export function createLockIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('rect', {
      x: '5',
      y: '10.5',
      width: '14',
      height: '9.5',
      rx: '2.2',
      stroke: 'currentColor',
      'stroke-width': '1.6'
    }),
    el('path', {
      d: 'M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round'
    }),
    el('circle', { cx: '12', cy: '15.2', r: '1.1', fill: 'currentColor' })
  ]);
}

export function createCubeIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('path', {
      d: 'M12 3l7.5 4.3v9.4L12 21l-7.5-4.3V7.3L12 3z',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linejoin': 'round'
    }),
    el('path', {
      d: 'M12 12l7.5-4.7M12 12v9M12 12L4.5 7.3',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linejoin': 'round'
    })
  ]);
}

export function createShieldOutlineIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('path', {
      d: 'M12 3l8 3.2v5.4c0 5.1-3.4 9.1-8 10.6-4.6-1.5-8-5.5-8-10.6V6.2L12 3z',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linejoin': 'round'
    })
  ]);
}

export function createCopyIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('rect', {
      x: '9',
      y: '9',
      width: '10',
      height: '11',
      rx: '2',
      stroke: 'currentColor',
      'stroke-width': '1.6'
    }),
    el('path', {
      d: 'M6 15H5.5A1.5 1.5 0 0 1 4 13.5v-8A1.5 1.5 0 0 1 5.5 4h8A1.5 1.5 0 0 1 15 5.5V6',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round'
    })
  ]);
}

export function createRefreshIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('path', {
      d: 'M20 11a8 8 0 0 0-14.3-4.6L4 8.2M4 4v4.2h4.2',
      stroke: 'currentColor',
      'stroke-width': '1.7',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }),
    el('path', {
      d: 'M4 13a8 8 0 0 0 14.3 4.6L20 15.8M20 20v-4.2h-4.2',
      stroke: 'currentColor',
      'stroke-width': '1.7',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    })
  ]);
}

export function createEyeIcon(visible = false, className = 'ui-icon') {
  const nodes = [
    el('path', {
      d: 'M2.5 12s3.6-6 9.5-6 9.5 6 9.5 6-3.6 6-9.5 6-9.5-6-9.5-6z',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linejoin': 'round'
    }),
    el('circle', {
      cx: '12',
      cy: '12',
      r: '2.6',
      stroke: 'currentColor',
      'stroke-width': '1.6'
    })
  ];
  if (visible) {
    nodes.push(
      el('path', {
        d: 'M4 4l16 16',
        stroke: 'currentColor',
        'stroke-width': '1.7',
        'stroke-linecap': 'round'
      })
    );
  }
  return createSvg('0 0 24 24', className, nodes);
}

export function createClearIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('path', {
      d: 'M6 6l12 12M18 6L6 18',
      stroke: 'currentColor',
      'stroke-width': '1.7',
      'stroke-linecap': 'round'
    })
  ]);
}

export function createKeyIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('circle', { cx: '8.5', cy: '14.5', r: '3.5', stroke: 'currentColor', 'stroke-width': '1.6' }),
    el('path', {
      d: 'M11.2 12.1L19 4.5M16.5 7l2.5 2.5M14 9.5l2 2',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round'
    })
  ]);
}

export function createClockIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('circle', { cx: '12', cy: '12', r: '8.5', stroke: 'currentColor', 'stroke-width': '1.6' }),
    el('path', {
      d: 'M12 7.5v4.8l3.2 1.8',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round'
    })
  ]);
}

export function createBulbIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('path', {
      d: 'M9 17.5h6M9.8 20h4.4M12 3.5a5.5 5.5 0 0 0-3.5 9.7c.7.6 1.2 1.4 1.3 2.3h4.4c.1-.9.6-1.7 1.3-2.3A5.5 5.5 0 0 0 12 3.5z',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    })
  ]);
}

export function createInfoIcon(className = 'ui-icon-sm') {
  return createSvg('0 0 20 20', className, [
    el('circle', { cx: '10', cy: '10', r: '7.5', stroke: 'currentColor', 'stroke-width': '1.5' }),
    el('path', {
      d: 'M10 9.2v4.3M10 6.5h.01',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round'
    })
  ]);
}

export function createGithubIcon(className = 'ui-icon') {
  return createSvg('0 0 24 24', className, [
    el('path', {
      d: 'M12 2.5a9.5 9.5 0 0 0-3 18.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.4 9.4 0 0 1 5 0c2-1.3 2.8-1 2.8-1 .5 1.4.2 2.5.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A9.5 9.5 0 0 0 12 2.5z',
      fill: 'currentColor'
    })
  ]);
}

export function createMenuIcon(className = 'ui-icon') {
  return createSvg('0 0 20 20', className, [
    el('path', {
      d: 'M3.5 6h13M3.5 10h13M3.5 14h13',
      stroke: 'currentColor',
      'stroke-width': '1.75',
      'stroke-linecap': 'round'
    })
  ]);
}

export function createThemeIcon(theme, className = 'ui-icon') {
  if (theme === 'dark') {
    return createSvg('0 0 20 20', className, [
      el('circle', { cx: '10', cy: '10', r: '3.5', stroke: 'currentColor', 'stroke-width': '1.6' }),
      el('path', {
        d: 'M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4',
        stroke: 'currentColor',
        'stroke-width': '1.5',
        'stroke-linecap': 'round'
      })
    ]);
  }
  return createSvg('0 0 20 20', className, [
    el('path', {
      d: 'M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2a6.5 6.5 0 1 0 8.4 8.4z',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linejoin': 'round'
    })
  ]);
}
