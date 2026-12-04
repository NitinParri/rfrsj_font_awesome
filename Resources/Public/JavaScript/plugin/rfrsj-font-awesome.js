import { Plugin } from '@ckeditor/ckeditor5-core';
import { IconPencil, IconRemove } from '@ckeditor/ckeditor5-icons';
import { ButtonView } from '@ckeditor/ckeditor5-ui';
import {
  Widget,
  WidgetToolbarRepository,
  isWidget,
  toWidget,
  viewToModelPositionOutsideModelElement,
} from '@ckeditor/ckeditor5-widget';
import Modal from '@typo3/backend/modal.js';
import labels from '~labels/rfrsj_font_awesome.modal';

const faIcon =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path fill="#9ebf43" d="M542.5,340l77.125-173.625c1.875-4.25,2.875-8.75,2.875-13.375,0-18.25-14.75-33-33-33H117.125c18.25-11.5,30.375-31.875,30.375-55C147.5,29.125,118.375,0,82.5,0S17.5,29.125,17.5,65c0,20.875,9.75,39.375,25,51.25v523.75h80v-80h467c18.250,0,33-14.75,33-33,0-4.625-1-9.125-2.875-13.375l-77.125-173.625ZM428.3742065,334.8125v-.2501221c-30.5,50.125-105.5,138.625061-203,87.625061-20.5,45-22.75,76.875061-22.75,76.875061l-21.5-3.5c8.625-30.75,23.75-57.875,37.625-78.25,1.125-2.125,10.75-18.625,35.25-35.25,0,0-19.5,6.875-36.625,27.375-4.249939-28.625-7.374939-114.875,99.250061-141.75,128.625-32.5,142.249939-86.75,142.249939-86.75,0,0,.75,102.75-30.5,153.875Z"/></svg>';
const modelName = 'rfrsjFontAwesomeIcon';

const parseClasses = (value) =>
  String(value ?? '')
    .split(/\s+/)
    .filter((name) => /^[a-z0-9-]+$/.test(name));

const hasIconClass = (classes) => classes.some((name) => name.startsWith('fa-'));

const isIconWidget = (viewElement) => viewElement?.getCustomProperty?.(modelName) === true;

const translateModal = (doc) => {
  doc.querySelectorAll('[data-label]').forEach((element) => {
    const text = labels.get(element.dataset.label);
    if (text !== '') {
      element.textContent = text;
    }
  });
};

const createEditButtons = (getWindow) => [
  {
    text: labels.get('modal.cancel'),
    btnClass: 'btn-default',
    name: 'cancel',
    trigger: (event, modalElement) => modalElement.hideModal(),
  },
  {
    text: labels.get('modal.save'),
    btnClass: 'btn-primary',
    name: 'save',
    trigger: () => getWindow()?.dispatchEvent(new CustomEvent('rfrsj-font-awesome:save')),
  },
];

const restoreSelection = (editor, select) => {
  const viewDocument = editor.editing.view.document;
  const apply = () => editor.model.change(select);

  if (viewDocument.isFocused) {
    apply();
    return;
  }

  viewDocument.once('change:isFocused', (event, name, isFocused) => {
    if (isFocused) {
      setTimeout(apply);
    }
  });
};

const createIconView = (writer, modelElement, withSpace) => {
  const icon = writer.createContainerElement('i', {
    class: modelElement.getAttribute('faClasses'),
  });
  if (withSpace) {
    writer.insert(writer.createPositionAt(icon, 0), writer.createText('\u00a0'));
  }

  if (modelElement.getAttribute('faList') !== true) {
    return icon;
  }

  return writer.createContainerElement('span', { class: 'fa-li' }, [icon]);
};

const findListIcon = (span) => {
  const children = Array.from(span.getChildren()).filter(
    (child) => !child.is('$text') || child.data.trim() !== '',
  );

  return children.length === 1 && children[0].is('element', 'i') ? children[0] : null;
};

const upcastIcon = (data, conversionApi, isList) => {
  const { viewItem } = data;
  const { consumable, writer } = conversionApi;
  if (isList && !viewItem.hasClass('fa-li')) {
    return;
  }

  const iconElement = isList ? findListIcon(viewItem) : viewItem;
  if (iconElement === null || !consumable.test(viewItem, { name: true })) {
    return;
  }

  const classes = Array.from(iconElement.getClassNames());
  if (!hasIconClass(classes)) {
    return;
  }

  const modelElement = writer.createElement(modelName, {
    faClasses: parseClasses(classes.join(' ')).join(' '),
    faList: isList,
  });
  if (!conversionApi.safeInsert(modelElement, data.modelCursor)) {
    return;
  }

  consumable.consume(viewItem, { name: true, classes: Array.from(viewItem.getClassNames()) });
  conversionApi.updateConversionResult(modelElement, data);
};

export class RfrsjFontAwesome extends Plugin {
  static pluginName = 'RfrsjFontAwesome';

  static requires = [Widget, WidgetToolbarRepository];

  #config = {};

  init() {
    const { editor } = this;

    this.#config = editor.config.get('ui.RfrsjFontAwesome') ?? {};

    this.#addFontAwesomeCss(document);
    this.#defineSchema();
    this.#defineConverters();
    this.#defineButtons();

    this.listenTo(
      editor.editing.view.document,
      'mousedown',
      (event, data) => {
        const { target } = data;
        if (isIconWidget(target) || target?.findAncestor?.(isIconWidget)) {
          data.preventDefault();
        }
      },
      { priority: 'high' },
    );

    this.listenTo(editor.ui, 'ready', () => {
      editor.ui.getEditableElement()?.addEventListener('contextmenu', (event) => {
        this.#onContextMenu(event);
      });
    });
  }

  afterInit() {
    const { editor } = this;

    editor.plugins.get(WidgetToolbarRepository).register('rfrsjFontAwesome', {
      ariaLabel: labels.get('modal.title'),
      items: ['RfrsjFontAwesomeEdit', 'RfrsjFontAwesomeDelete'],
      getRelatedElement: (selection) => {
        const element = selection.getSelectedElement();

        return isIconWidget(element) && isWidget(element) ? element : null;
      },
    });
  }

  insertIcon(data) {
    const classes = parseClasses(Array.isArray(data?.classes) ? data.classes.join(' ') : data);
    if (!hasIconClass(classes)) {
      return null;
    }

    const { model } = this.editor;

    return model.change((writer) => {
      const fragment = writer.createDocumentFragment();
      const icon = writer.createElement(modelName, {
        faClasses: classes.join(' '),
        faList: data?.faList === true,
      });

      writer.append(icon, fragment);
      writer.appendText(' ', fragment);
      model.insertContent(fragment);

      return model.document.selection.getLastPosition();
    });
  }

  #defineSchema() {
    this.editor.model.schema.register(modelName, {
      inheritAllFrom: '$inlineObject',
      allowAttributes: ['faClasses', 'faList'],
    });
  }

  #defineConverters() {
    const { editor } = this;
    const { conversion } = editor;
    const model = { name: modelName, attributes: ['faClasses', 'faList'] };

    conversion.for('upcast').add((dispatcher) => {
      dispatcher.on('element:span', (event, data, api) => upcastIcon(data, api, true), {
        priority: 'high',
      });
      dispatcher.on('element:i', (event, data, api) => upcastIcon(data, api, false), {
        priority: 'high',
      });
    });

    conversion.for('dataDowncast').elementToElement({
      model,
      view: (modelElement, { writer }) => createIconView(writer, modelElement, true),
    });

    conversion.for('editingDowncast').elementToElement({
      model,
      view: (modelElement, { writer }) => {
        const element = createIconView(writer, modelElement, false);
        writer.setCustomProperty(modelName, true, element);

        return toWidget(element, writer);
      },
    });

    editor.editing.mapper.on(
      'viewToModelPosition',
      viewToModelPositionOutsideModelElement(editor.model, isIconWidget),
    );
  }

  #defineButtons() {
    const { editor } = this;
    const { componentFactory } = editor.ui;

    componentFactory.add(RfrsjFontAwesome.pluginName, () => {
      const button = new ButtonView(editor.locale);
      button.set({ label: labels.get('button.label'), withText: false, icon: faIcon });
      button.on('execute', () => this.#openElementBrowser(null));

      return button;
    });

    componentFactory.add('RfrsjFontAwesomeEdit', () => {
      const button = new ButtonView(editor.locale);
      button.set({
        label: labels.get('context.edit'),
        icon: IconPencil,
        withText: false,
        tooltip: true,
      });
      button.on('execute', () => this.#openElementBrowser(this.#getSelectedIcon()));

      return button;
    });

    componentFactory.add('RfrsjFontAwesomeDelete', () => {
      const button = new ButtonView(editor.locale);
      button.set({
        label: labels.get('context.delete'),
        icon: IconRemove,
        withText: false,
        tooltip: true,
      });
      button.on('execute', () => this.#deleteSelectedIcon());

      return button;
    });
  }

  #getSelectedIcon() {
    const element = this.editor.model.document.selection.getSelectedElement();

    return element?.is('element', modelName) ? element : null;
  }

  #deleteSelectedIcon() {
    const { editor } = this;
    const icon = this.#getSelectedIcon();
    if (icon === null) {
      return;
    }

    const position = editor.model.createPositionBefore(icon);
    editor.model.change((writer) => writer.remove(icon));
    restoreSelection(editor, (writer) => writer.setSelection(position));
    editor.editing.view.focus();
  }

  #onContextMenu(event) {
    const { editor } = this;
    const domWidget = event.target.closest('.ck-widget');
    if (domWidget === null || editor.isReadOnly) {
      return;
    }

    const viewElement = editor.editing.view.domConverter.mapDomToView(domWidget);
    const icon = viewElement ? editor.editing.mapper.toModelElement(viewElement) : undefined;
    if (!icon?.is('element', modelName)) {
      return;
    }

    event.preventDefault();
    editor.model.change((writer) => writer.setSelection(icon, 'on'));
    editor.editing.view.focus();
  }

  #openElementBrowser(icon) {
    const { editor } = this;
    const url = new URL('rfrsj-font-awesome-modal/modal.html', import.meta.url);
    if (icon !== null) {
      url.searchParams.set('classes', icon.getAttribute('faClasses'));
      url.searchParams.set('list', icon.getAttribute('faList') === true ? '1' : '0');
    }

    let select = null;
    let iframeWindow = null;

    const modal = Modal.advanced({
      type: Modal.types.iframe,
      title: labels.get('modal.title'),
      content: `${url.pathname}${url.search}`,
      size: Modal.sizes.large,
      buttons: icon === null ? [] : createEditButtons(() => iframeWindow),
      callback: (modalElement) => {
        const iframe = modalElement.querySelector('iframe');

        iframe.addEventListener(
          'load',
          () => {
            this.#addFontAwesomeCss(iframe.contentDocument);
            translateModal(iframe.contentDocument);
            modalElement.modalTitle = labels.get('modal.title');

            iframeWindow = iframe.contentWindow;
            iframeWindow.addEventListener(
              'rfrsj-font-awesome:selected',
              (event) => {
                select =
                  icon === null ? this.#insert(event.detail) : this.#update(icon, event.detail);
                modalElement.hideModal();
              },
              { once: true },
            );
          },
          { once: true },
        );
      },
    });

    modal.addEventListener(
      'typo3-modal-hidden',
      () => {
        if (select !== null) {
          restoreSelection(editor, select);
        }

        setTimeout(() => editor.editing.view.focus());
      },
      { once: true },
    );
  }

  #insert(data) {
    const position = this.insertIcon(data);

    return position === null ? null : (writer) => writer.setSelection(position);
  }

  #update(icon, data) {
    const classes = parseClasses(Array.isArray(data?.classes) ? data.classes.join(' ') : '');
    if (!hasIconClass(classes)) {
      return null;
    }

    this.editor.model.change((writer) => {
      writer.setAttribute('faClasses', classes.join(' '), icon);
      writer.setAttribute('faList', data?.faList === true, icon);
    });

    return (writer) => writer.setSelection(icon, 'on');
  }

  #addFontAwesomeCss(doc) {
    const cssFiles = this.#config.css;
    if (cssFiles === undefined) {
      return;
    }

    const { head } = doc;
    const links = head.querySelectorAll('link[rel="stylesheet"]');
    const existingHrefs = new Set(Array.from(links, (link) => link.getAttribute('href')));

    Object.values(cssFiles).forEach((href) => {
      if (typeof href !== 'string' || href === '' || existingHrefs.has(href)) {
        return;
      }

      const link = doc.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      head.append(link);
      existingHrefs.add(href);
    });
  }
}
