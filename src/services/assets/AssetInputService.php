<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\assets;

use Craft;
use craft\base\ElementInterface;
use craft\elements\Asset;
use craft\elements\User;
use craft\fields\Assets;
use craft\helpers\FileHelper;
use craft\helpers\Image;
use craft\imagetransforms\ImageTransformer;
use jtdev\craftautofill\fields\AutofillField;
use RuntimeException;
use Throwable;

/** Collects configured asset metadata and file content for an Autofill request. */
class AssetInputService
{
    private const DEFAULT_MAX_FILES = 3;
    private const MAX_FILE_COUNT = 20;
    private const MAX_FILE_BYTES = 10 * 1024 * 1024;
    private const MAX_TOTAL_BYTES = 20 * 1024 * 1024;

    /**
     * @return array{files: array<int, array{assetId:int,filename:string,mimeType:?string,data:string}>, metadata: array<string, mixed>}
     */
    public function collect(AutofillField $definition, ElementInterface $element, bool $includeContents = true, ?User $user = null): array
    {
        $user ??= Craft::$app->getUser()->getIdentity();
        $files = [];
        $metadata = [];
        $seenAssetIds = [];
        $totalBytes = 0;

        foreach ($definition->contextRows as $row) {
            if (!($row['enabled'] ?? true)) { continue; }
            $uid = trim((string)($row['fieldUid'] ?? ''));
            $options = is_array($row['assets'] ?? null) ? $row['assets'] : [];
            if (!$includeContents) { $options['includeFile'] = false; }
            if ($uid === '' || $uid === '__asset__:file') {
                if ($uid === '__asset__:file' && $element instanceof Asset) {
                    $this->collectAssets($uid, [$element], $options, $files, $metadata, $seenAssetIds, $totalBytes, $user);
                }
                continue;
            }

            $sourceField = $this->resolveField($element, $uid);
            if (!$sourceField instanceof Assets) {
                continue;
            }

            $this->collectAssets(
                $uid,
                $this->assetsFromValue($element->getFieldValue($sourceField->handle)),
                $options,
                $files,
                $metadata,
                $seenAssetIds,
                $totalBytes,
                $user,
            );
        }

        foreach ($definition->rows as $row) {
            if (!($row['enabled'] ?? true)) { continue; }
            if (!(bool)($row['includeCurrentFieldValue'] ?? false)) {
                continue;
            }
            $uid = trim((string)($row['targetFieldUid'] ?? ''));
            $options = is_array($row['assets'] ?? null) ? $row['assets'] : [];
            if (!$includeContents) { $options['includeFile'] = false; }
            $sourceField = $uid !== '' ? $this->resolveField($element, $uid) : null;
            if ($element instanceof Asset && !$sourceField instanceof Assets && $options !== []) {
                $this->collectAssets(
                    $uid !== '' ? $uid : '__asset__:file',
                    [$element],
                    $options,
                    $files,
                    $metadata,
                    $seenAssetIds,
                    $totalBytes,
                    $user,
                );
                continue;
            }
            if (!$sourceField instanceof Assets) {
                continue;
            }

            $this->collectAssets(
                $uid,
                $this->assetsFromValue($element->getFieldValue($sourceField->handle)),
                $options,
                $files,
                $metadata,
                $seenAssetIds,
                $totalBytes,
                $user,
            );
        }

        return ['files' => $files, 'metadata' => $metadata];
    }

    /** @param array<string,mixed> $options */
    private function collectAssets(
        string $uid,
        array $assets,
        array $options,
        array &$files,
        array &$metadata,
        array &$seenAssetIds,
        int &$totalBytes,
        ?User $user = null,
    ): void {
        $selectedMetadata = $this->selectedMetadata($options);
        $includeFile = (bool)($options['includeFile'] ?? false);
        $transformHandle = is_string($options['transform'] ?? null) ? trim($options['transform']) : '';
        $maxFiles = max(1, min(self::MAX_FILE_COUNT, (int)($options['maxFiles'] ?? self::DEFAULT_MAX_FILES)));
        $descriptors = [];
        $sourcePosition = 0;

        foreach ($assets as $asset) {
            if (!$asset instanceof Asset) {
                continue;
            }
            if ($sourcePosition >= $maxFiles) { break; }
            $this->assertCanView($asset, $user);
            $descriptor = ['assetId' => (int)$asset->id];
            foreach ($selectedMetadata as $metadataKey) {
                $descriptor[$metadataKey] = $this->metadataValue($asset, $metadataKey, $user);
            }
            $descriptors[] = $descriptor;

            $withinConfiguredLimit = $sourcePosition < $maxFiles;
            $sourcePosition++;
            // Each version of an asset is sent once per run: the original is keyed by its id, a transform by
            // id and handle, so rows asking for different versions of the same asset each get theirs.
            $seenKey = $transformHandle !== '' ? (int)$asset->id . ':' . $transformHandle : (int)$asset->id;
            if (!$includeFile || !$withinConfiguredLimit || isset($seenAssetIds[$seenKey])) {
                continue;
            }

            if ($transformHandle !== '') {
                $transformed = $this->transformedFile($asset, $transformHandle, $totalBytes);
                if ($transformed !== null) {
                    $files[] = [
                        'assetId' => (int)$asset->id,
                        'filename' => $transformed['filename'],
                        'mimeType' => $transformed['mimeType'],
                        'data' => base64_encode($transformed['contents']),
                    ];
                    $totalBytes += strlen($transformed['contents']);
                    $seenAssetIds[$seenKey] = true;
                    continue;
                }
                // The transform doesn't apply to this file type (documents, formats this server's image driver
                // can't process, or SVGs/GIFs when Craft's transformSvgs/transformGifs are off), so it's sent
                // unchanged, exactly like a workflow without a transform, and only once.
                $seenAssetIds[$seenKey] = true;
                if (isset($seenAssetIds[(int)$asset->id])) {
                    continue;
                }
            }

            $copyPath = null;
            try {
                $copyPath = $asset->getCopyOfFile();
                $size = filesize($copyPath);
                if ($size === false) {
                    throw new RuntimeException(sprintf('Could not read file content for asset "%s".', $asset->getFilename()));
                }
                if ($size > self::MAX_FILE_BYTES) {
                    throw new RuntimeException(sprintf('Asset "%s" exceeds the 10 MiB per-file input limit.', $asset->getFilename()));
                }
                if ($totalBytes + $size > self::MAX_TOTAL_BYTES) {
                    throw new RuntimeException('Configured asset files exceed the 20 MiB combined input limit.');
                }

                $contents = file_get_contents($copyPath);
                if ($contents === false) {
                    throw new RuntimeException(sprintf('Could not read file content for asset "%s".', $asset->getFilename()));
                }

                $files[] = [
                    'assetId' => (int)$asset->id,
                    'filename' => $asset->getFilename(),
                    'mimeType' => $asset->getMimeType(),
                    'data' => base64_encode($contents),
                ];
                $totalBytes += $size;
                $seenAssetIds[(int)$asset->id] = true;
            } catch (Throwable $exception) {
                if ($exception instanceof RuntimeException) {
                    throw $exception;
                }
                throw new RuntimeException(sprintf('Could not read file content for asset "%s".', $asset->getFilename()), 0, $exception);
            } finally {
                if (is_string($copyPath) && $copyPath !== '' && is_file($copyPath)) {
                    @unlink($copyPath);
                }
            }
        }

        if ($descriptors !== []) {
            $metadata[$uid] = array_merge($metadata[$uid] ?? [], $descriptors);
        }
    }

    /**
     * Reads the asset's file as rendered by a named image transform.
     *
     * Uses the transform's configured transformer and the volume's transform filesystem, so an already
     * generated transform is reused and a missing one is generated now. Returns null when the transform
     * doesn't apply to this file type; every other problem fails the run rather than sending the original.
     *
     * @return array{filename:string,mimeType:string,contents:string}|null
     */
    private function transformedFile(Asset $asset, string $handle, int $totalBytes): ?array
    {
        $imageTransforms = Craft::$app->getImageTransforms();
        $transform = $imageTransforms->getTransformByHandle($handle);
        if ($transform === null) {
            throw new RuntimeException(sprintf(
                'The image transform "%s" chosen for asset "%s" no longer exists. Choose another transform or "Original file" in the workflow.',
                $handle,
                $asset->getFilename(),
            ));
        }
        if (!$this->transformApplies($asset)) {
            return null;
        }

        $failure = fn(string $reason = ''): RuntimeException => new RuntimeException(sprintf(
            'Could not create the "%s" image transform for asset "%s"%s',
            (string)($transform->name ?: $handle),
            $asset->getFilename(),
            $reason !== '' ? ': ' . $reason : '.',
        ));

        $reason = null;
        $fs = null;
        $path = '';
        $size = 0;
        try {
            $transformer = $imageTransforms->getImageTransformer($transform->getTransformer());
            if (!$transformer instanceof ImageTransformer) {
                $reason = 'its image transformer doesn’t store files Autofill can read.';
            } else {
                $fs = $asset->getVolume()->getTransformFs();
                // Generates the transform if it isn't cached yet (or waits while another request generates
                // it), and records it in Craft's transform index. No URL is ever fetched.
                $ensure = static function() use ($transformer, $asset, $transform, $fs) {
                    if ($fs->hasUrls) {
                        $transformer->getTransformUrl($asset, $transform, true);
                        return $transformer->getTransformIndex($asset, $transform);
                    }
                    return TransformFileLocator::ensureWithoutUrl($transformer, $asset, $transform);
                };
                $index = $ensure();
                $path = TransformFileLocator::path($transformer, $asset, $index);
                if (!$fs->fileExists($path) && $index->fileExists) {
                    // Craft only re-checks local filesystems. If a remote transform file was removed while the
                    // index still lists it, mark it missing and let Craft regenerate it once.
                    $index->fileExists = false;
                    $transformer->storeTransformIndexData($index);
                    $index = $ensure();
                    $path = TransformFileLocator::path($transformer, $asset, $index);
                }
                if ($fs->fileExists($path)) {
                    $size = $fs->getFileSize($path);
                } else {
                    $reason = 'the generated file is missing from the transform filesystem.';
                }
            }
        } catch (Throwable $exception) {
            Craft::warning(sprintf('Autofill image transform "%s" failed for asset %d: %s', $handle, (int)$asset->id, $exception->getMessage()), __METHOD__);
            throw new RuntimeException($failure()->getMessage(), 0, $exception);
        }
        if ($reason !== null) {
            throw $failure($reason);
        }

        $this->assertWithinLimits($asset, $size, $totalBytes);
        try {
            $contents = $fs->read($path);
        } catch (Throwable $exception) {
            Craft::warning(sprintf('Autofill could not read image transform "%s" for asset %d: %s', $handle, (int)$asset->id, $exception->getMessage()), __METHOD__);
            throw new RuntimeException($failure()->getMessage(), 0, $exception);
        }
        // The filesystem's reported size could be stale; the limits apply to the bytes actually sent.
        $this->assertWithinLimits($asset, strlen($contents), $totalBytes);

        $filename = basename($path);
        $mimeType = (new \finfo(FILEINFO_MIME_TYPE))->buffer($contents);
        if (!is_string($mimeType) || !str_starts_with($mimeType, 'image/')) {
            $mimeType = FileHelper::getMimeTypeByExtension($filename);
        }
        if (!is_string($mimeType) || $mimeType === '') {
            throw $failure('its file type could not be determined.');
        }

        return ['filename' => $filename, 'mimeType' => $mimeType, 'contents' => $contents];
    }

    /** Mirrors when Craft itself applies a transform to an asset URL instead of serving the original. */
    private function transformApplies(Asset $asset): bool
    {
        if ($asset->kind !== Asset::KIND_IMAGE || !Image::canManipulateAsImage($asset->getExtension())) {
            return false;
        }
        $general = Craft::$app->getConfig()->getGeneral();
        return match ($asset->getMimeType()) {
            'image/gif' => (bool)$general->transformGifs,
            'image/svg+xml' => (bool)$general->transformSvgs,
            default => true,
        };
    }

    private function assertWithinLimits(Asset $asset, int $size, int $totalBytes): void
    {
        if ($size > self::MAX_FILE_BYTES) {
            throw new RuntimeException(sprintf('Asset "%s" exceeds the 10 MiB per-file input limit.', $asset->getFilename()));
        }
        if ($totalBytes + $size > self::MAX_TOTAL_BYTES) {
            throw new RuntimeException('Configured asset files exceed the 20 MiB combined input limit.');
        }
    }

    /** @return array<int, string> */
    private function selectedMetadata(array $options): array
    {
        $raw = $options['metadata'] ?? ['title', 'filename'];
        if (!is_array($raw)) {
            return ['title', 'filename'];
        }

        $selected = [];
        foreach ($raw as $value) {
            $handle = trim((string)$value);
            if ($handle !== '' && !in_array($handle, $selected, true)) {
                $selected[] = $handle;
            }
        }
        return $selected;
    }

    private function metadataValue(Asset $asset, string $key, ?User $user = null): mixed
    {
        $user ??= Craft::$app->getRequest()->getIsConsoleRequest() ? null : Craft::$app->getUser()->getIdentity();
        $field = $asset->getFieldLayout()?->getFieldByHandle($key);
        if ($field !== null && !in_array($key, ['title', 'filename', 'alt', 'altText', 'dateCreated', 'size'], true) && $user !== null) {
            $scope = new \jtdev\craftautofill\models\Workflow(['scope' => 'asset', 'volumeUid' => (string)$asset->getVolume()->uid]);
            if (!\jtdev\craftautofill\AutofillPlugin::getInstance()->getWorkflowAccess()->canUseField($scope, (string)($field->layoutElement->uid ?? $field->uid), $user, $asset, context: true)) {
                throw new RuntimeException('A required asset metadata field is unavailable to you.');
            }
        }
        $value = match ($key) {
            'title' => $asset->title,
            'filename' => $asset->getFilename(),
            'alt', 'altText' => $asset->alt,
            'dateCreated' => $asset->dateCreated?->format(DATE_ATOM),
            'size' => $asset->size,
            default => $asset->getFieldLayout()?->getFieldByHandle($key) !== null ? $asset->getFieldValue($key) : null,
        };
        return $this->toSafeValue($value);
    }

    private function toSafeValue(mixed $value, int $depth = 0): mixed
    {
        if ($depth > 4) { return null; }
        if ($value === null || is_scalar($value)) {
            return $value;
        }
        if (is_array($value)) {
            return array_map(fn(mixed $item): mixed => $this->toSafeValue($item, $depth + 1), $value);
        }
        if ($value instanceof Asset) {
            return ['assetId' => (int)$value->id, 'title' => $value->title, 'filename' => $value->getFilename()];
        }
        if ($value instanceof \JsonSerializable) {
            try {
                return $this->toSafeValue($value->jsonSerialize(), $depth + 1);
            } catch (Throwable) {
                return null;
            }
        }
        if (is_object($value)) {
            foreach (['getText', 'getValue', 'getRawContent'] as $method) {
                if (method_exists($value, $method)) {
                    try {
                        return $this->toSafeValue($value->{$method}(), $depth + 1);
                    } catch (Throwable) {
                        return null;
                    }
                }
            }
            if ($value instanceof \Stringable) {
                return (string)$value;
            }
        }
        return null;
    }

    private function resolveField(ElementInterface $element, string $uid): ?\craft\base\FieldInterface
    {
        foreach ($element->getFieldLayout()?->getCustomFields() ?? [] as $field) {
            $layoutUid = (string)($field->layoutElement->uid ?? $field->uid ?? '');
            if ($layoutUid === $uid) {
                return $field;
            }
        }
        return null;
    }

    /** @return Asset[] */
    private function assetsFromValue(mixed $value): array
    {
        if (is_array($value)) {
            return array_values(array_filter($value, static fn(mixed $item): bool => $item instanceof Asset));
        }
        if ($value instanceof Asset) {
            return [$value];
        }
        if (is_object($value) && method_exists($value, 'all')) {
            $assets = $value->all();
            return is_array($assets) ? array_values(array_filter($assets, static fn(mixed $item): bool => $item instanceof Asset)) : [];
        }
        return [];
    }

    private function assertCanView(Asset $asset, ?User $user = null): void
    {
        $request = Craft::$app->getRequest();
        if ($user !== null) {
            if (!Craft::$app->getElements()->canView($asset, $user)) {
                throw new RuntimeException(sprintf('You do not have permission to read asset "%s".', $asset->getFilename()));
            }
            return;
        }
        if ($request instanceof \craft\web\Request) {
            $currentUser = Craft::$app->getUser()->getIdentity();
            if ($currentUser === null || !Craft::$app->getElements()->canView($asset, $currentUser)) {
                throw new RuntimeException(sprintf('You do not have permission to read asset "%s".', $asset->getFilename()));
            }
        }
    }
}
