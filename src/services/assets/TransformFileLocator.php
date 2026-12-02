<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\assets;

use craft\base\LocalFsInterface;
use craft\elements\Asset;
use craft\errors\FsException;
use craft\errors\ImageTransformException;
use craft\helpers\App;
use craft\helpers\ImageTransforms as TransformHelper;
use craft\imagetransforms\ImageTransformer;
use craft\models\ImageTransform;
use craft\models\ImageTransformIndex;
use Exception;

/**
 * Exposes where Craft's image transformer stores a generated transform, and lets Autofill generate one
 * in a transform filesystem that has no public URLs.
 *
 * Craft keeps the path and generation helpers protected. Extending the transformer lets us call them on the
 * configured transformer instance, so any subclass overrides still decide the path and how the image is
 * made. This class is never registered or used as a transformer itself.
 *
 * @internal
 */
final class TransformFileLocator extends ImageTransformer
{
    /** Path of the generated transform within the volume's transform filesystem. */
    public static function path(ImageTransformer $transformer, Asset $asset, ImageTransformIndex $index): string
    {
        return str_replace('\\', '/', $transformer->getTransformBasePath($asset) . $transformer->getTransformSubpath($asset, $index));
    }

    /**
     * Makes sure the transform file exists, generating it if needed, and returns its index.
     *
     * For filesystems with public URLs, Craft's own `getTransformUrl()` does this. It refuses filesystems
     * without URLs before it even looks at the cache, although Autofill only needs the file. This repeats
     * the same index, staleness, in-progress and generation steps without the URL.
     *
     * @throws ImageTransformException
     */
    public static function ensureWithoutUrl(ImageTransformer $transformer, Asset $asset, ImageTransform $transform): ImageTransformIndex
    {
        $fs = $asset->getVolume()->getTransformFs();
        $index = $transformer->getTransformIndex($asset, $transform);

        if ($fs instanceof LocalFsInterface) {
            $path = self::path($transformer, $asset, $index);
            $fileExists = $fs->fileExists($path);
            if (
                $fileExists &&
                !$index->fileExists &&
                $transform->parameterChangeTime &&
                $fs->getDateModified($path) < $transform->parameterChangeTime->getTimestamp()
            ) {
                $fileExists = false;
            }
            if ($fileExists !== $index->fileExists) {
                $index->fileExists = $fileExists;
                $transformer->storeTransformIndexData($index);
            }
        }

        if ($index->fileExists) {
            return $index;
        }

        // Another request may be generating it already: wait for it, as Craft does.
        if ($index->inProgress) {
            for ($try = 1; $try <= 30; $try++) {
                if ($index->error) {
                    throw new ImageTransformException(sprintf('Failed to generate transform with id of %d.', (int)$index->id));
                }
                App::maxPowerCaptain();
                sleep(1);
                $index = $transformer->getTransformIndexModelById((int)$index->id) ?? $index;
                if (!$index->inProgress) {
                    break;
                }
            }
        }

        if (!$index->fileExists) {
            $index->inProgress = true;
            $transformer->storeTransformIndexData($index);
            try {
                self::generate($transformer, $asset, $index);
            } catch (Exception $exception) {
                $index->inProgress = false;
                $index->fileExists = false;
                $index->error = true;
                $transformer->storeTransformIndexData($index);
                throw new ImageTransformException(sprintf('Failed to generate transform with id of %d.', (int)$index->id), 0, $exception);
            }
            $index->inProgress = false;
            $index->fileExists = true;
            $transformer->storeTransformIndexData($index);
        }

        return $index;
    }

    /**
     * Same steps as Craft's private `ImageTransformer::generateTransform()`: settle the output format and
     * filename, copy an identical transform that already exists for this asset, otherwise render it with the
     * transformer's own `generateTransformedImage()` (so its `EVENT_TRANSFORM_IMAGE` handlers still run).
     *
     * @throws ImageTransformException
     */
    private static function generate(ImageTransformer $transformer, Asset $asset, ImageTransformIndex $index): void
    {
        $index->detectedFormat = $index->format ?: TransformHelper::detectTransformFormat($asset);
        $index->filename = pathinfo($asset->getFilename(), PATHINFO_FILENAME) . '.' . $index->detectedFormat;

        $fs = $asset->getVolume()->getTransformFs();
        $target = self::path($transformer, $asset, $index);
        $match = $transformer->getSimilarTransformIndex($asset, $index);
        if ($match !== null) {
            try {
                if (!$fs->fileExists($target)) {
                    $fs->copyFile(self::path($transformer, $asset, $match), $target);
                }
            } catch (FsException $exception) {
                throw new ImageTransformException('There was a problem re-using an existing transform.', 0, $exception);
            }
        } else {
            $transformer->generateTransformedImage($asset, $index);
        }

        if (!$fs->fileExists($target)) {
            throw new ImageTransformException('There was a problem generating the image transform.');
        }
    }
}
