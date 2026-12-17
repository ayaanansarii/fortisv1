let engineInstance = null;
let loadPromise = null;

/**
 * Registers zxcvbn dictionaries into the singleton engine.
 * Used both by lazy browser loading and synchronous Vitest setup.
 */
export function initZxcvbnEngine({ ZxcvbnFactory, translations, graphs, dictionary }) {
  engineInstance = new ZxcvbnFactory({
    translations,
    graphs,
    dictionary
  });
  return engineInstance;
}

export function getZxcvbnEngine() {
  return engineInstance;
}

/**
 * Dynamically imports zxcvbn core and dictionaries on demand so initial page loads
 * (such as /) do not download offline dictionary data upfront.
 */
export async function ensureZxcvbnReady() {
  if (engineInstance) {
    return engineInstance;
  }
  if (!loadPromise) {
    loadPromise = Promise.all([
      import('@zxcvbn-ts/core'),
      import('@zxcvbn-ts/language-common'),
      import('@zxcvbn-ts/language-en')
    ]).then(([core, common, en]) =>
      initZxcvbnEngine({
        ZxcvbnFactory: core.ZxcvbnFactory,
        translations: en.translations,
        graphs: common.adjacencyGraphs,
        dictionary: {
          ...common.dictionary,
          ...en.dictionary
        }
      })
    );
  }
  return loadPromise;
}
