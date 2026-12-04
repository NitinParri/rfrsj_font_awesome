<?php

declare(strict_types=1);

namespace Refresj\RfrsjFontAwesome\EventListener;

use Refresj\RfrsjFontAwesome\Service\CssFileResolverService;
use TYPO3\CMS\Core\Attribute\AsEventListener;
use TYPO3\CMS\Core\Exception\SiteNotFoundException;
use TYPO3\CMS\Core\Site\SiteFinder;
use TYPO3\CMS\RteCKEditor\Form\Element\Event\AfterPrepareConfigurationForEditorEvent;

#[AsEventListener(identifier: 'rfrsj-font-awesome/add-css-to-editor-config')]
final class AddCssToEditorConfigEventListener
{
    public function __construct(
        private readonly SiteFinder $siteFinder,
        private readonly CssFileResolverService $cssFileResolverService,
    ) {}

    public function __invoke(AfterPrepareConfigurationForEditorEvent $event): void
    {
        $data = $event->getData();
        $pageId = (int)($data['effectivePid'] ?? 0);
        if ($pageId === 0) {
            return;
        }

        try {
            $site = $this->siteFinder->getSiteByPageId($pageId);
        } catch (SiteNotFoundException) {
            return;
        }

        $cssMap = [];
        foreach ($this->cssFileResolverService->getWebPaths($site) as $key => $path) {
            $cssMap[is_string($key) ? $key : 'file_' . $key] = $path;
        }

        if ($cssMap === []) {
            return;
        }

        $config = $event->getConfiguration();
        $config['ui']['RfrsjFontAwesome']['css'] = $cssMap;
        $event->setConfiguration($config);
    }
}
