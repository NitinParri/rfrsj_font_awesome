<?php

declare(strict_types=1);

namespace Refresj\RfrsjFontAwesome\Middleware;

use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Refresj\RfrsjFontAwesome\Service\CssFileResolverService;
use TYPO3\CMS\Core\Page\AssetCollector;
use TYPO3\CMS\Core\Site\Entity\Site;

final class AddFontAwesomeCss implements MiddlewareInterface
{
    public function __construct(
        private readonly AssetCollector $assetCollector,
        private readonly CssFileResolverService $cssFileResolverService,
    ) {}

    public function process(ServerRequestInterface $request, RequestHandlerInterface $handler): ResponseInterface
    {
        $site = $request->getAttribute('site');

        if ($site instanceof Site) {
            $settings = $site->getSettings();

            if ((bool)$settings->get('plugin.tx_rfrsjfontawesome.settings.loadCSS', false)) {
                foreach ($this->cssFileResolverService->getAssetSources($site) as $key => $source) {
                    $this->assetCollector->addStyleSheet('rfrsj-font-awesome-' . $key, $source, [], ['csp' => true]);
                }
            }
        }

        return $handler->handle($request);
    }
}
