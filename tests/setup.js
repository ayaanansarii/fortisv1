import { ZxcvbnFactory } from '@zxcvbn-ts/core';
import { adjacencyGraphs, dictionary as commonDictionary } from '@zxcvbn-ts/language-common';
import { dictionary as enDictionary, translations as enTranslations } from '@zxcvbn-ts/language-en';
import effWords from '../src/assets/wordlists/eff-large-wordlist.json' with { type: 'json' };
import { initZxcvbnEngine } from '../src/core/analysis/zxcvbnEngine.js';
import { initWordlist } from '../src/core/passphrase/wordlist.js';

initZxcvbnEngine({
  ZxcvbnFactory,
  translations: enTranslations,
  graphs: adjacencyGraphs,
  dictionary: {
    ...commonDictionary,
    ...enDictionary
  }
});

initWordlist(effWords);
