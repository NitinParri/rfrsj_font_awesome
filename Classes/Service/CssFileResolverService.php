<?php

declare(strict_types=1);

namespace Refresj\RfrsjFontAwesome\Service;

use TYPO3\CMS\Core\Site\Entity\Site;
use TYPO3\CMS\Core\Utility\GeneralUtility;
use TYPO3\CMS\Core\Utility\PathUtility;

/**
 * Resolves the Font Awesome CSS files from the site settings. Only valid
 * entries of existing files are returned; external URLs are not checked.
 */
final readonly class CssFileResolverService
{
    private const SETTING = 'plugin.tx_rfrsjfontawesome.settings.cssFiles';

    /**
     * Returns the CSS files as sources for the AssetCollector.
     *
     * @return array<int|string, string>
     */
    public function getAssetSources(Site $site): array
    {
        $sources = [];
        foreach ($this->getConfiguredFiles($site) as $key => $file) {
            if ($this->isExternal($file) || PathUtility::isExtensionPath($file)) {
                $sources[$key] = $file;
                continue;
            }

            $sources[$key] = 'URI:' . $this->stripUriPrefix($file);
        }

        return $sources;
    }

    /**
     * Returns the CSS files as web paths for the browser.
     *
     * @return array<int|string, string>
     */
    public function getWebPaths(Site $site): array
    {
        $paths = [];
        foreach ($this->getConfiguredFiles($site) as $key => $file) {
            if (PathUtility::isExtensionPath($file)) {
                $file = PathUtility::getAbsoluteWebPath(GeneralUtility::getFileAbsFileName($file));
            }

            $paths[$key] = $this->stripUriPrefix($file);
        }

        return $paths;
    }

    /**
     * Returns the configured entries that are usable.
     *
     * @return array<int|string, string>
     */
    private function getConfiguredFiles(Site $site): array
    {
        $files = [];
        foreach ((array)$site->getSettings()->get(self::SETTING, []) as $key => $file) {
            if (is_string($file) && $file !== '' && $this->exists($file)) {
                $files[$key] = $file;
            }
        }

        return $files;
    }

    /**
     * Checks if the file exists. A local path starts at the public folder,
     * a query string or fragment is ignored.
     */
    private function exists(string $file): bool
    {
        if ($this->isExternal($file)) {
            return true;
        }

        if (!PathUtility::isExtensionPath($file)) {
            $file = ltrim((string)preg_replace('/[?#].*$/', '', $this->stripUriPrefix($file)), '/');
        }

        $absolutePath = GeneralUtility::getFileAbsFileName($file);

        return $absolutePath !== '' && is_file($absolutePath);
    }

    /**
     * Checks if the file is an external URL.
     */
    private function isExternal(string $file): bool
    {
        return preg_match('#^(https?:)?//#i', $this->stripUriPrefix($file)) === 1;
    }

    /**
     * Removes a leading "URI:" prefix.
     */
    private function stripUriPrefix(string $file): string
    {
        return str_starts_with($file, 'URI:') ? substr($file, 4) : $file;
    }
}
