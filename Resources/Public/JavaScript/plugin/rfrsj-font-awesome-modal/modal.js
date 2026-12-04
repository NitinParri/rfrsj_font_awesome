const iconGroups = { faIcons: [], faBrands: [] };
const catMap = {
  brands: { prefix: 'fa-brands', hasWeight: false, iconsGroup: 'faBrands' },
  classic: { prefix: '', hasWeight: true, iconsGroup: 'faIcons' },
  sharp: { prefix: 'fa-sharp', hasWeight: true, iconsGroup: 'faIcons' },
  duotone: { prefix: 'fa-duotone', hasWeight: true, iconsGroup: 'faIcons' },
  sharpduotone: { prefix: 'fa-sharp-duotone', hasWeight: true, iconsGroup: 'faIcons' },
};
const optionNames = ['faSize', 'faAnimate', 'faRotate', 'faPull'];
const iconSection = document.querySelector('#faIcons');
const catButtons = document.querySelectorAll('#faCatGrp button[data-cat]');
const weightButtons = document.querySelectorAll('#faWtGrp button[data-wt]');
const searchInput = document.querySelector('input[name="search"]');

let activeCat = null;
let activeWeight = null;

const loadIconGroups = async () => {
  const [icons, brands] = await Promise.all([
    fetch('./icons.json').then((response) => response.json()),
    fetch('./brands.json').then((response) => response.json()),
  ]);

  iconGroups.faIcons = icons;
  iconGroups.faBrands = brands;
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

const applySearch = () => {
  const value = searchInput.value.trim().toLowerCase().replace(/\s+/g, '-');
  iconSection.childNodes.forEach((item) => {
    const name = item.firstElementChild?.dataset.name ?? '';
    item.style.display = value === '' || name.includes(value) ? '' : 'none';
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

const setPressed = (button, pressed, inactiveClass) => {
  button.classList.toggle('active', pressed);
  button.classList.toggle('btn-light', pressed);
  button.classList.toggle(inactiveClass, !pressed);
  button.setAttribute('aria-pressed', String(pressed));
};

const syncWeightButtons = () => {
  const { hasWeight } = catMap[activeCat];
  weightButtons.forEach((button) => {
    button.disabled = !hasWeight;
    if (!hasWeight) {
      setPressed(button, false, 'btn-outline-secondary');
    }
  });

  if (!hasWeight) {
    activeWeight = null;
  }
};

const onCategoryClick = (event) => {
  const clicked = event.currentTarget;
  catButtons.forEach((button) => {
    setPressed(button, button === clicked, 'btn-dark');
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
    setPressed(button, button === clicked, 'btn-outline-secondary');
  });
  activeWeight = clicked.dataset.wt;
  triggerIcons();
};

const onIconClick = (event) => {
  const link = event.target.closest('a[data-icon]');
  if (link === null) {
    return;
  }

  event.preventDefault();
  const classes = [link.dataset.icon];
  optionNames.forEach((name) => {
    const { value } = document.querySelector(`[name="${name}"]`);
    if (value !== '') {
      classes.push(value);
    }
  });

  if (document.querySelector('[name="faWidthAuto"]').checked) {
    classes.push('fa-width-auto');
  }

  const detail = { classes, faList: document.querySelector('[name="faList"]').checked };
  window.dispatchEvent(new CustomEvent('rfrsj-font-awesome:selected', { detail }));
};

catButtons.forEach((button) => button.addEventListener('click', onCategoryClick));
weightButtons.forEach((button) => button.addEventListener('click', onWeightClick));
searchInput.addEventListener('input', applySearch);
iconSection.addEventListener('click', onIconClick);

try {
  await loadIconGroups();
  document.querySelector('[data-cat="classic"]').click();
} catch (error) {
  const message = document.createElement('div');
  message.className = 'col-12 text-center text-danger p-3';
  message.textContent = `Could not load the icon lists: ${error.message}`;
  iconSection.replaceChildren(message);
}
