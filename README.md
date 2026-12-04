# Font Awesome for CKEditor

[![Donate](https://img.shields.io/badge/PayPal-Donate-green?style=for-the-badge&logo=paypal&logoColor=002991&labelColor=dddddd)](https://paypal.me/NitinParri)
[![TYPO3](https://img.shields.io/badge/TYPO3-rfrsj__font__awesome-FF8600?style=for-the-badge&logo=typo3&logoColor=FF8600&labelColor=dddddd)](https://extensions.typo3.org/extension/rfrsj_font_awesome)
[![Repo](https://img.shields.io/badge/Github-repo-blue?style=for-the-badge&logo=github&logoColor=181717&labelColor=dddddd)](https://github.com/NitinParri/rfrsj_font_awesome)
[![Latest Stable version](https://img.shields.io/packagist/v/refresj/rfrsj-font-awesome?style=for-the-badge&logo=packagist&logoColor=181717&labelColor=dddddd)](https://packagist.org/packages/refresj/rfrsj-font-awesome)

TYPO3 extension that integrates Font Awesome 7 Pro+ icons into the CKEditor 5 rich text editor. Provides a toolbar button to browse, insert and edit Font Awesome icons directly in content with extra options. _Inspired by the TYPO3 extension rte_ckeditor_fontawesome._

## Features

- Browse and insert Font Awesome icons via a modal dialog in CKEditor 5
- Supports Font Awesome 7.3.1 Pro+ icon packs with all styles: Classic, Sharp, Duotone, Sharp Duotone and Brands
- Filter icons by icon pack and style, or search icons by name, Font Awesome search terms and old icon names
- Set extra options: Size, Animation, Rotation, Pull, Auto width and/or List item
- Icons are objects in the editor: select one to edit or delete it via a small toolbar
- Change the style or options of an existing icon and save, without picking it again
- Remembers your last icon pack, style and options when you insert the next icon
- The modal follows the backend language, theme and color scheme (including dark mode)
- CSS files can be configured once via Site Settings and are automatically applied to CKEditor (and optionally to the frontend)
- Optionally register Font Awesome icons as TYPO3 Icon API identifiers, based on your own SVG sprite files
- All labels are translatable (English and Dutch included)
- **Font Awesome is not included!** You have to purchase a license and upload the required files so you can include the CSS files by setting the correct paths in Site Settings.

## Requirements

| Requirement | Version |
| ----------- | ------- |
| PHP         | ^8.5    |
| TYPO3 CMS   | ^14.3   |

## Installation

Install the extension via Composer:

```bash
composer require refresj/rfrsj-font-awesome
```

## Configuration

### 1. Add the Site Set

Add set via **_Sites → Setup → Pencil icon button (bottom right of your site)_** and under `Sets for this Site` add the site set `Font Awesome for CKEditor [refresj/refresj-font-awesome]`.

Or add `refresj/refresj-font-awesome` to your site's or your Site Set's config.yaml:

```yaml
sets:
    - refresj/refresj-font-awesome
```

### 2. Upload Font Awesome files

1. Download [Font Awesome Pro+ for web](https://fontawesome.com/releases/7.3.1/pro-plus/web/download) (license required)
2. Create a new folder `FontAwesome` in **_Media → fileadmin/_**
3. Upload the downloaded `css` and `webfonts` folders to the newly created folder

### 3. Configure CSS files

After adding the Site Set, configure the Font Awesome CSS files via **_Sites → Setup → Gear icon button (bottom right of your site)_**:

| Setting                                        | Description                                    |
| ---------------------------------------------- | ---------------------------------------------- |
| `plugin.tx_rfrsjfontawesome.settings.loadCSS`  | Enable or disable frontend CSS inclusion       |
| `plugin.tx_rfrsjfontawesome.settings.cssFiles` | List of Font Awesome CSS file paths to include |

`EXT:` paths, paths from the public folder (e.g. `/fileadmin/...`) and external URLs (e.g. `https://...`) are supported. Local and `EXT:` files that do not exist are skipped. Only list the CSS files you actually use to keep the frontend light:

```yaml
plugin.tx_rfrsjfontawesome.settings.cssFiles:
    - "/fileadmin/FontAwesome/css/fontawesome.min.css"
    - "/fileadmin/FontAwesome/css/brands.min.css"
    - "/fileadmin/FontAwesome/css/thin.min.css"
    - "/fileadmin/FontAwesome/css/light.min.css"
    - "/fileadmin/FontAwesome/css/regular.min.css"
    - "/fileadmin/FontAwesome/css/solid.min.css"
    - "/fileadmin/FontAwesome/css/sharp-thin.min.css"
    - "/fileadmin/FontAwesome/css/sharp-light.min.css"
    - "/fileadmin/FontAwesome/css/sharp-regular.min.css"
    - "/fileadmin/FontAwesome/css/sharp-solid.min.css"
    - "/fileadmin/FontAwesome/css/duotone-thin.min.css"
    - "/fileadmin/FontAwesome/css/duotone-light.min.css"
    - "/fileadmin/FontAwesome/css/duotone-regular.min.css"
    - "/fileadmin/FontAwesome/css/duotone.min.css"
    - "/fileadmin/FontAwesome/css/sharp-duotone-thin.min.css"
    - "/fileadmin/FontAwesome/css/sharp-duotone-light.min.css"
    - "/fileadmin/FontAwesome/css/sharp-duotone-regular.min.css"
    - "/fileadmin/FontAwesome/css/sharp-duotone-solid.min.css"
```

The CSS files are always loaded in CKEditor. When `loadCSS` is enabled (it is disabled by default), they are also added to the frontend with the TYPO3 AssetCollector, with Content Security Policy support enabled. These files are rendered after CSS that is added via the PageRenderer, such as `page.includeCSS`, so check the order if your own CSS overrides Font Awesome classes.

### 4. RTE configuration

The extension extends the three default TYPO3 RTE presets which can be used in your TCA or page TSconfig:

| Preset    | Description                   |
| --------- | ----------------------------- |
| `default` | Standard editor configuration |
| `full`    | Full editor configuration     |
| `minimal` | Minimal editor configuration  |

To use a preset in page TSconfig:

```typoscript
# Default for all RTE textareas:
RTE.default.preset = full

# Specific RTE textareas such as ext:powermail:
RTE.config.tt_content {
    settings\.flexform\.sender\.body.preset < RTE.default.preset
    settings\.flexform\.receiver\.body.preset < RTE.default.preset
}
```

To use a preset in your TCA:

```php
'config' => [
    'type' => 'text',
    'enableRichtext' => true,
    'richtextConfiguration' => 'full',
],
```

### 5. Icon API registration (optional)

If you also want to use Font Awesome icons in the TYPO3 backend itself, for example with `<core:icon>` or `IconFactory`, you can register them as regular TYPO3 Icon API identifiers, based on Font Awesome's SVG sprite files.

Enable and configure this via **_Sites → Setup → Gear icon button (bottom right of your site)_**:

| Setting                                                   | Description                                               |
| --------------------------------------------------------- | --------------------------------------------------------- |
| `plugin.tx_rfrsjfontawesome.settings.useIconRegistration` | Enable or disable registering icons in the TYPO3 Icon API |
| `plugin.tx_rfrsjfontawesome.settings.spriteFiles`         | List of Font Awesome SVG sprite file paths to register    |

This setting is **disabled by default**, since it can register tens of thousands of icon identifiers depending on how many sprite files are configured.

```yaml
plugin.tx_rfrsjfontawesome.settings.useIconRegistration: true
plugin.tx_rfrsjfontawesome.settings.spriteFiles:
    - "/fileadmin/FontAwesome/sprites/solid.svg"
    - "/fileadmin/FontAwesome/sprites/regular.svg"
    - "/fileadmin/FontAwesome/sprites/light.svg"
    - "/fileadmin/FontAwesome/sprites/thin.svg"
    - "/fileadmin/FontAwesome/sprites/duotone.svg"
    - "/fileadmin/FontAwesome/sprites/duotone-regular.svg"
    - "/fileadmin/FontAwesome/sprites/duotone-light.svg"
    - "/fileadmin/FontAwesome/sprites/duotone-thin.svg"
    - "/fileadmin/FontAwesome/sprites/sharp-solid.svg"
    - "/fileadmin/FontAwesome/sprites/sharp-regular.svg"
    - "/fileadmin/FontAwesome/sprites/sharp-light.svg"
    - "/fileadmin/FontAwesome/sprites/sharp-thin.svg"
    - "/fileadmin/FontAwesome/sprites/sharp-duotone-solid.svg"
    - "/fileadmin/FontAwesome/sprites/sharp-duotone-regular.svg"
    - "/fileadmin/FontAwesome/sprites/sharp-duotone-light.svg"
    - "/fileadmin/FontAwesome/sprites/sharp-duotone-thin.svg"
    - "/fileadmin/FontAwesome/sprites/brands.svg"
```

Each sprite file must expose its icons via `<symbol id="...">` elements, which is the standard format used by Font Awesome's own SVG sprite downloads. Every icon is registered as `fa-<style>-<name>`, where `<style>` is derived from the sprite's filename:

```html
<core:icon identifier="fa-solid-star" />
<core:icon identifier="fa-sharp-duotone-thin-star" />
<core:icon identifier="fa-brands-github" />
```

Icons are registered when the TYPO3 cache is built. After you enable this setting, or add, change or remove a sprite file, flush all caches (for example with `vendor/bin/typo3 cache:flush`). Otherwise your changes are not picked up yet.

## How it works

### Inserting icons

Clicking the Font Awesome toolbar button (green flag icon) opens a modal dialog. The dialog allows you to:

1. Select an icon pack: Brands, Classic, Sharp, Duotone, Sharp Duotone
2. Select a style: Thin, Light, Regular, Solid
3. Search icons by name or by a Font Awesome search term, for example `mail` also finds `envelope`
4. Set extra options Size, Animation, Rotation, Pull, Auto width and/or List item

Clicking an icon inserts an `<i>` element with the correct Font Awesome classes into the editor. Icons whose name matches your search are listed first, followed by icons that only match a search term.

The modal remembers the icon pack, style and options of the last icon you inserted, so the next time it opens with the same choice. This choice is stored in your browser (`localStorage`), not in TYPO3.

### Editing and deleting icons

Icons are objects in the editor. Click an icon (or right-click it) to select it, and a small toolbar appears:

- **Edit** (pencil) opens the modal with the settings of this icon. Only this icon is shown, also when you switch to another icon pack or style. Change the style or options and click **Save**, or search for and click another icon to replace it.
- **Delete** (trash) removes the icon.

Icons with an old Font Awesome name (an alias such as `fa-trash-alt`) are shown under their current name in the modal and are saved with that name.

### Icons in a list

You can also make a list and replace the default bullets or numbers with icons:

1. Make unordered or ordered list as usual
2. Make sure your cursor is in the list
3. Select block style `Font Awesome (Unordered list)` or `Font Awesome (Ordered list)` under Styles in RTE
4. Insert icon with option `List item` for each list item

### Icon list

The icons in the modal and their search terms are based on the metadata of Font Awesome 7.3.1. Icons added in a later Font Awesome version are not listed until the extension is updated.

## Known Problems

### No icons showing

If no icons are showing, you didn't add a correct path to the CSS file(s) in Site Settings. Local and `EXT:` files that do not exist are skipped, so check the paths for typos.

### Icon API identifiers not found

If an identifier such as `fa-solid-star` is not found after you enabled the Icon API registration:

1. Flush all caches, for example with `vendor/bin/typo3 cache:flush`
2. Check the sprite file paths in Site Settings. Sprite files that are missing or unreadable are skipped and logged as a warning by the `rfrsj_font_awesome` logger

### Extra options not inserted

When inserting, select the options **before** you click on an icon. To change the options of an icon that is already in the content, edit it, change the options and click **Save**.

### Changes not visible after an update

Flush all TYPO3 caches and clear your browser cache. The browser may still use the old files of the modal.

### Reset the remembered choice

Remove the `rfrsj-font-awesome:last-choice` entry from the local storage of your browser, for example via the developer tools (**_Application → Local Storage_**).

### License lower than Pro+

If you have a Font Awesome license lower than Pro+, the extension will still work. Icons not included in your license tier will simply not be available.

## License

This extension is released under the [GNU General Public License v2.0 or later](https://www.gnu.org/licenses/old-licenses/gpl-2.0.html).

## Author

Nitin Parri - [Refresj](https://refresj.nl)
