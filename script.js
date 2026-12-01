const STORAGE_KEY = 'preferredLanguage';
const SUPPORTED_LANGUAGES = ['en', 'uk'];
const REQUEST_URL = 'https://semegenkep.github.io/json/example.json';

const FALLBACK_TRANSLATIONS = {
  en: {
    pageTitle: 'Our superheroes',
    languageLabel: 'Language:',
    header: {
      hometown: 'Hometown',
      formed: 'Formed'
    },
    hero: {
      secretIdentity: 'Secret identity',
      age: 'Age',
      superpowers: 'Superpowers'
    },
    status: {
      loading: 'Loading superheroes...',
      error: 'Failed to load superhero data. Please check your internet connection and reload the page.'
    },
    data: {
      squadName: { 'Super Hero Squad': 'Super Hero Squad' },
      homeTown: { 'Metro City': 'Metro City' },
      names: {
        'Molecule Man': 'Molecule Man',
        'Madame Uppercut': 'Madame Uppercut',
        'Eternal Flame': 'Eternal Flame'
      },
      identities: {
        'Dan Jukes': 'Dan Jukes',
        'Jane Wilson': 'Jane Wilson',
        Unknown: 'Unknown'
      },
      powers: {
        'Radiation resistance': 'Radiation resistance',
        'Turning tiny': 'Turning tiny',
        'Radiation blast': 'Radiation blast',
        'Million tonne punch': 'Million tonne punch',
        'Damage resistance': 'Damage resistance',
        'Superhuman reflexes': 'Superhuman reflexes',
        Immortality: 'Immortality',
        'Heat Immunity': 'Heat Immunity',
        Inferno: 'Inferno',
        Teleportation: 'Teleportation',
        'Interdimensional travel': 'Interdimensional travel'
      }
    }
  },
  uk: {
    pageTitle: 'Наші супергерої',
    languageLabel: 'Мова:',
    header: {
      hometown: 'Рідне місто',
      formed: 'Засновано'
    },
    hero: {
      secretIdentity: 'Таємна особистість',
      age: 'Вік',
      superpowers: 'Суперсили'
    },
    status: {
      loading: 'Завантаження супергероїв...',
      error: 'Не вдалося завантажити дані про супергероїв. Перевірте підключення до інтернету та оновіть сторінку.'
    },
    data: {
      squadName: { 'Super Hero Squad': 'Загін супергероїв' },
      homeTown: { 'Metro City': 'Метро-Сіті' },
      names: {
        'Molecule Man': 'Людина-Молекула',
        'Madame Uppercut': 'Мадам Аперкот',
        'Eternal Flame': "Вічне Полум'я"
      },
      identities: {
        'Dan Jukes': 'Ден Джукс',
        'Jane Wilson': 'Джейн Вілсон',
        Unknown: 'Невідомо'
      },
      powers: {
        'Radiation resistance': 'Стійкість до радіації',
        'Turning tiny': 'Зменшення до крихітних розмірів',
        'Radiation blast': 'Радіаційний вибух',
        'Million tonne punch': 'Удар силою мільйон тонн',
        'Damage resistance': 'Стійкість до пошкоджень',
        'Superhuman reflexes': 'Надлюдські рефлекси',
        Immortality: 'Безсмертя',
        'Heat Immunity': 'Імунітет до спеки',
        Inferno: 'Інферно',
        Teleportation: 'Телепортація',
        'Interdimensional travel': 'Міжвимірні подорожі'
      }
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('header');
  const section = document.querySelector('section');
  const languageModal = document.getElementById('language-modal');
  const catalogContainer = document.getElementById('catalog-container');
  const languageSelector = document.getElementById('language-selector');
  const languageLabel = document.getElementById('language-label');
  const modalButtons = document.querySelectorAll('.lang-btn');

  let superHeroesData = null;
  let loadState = 'idle'; // 'idle' | 'loading' | 'loaded' | 'error'
  let currentLanguage = 'en';
  let loadedResources = null;

  function getSavedLanguage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return SUPPORTED_LANGUAGES.includes(saved) ? saved : null;
    } catch {
      return null;
    }
  }

  function saveLanguage(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
    }
  }

  async function loadLocaleFile(lang) {
    try {
      const response = await fetch(`./locales/${lang}.json`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } catch {
      return FALLBACK_TRANSLATIONS[lang];
    }
  }

  async function buildResources() {
    const [enTranslation, ukTranslation] = await Promise.all([
      loadLocaleFile('en'),
      loadLocaleFile('uk')
    ]);

    return {
      en: { translation: enTranslation },
      uk: { translation: ukTranslation }
    };
  }

  function getNestedValue(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function translate(key, options) {
    if (window.i18next && window.i18next.isInitialized) {
      return window.i18next.t(key, options);
    }
    const dict = (loadedResources && loadedResources[currentLanguage]?.translation) || FALLBACK_TRANSLATIONS[currentLanguage];
    const value = getNestedValue(dict, key);
    return value !== undefined ? value : key;
  }

  function translateDataValue(category, rawValue) {
    const dictionary = translate(`data.${category}`, { returnObjects: true });
    if (dictionary && typeof dictionary === 'object' && dictionary[rawValue]) {
      return dictionary[rawValue];
    }
    return rawValue;
  }

  function populateHeader(superHeroes) {
    const heading = document.createElement('h1');
    heading.textContent = translateDataValue('squadName', superHeroes.squadName);

    const description = document.createElement('p');
    const homeTownLabel = translate('header.hometown');
    const formedLabel = translate('header.formed');
    const homeTownValue = translateDataValue('homeTown', superHeroes.homeTown);
    description.textContent = `${homeTownLabel}: ${homeTownValue} // ${formedLabel}: ${superHeroes.formed}`;

    header.replaceChildren(heading, description);
  }

  function showHeroes(superHeroes) {
    section.replaceChildren();

    for (const hero of superHeroes.members) {
      const article = document.createElement('article');
      const name = document.createElement('h2');
      const identity = document.createElement('p');
      const age = document.createElement('p');
      const powersLabel = document.createElement('p');
      const powersList = document.createElement('ul');

      name.textContent = translateDataValue('names', hero.name);
      identity.textContent = `${translate('hero.secretIdentity')}: ${translateDataValue('identities', hero.secretIdentity)}`;
      age.textContent = `${translate('hero.age')}: ${hero.age}`;
      powersLabel.textContent = `${translate('hero.superpowers')}:`;

      for (const power of hero.powers) {
        const item = document.createElement('li');
        item.textContent = translateDataValue('powers', power);
        powersList.appendChild(item);
      }

      article.append(name, identity, age, powersLabel, powersList);
      section.appendChild(article);
    }
  }

  function renderStatus(message, isError = false) {
    header.replaceChildren();
    const statusEl = document.createElement('p');
    statusEl.className = isError ? 'status-message error' : 'status-message';
    statusEl.textContent = message;
    section.replaceChildren(statusEl);
  }

  function updateContent() {
    document.documentElement.lang = currentLanguage;
    document.title = translate('pageTitle');
    languageLabel.textContent = translate('languageLabel');
    languageSelector.value = currentLanguage;

    if (loadState === 'loaded' && superHeroesData) {
      populateHeader(superHeroesData);
      showHeroes(superHeroesData);
    } else if (loadState === 'loading') {
      renderStatus(translate('status.loading'));
    } else if (loadState === 'error') {
      renderStatus(translate('status.error'), true);
    }
  }

  function fetchSuperHeroes() {
    if (loadState === 'loading' || loadState === 'loaded') {
      return;
    }

    loadState = 'loading';
    updateContent();

    const request = new XMLHttpRequest();
    request.open('GET', REQUEST_URL);
    request.responseType = 'json';

    request.onload = function () {
      if (request.status >= 200 && request.status < 300 && request.response) {
        superHeroesData = request.response;
        loadState = 'loaded';
      } else {
        loadState = 'error';
      }
      updateContent();
    };

    request.onerror = function () {
      loadState = 'error';
      updateContent();
    };

    request.send();
  }

  function setLanguage(lang, onComplete) {
    if (!SUPPORTED_LANGUAGES.includes(lang)) {
      return;
    }

    currentLanguage = lang;
    saveLanguage(lang);

    const applyUpdate = () => {
      updateContent();
      if (typeof onComplete === 'function') {
        onComplete();
      }
    };

    if (window.i18next && window.i18next.isInitialized) {
      window.i18next.changeLanguage(lang, applyUpdate);
    } else {
      applyUpdate();
    }
  }

  function showCatalog() {
    languageModal.classList.add('hidden');
    catalogContainer.classList.remove('hidden');
    updateContent();
    fetchSuperHeroes();
  }

  function showModal() {
    catalogContainer.classList.add('hidden');
    languageModal.classList.remove('hidden');
  }

  async function initApp() {
    loadedResources = await buildResources();
    const savedLanguage = getSavedLanguage();
    currentLanguage = savedLanguage || 'en';

    const finishInit = () => {
      if (savedLanguage) {
        showCatalog();
      } else {
        showModal();
      }
    };

    if (window.i18next) {
      window.i18next.init(
        {
          lng: currentLanguage,
          fallbackLng: 'en',
          debug: false,
          resources: loadedResources
        },
        (err) => {
          if (err) {
            console.error('i18next init error:', err);
          }
          finishInit();
        }
      );
    } else {
      finishInit();
    }
  }

  modalButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedLanguage = button.dataset.lang;
      setLanguage(selectedLanguage, showCatalog);
    });
  });

  languageSelector.addEventListener('change', function () {
    setLanguage(this.value);
  });

  initApp();
});
