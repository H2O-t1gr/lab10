const STORAGE_KEY = 'preferredLanguage';
const LANGUAGES = ['en', 'uk'];
const REQUEST_URL = 'https://semegenkep.github.io/json/example.json';

const header = document.querySelector('header');
const section = document.querySelector('section');
const modal = document.getElementById('language-modal');
const catalog = document.getElementById('catalog-container');
const selector = document.getElementById('language-selector');
const languageLabel = document.getElementById('language-label');

let heroes = null;
let loadState = 'loading';

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function translateData(category, value) {
  const dictionary = i18next.t(`data.${category}`, { returnObjects: true });
  return dictionary[value] ?? value;
}

function render() {
  document.documentElement.lang = i18next.language;
  document.title = i18next.t('pageTitle');
  languageLabel.textContent = i18next.t('languageLabel');
  selector.value = i18next.language;
  header.replaceChildren();
  section.replaceChildren();

  if (loadState !== 'loaded') {
    const message = element('p', i18next.t(`status.${loadState}`));
    message.className = `status-message${loadState === 'error' ? ' error' : ''}`;
    section.append(message);
    return;
  }

  header.append(
    element('h1', translateData('squadName', heroes.squadName)),
    element('p', `${i18next.t('header.hometown')}: ${translateData('homeTown', heroes.homeTown)} // ${i18next.t('header.formed')}: ${heroes.formed}`)
  );

  for (const hero of heroes.members) {
    const article = element('article');
    const powers = element('ul');
    for (const power of hero.powers) {
      powers.append(element('li', translateData('powers', power)));
    }
    article.append(
      element('h2', translateData('names', hero.name)),
      element('p', `${i18next.t('hero.secretIdentity')}: ${translateData('identities', hero.secretIdentity)}`),
      element('p', `${i18next.t('hero.age')}: ${hero.age}`),
      element('p', `${i18next.t('hero.superpowers')}:`),
      powers
    );
    section.append(article);
  }
}

function loadHeroes() {
  const request = new XMLHttpRequest();
  request.open('GET', REQUEST_URL);
  request.responseType = 'json';
  request.timeout = 15000;

  request.onload = () => {
    heroes = request.response;
    loadState = request.status >= 200 && request.status < 300 && Array.isArray(heroes?.members)
      ? 'loaded' : 'error';
    render();
  };
  request.onerror = request.ontimeout = () => {
    loadState = 'error';
    render();
  };
  request.send();
}

function savedLanguage() {
  try {
    const language = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.includes(language) ? language : null;
  } catch {
    return null;
  }
}

async function setLanguage(language) {
  if (!LANGUAGES.includes(language)) return;
  await i18next.changeLanguage(language);
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // The selected language still works if browser storage is unavailable.
  }
  modal.classList.add('hidden');
  catalog.classList.remove('hidden');
  render();
}

async function init() {
  try {
    const resources = {};
    for (const language of LANGUAGES) {
      const response = await fetch(`./locales/${language}.json`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      resources[language] = { translation: await response.json() };
    }

    const language = savedLanguage();
    await i18next.init({ lng: language || 'en', fallbackLng: 'en', resources });

    document.querySelectorAll('.lang-btn').forEach(button => {
      button.addEventListener('click', () => setLanguage(button.dataset.lang));
    });
    selector.addEventListener('change', () => setLanguage(selector.value));

    modal.classList.toggle('hidden', Boolean(language));
    catalog.classList.toggle('hidden', !language);
    render();
    loadHeroes();
  } catch (error) {
    modal.classList.add('hidden');
    catalog.classList.remove('hidden');
    const message = element('p', 'Не вдалося завантажити переклади. Запустіть сторінку через Live Server і перевірте інтернет. / Could not load translations. Use Live Server and check your connection.');
    message.className = 'status-message error';
    section.replaceChildren(message);
    console.error(error);
  }
}

init();
