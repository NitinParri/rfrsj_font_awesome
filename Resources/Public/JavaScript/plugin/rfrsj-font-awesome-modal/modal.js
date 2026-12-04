const iconGroups = { faIcons: [], faBrands: [] };
const searchTerms = new Map();
const aliasNames = new Map();
const catMap = {
  brands: { prefix: 'fa-brands', hasWeight: false, iconsGroup: 'faBrands' },
  classic: { prefix: '', hasWeight: true, iconsGroup: 'faIcons' },
  sharp: { prefix: 'fa-sharp', hasWeight: true, iconsGroup: 'faIcons' },
  duotone: { prefix: 'fa-duotone', hasWeight: true, iconsGroup: 'faIcons' },
  sharpduotone: { prefix: 'fa-sharp-duotone', hasWeight: true, iconsGroup: 'faIcons' },
};
const optionNames = ['faSize', 'faAnimate', 'faRotate', 'faPull'];
const storageKey = 'rfrsj-font-awesome:last-choice';
const params = new URLSearchParams(window.location.search);
const isEditMode = params.has('classes');
const iconSection = document.querySelector('#faIcons');
const catButtons = document.querySelectorAll('#faCatGrp button[data-cat]');
const weightButtons = document.querySelectorAll('#faWtGrp button[data-wt]');
const searchInput = document.querySelector('input[name="search"]');

let activeCat = null;
let activeWeight = null;
let exactName = null;
let editName = null;
let editIcon = null;

const loadStylesheet = (href) =>
  new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.addEventListener('load', resolve, { once: true });
    link.addEventListener('error', resolve, { once: true });
    document.head.prepend(link);
  });

const copyInlineStyles = () => {
  const css = Array.from(window.parent.document.styleSheets)
    .filter((sheet) => sheet.ownerNode?.localName === 'style')
    .map((sheet) => Array.from(sheet.cssRules, (rule) => rule.cssText).join('\n'))
    .join('\n');
  if (css === '') {
    return;
  }

  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
};

const applyBackendStyles = async () => {
  const root = document.documentElement;

  try {
    const { colorScheme, theme } = window.parent.document.documentElement.dataset;
    if (colorScheme !== undefined) {
      root.dataset.colorScheme = colorScheme;
    }

    if (theme !== undefined) {
      root.dataset.theme = theme;
    }

    const backendCss = window.parent.TYPO3?.settings?.cssUrls?.backend;
    if (typeof backendCss === 'string' && backendCss !== '') {
      const backendUrl = new URL(backendCss, window.location.href);
      const webfontsUrl = new URL('webfonts.css', backendUrl);
      await Promise.all([loadStylesheet(webfontsUrl.href), loadStylesheet(backendUrl.href)]);
    }

    copyInlineStyles();
  } finally {
    root.dataset.stylesLoaded = '';
  }
};

const applyBackendLanguage = () => {
  const { lang, dir } = window.parent.document.documentElement;
  if (lang !== '') {
    document.documentElement.lang = lang;
  }

  if (dir !== '') {
    document.documentElement.dir = dir;
  }
};

const loadIconGroups = async () => {
  const response = await fetch('./icons.json');
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const { classic, brands, aliases } = await response.json();
  [...classic, ...brands].forEach(([name, terms]) => searchTerms.set(name, terms));
  Object.entries(aliases).forEach(([alias, name]) => aliasNames.set(alias, name));

  iconGroups.faIcons = Array.from(classic, ([name]) => name);
  iconGroups.faBrands = Array.from(brands, ([name]) => name);
};

const readLastChoice = () => {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey) ?? 'null');
  } catch {
    return null;
  }
};

const storeLastChoice = () => {
  const options = {};
  optionNames.forEach((name) => {
    options[name] = document.querySelector(`[name="${name}"]`).value;
  });

  const choice = {
    cat: activeCat,
    weight: activeWeight,
    options,
    widthAuto: document.querySelector('[name="faWidthAuto"]').checked,
    list: document.querySelector('[name="faList"]').checked,
  };

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(choice));
  } catch {}
};

const buildPrefix = () => {
  if (activeCat === null) {
    return null;
  }

  const { prefix, hasWeight } = catMap[activeCat];
  if (!hasWeight) {
    return 'fa-brands';
  }

  if (activeWeight === null) {
    return null;
  }

  return prefix === '' ? activeWeight : `${activeWeight} ${prefix}`;
};

const normalize = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, ' ');

const applySearch = () => {
  const query = normalize(searchInput.value);
  iconSection.childNodes.forEach((item) => {
    const name = item.firstElementChild?.dataset.name ?? '';
    if (exactName !== null) {
      item.style.display = name === exactName ? '' : 'none';
      item.style.order = '';
      return;
    }

    const nameMatch = normalize(name).includes(query);
    const visible = nameMatch || (searchTerms.get(name) ?? '').includes(query);
    item.style.display = visible ? '' : 'none';
    item.style.order = nameMatch ? '' : '1';
  });
};

const renderIcons = (names, prefix) => {
  iconSection.innerHTML = names
    .map((name) => {
      const classes = `${prefix} fa-${name}`;
      const label = name.replaceAll('-', ' ');

      return `<div class="col"><a href="#" class="p-2" data-icon="${classes}" data-name="${name}"><i class="${classes}"></i>${label}</a></div>`;
    })
    .join('');
};

const triggerIcons = () => {
  const prefix = buildPrefix();
  if (prefix === null) {
    return;
  }

  renderIcons(iconGroups[catMap[activeCat].iconsGroup], prefix);
  applySearch();
};

const setPressed = (button, pressed) => {
  button.classList.toggle('active', pressed);
  button.classList.toggle('btn-primary', pressed);
  button.classList.toggle('btn-default', !pressed);
  button.setAttribute('aria-pressed', String(pressed));
};

const syncWeightButtons = () => {
  const { hasWeight } = catMap[activeCat];
  weightButtons.forEach((button) => {
    button.disabled = !hasWeight;
    if (!hasWeight) {
      setPressed(button, false);
    }
  });

  if (!hasWeight) {
    activeWeight = null;
  }
};

const onCategoryClick = (event) => {
  const clicked = event.currentTarget;
  catButtons.forEach((button) => {
    setPressed(button, button === clicked);
  });
  activeCat = clicked.dataset.cat;
  syncWeightButtons();

  if (catMap[activeCat].hasWeight && activeWeight === null) {
    document.querySelector('[data-wt="fa-solid"]').click();
    return;
  }

  triggerIcons();
};

const onWeightClick = (event) => {
  const clicked = event.currentTarget;
  if (clicked.disabled) {
    return;
  }

  weightButtons.forEach((button) => {
    setPressed(button, button === clicked);
  });
  activeWeight = clicked.dataset.wt;
  triggerIcons();
};

const onSearchInput = () => {
  exactName = null;
  applySearch();
};

const selectIcon = (icon) => {
  const classes = [icon];
  optionNames.forEach((name) => {
    const { value } = document.querySelector(`[name="${name}"]`);
    if (value !== '') {
      classes.push(value);
    }
  });

  if (document.querySelector('[name="faWidthAuto"]').checked) {
    classes.push('fa-width-auto');
  }

  if (!isEditMode) {
    storeLastChoice();
  }

  const detail = { classes, faList: document.querySelector('[name="faList"]').checked };
  window.dispatchEvent(new CustomEvent('rfrsj-font-awesome:selected', { detail }));
};

const onIconClick = (event) => {
  const link = event.target.closest('a[data-icon]');
  if (link === null) {
    return;
  }

  event.preventDefault();
  selectIcon(link.dataset.icon);
};

const onSave = () => {
  if (editName === null) {
    return;
  }

  const link = iconSection.querySelector(`a[data-name="${editName}"]`);
  selectIcon(link?.dataset.icon ?? editIcon);
};

const applyLastChoice = () => {
  const choice = readLastChoice();
  if (choice === null || typeof choice !== 'object') {
    return 'classic';
  }

  optionNames.forEach((name) => {
    const select = document.querySelector(`[name="${name}"]`);
    const value = choice.options?.[name];
    if (Array.from(select.options, (option) => option.value).includes(value)) {
      select.value = value;
    }
  });

  document.querySelector('[name="faWidthAuto"]').checked = choice.widthAuto === true;
  document.querySelector('[name="faList"]').checked = choice.list === true;

  const weightButton = Array.from(weightButtons).find(
    (button) => button.dataset.wt === choice.weight,
  );
  if (weightButton !== undefined) {
    activeWeight = choice.weight;
    weightButtons.forEach((button) => {
      setPressed(button, button === weightButton);
    });
  }

  return Object.hasOwn(catMap, choice.cat) ? choice.cat : 'classic';
};

const applyEditState = () => {
  const classes = (params.get('classes') ?? '')
    .split(' ')
    .filter((name) => /^fa-[a-z0-9-]+$/.test(name));
  const knownClasses = new Set(['fa-width-auto']);

  optionNames.forEach((name) => {
    const select = document.querySelector(`[name="${name}"]`);
    const values = Array.from(select.options, (option) => option.value);
    values.forEach((value) => knownClasses.add(value));

    const match = values.find((value) => value !== '' && classes.includes(value));
    if (match !== undefined) {
      select.value = match;
    }
  });

  document.querySelector('[name="faWidthAuto"]').checked = classes.includes('fa-width-auto');
  document.querySelector('[name="faList"]').checked = params.get('list') === '1';

  const weights = Array.from(weightButtons, (button) => button.dataset.wt);
  weights.forEach((weight) => knownClasses.add(weight));
  const weight = weights.find((value) => classes.includes(value));
  if (weight !== undefined) {
    activeWeight = weight;
    weightButtons.forEach((button) => {
      setPressed(button, button.dataset.wt === weight);
    });
  }

  const categories = Object.keys(catMap);
  categories.forEach((key) => knownClasses.add(catMap[key].prefix));
  const category = categories.find((key) => {
    const { prefix } = catMap[key];

    return prefix !== '' && classes.includes(prefix);
  });

  const name = classes.find((value) => !knownClasses.has(value));
  if (name !== undefined) {
    const iconName = name.slice(3);
    exactName = aliasNames.get(iconName) ?? iconName;
    editName = exactName;
    editIcon = [weight, catMap[category]?.prefix, `fa-${exactName}`]
      .filter((value) => value !== undefined && value !== '')
      .join(' ');
    searchInput.value = exactName.replaceAll('-', ' ');
  }

  return category ?? 'classic';
};

applyBackendLanguage();
applyBackendStyles();

catButtons.forEach((button) => button.addEventListener('click', onCategoryClick));
weightButtons.forEach((button) => button.addEventListener('click', onWeightClick));
searchInput.addEventListener('input', onSearchInput);
iconSection.addEventListener('click', onIconClick);
window.addEventListener('rfrsj-font-awesome:save', onSave);

try {
  await loadIconGroups();
  const category = isEditMode ? applyEditState() : applyLastChoice();
  document.querySelector(`[data-cat="${category}"]`).click();
} catch (error) {
  document.querySelector('#faErrorDetail').textContent = error.message;
  document.querySelector('#faError').hidden = false;
  iconSection.replaceChildren();
}
