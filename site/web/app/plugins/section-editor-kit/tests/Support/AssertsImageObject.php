<?php

declare(strict_types=1);

namespace SEKEditor\Tests\Support;

/**
 * Asserts a stored `image` field value has the editor's canonical shape,
 * `{id, url, alt, thumbnail}`: the object `ImageField` saves when an image is
 * picked and the shape `DemoImporter` writes for every imported image leaf.
 */
trait AssertsImageObject
{
    /**
     * @param mixed $value The stored field value.
     */
    private function assertImageObject(int $expectedId, $value): void
    {
        $this->assertIsArray($value, 'an image value is stored as an object, not a bare attachment id');
        $this->assertSame(['id', 'url', 'alt', 'thumbnail'], array_keys($value));
        $this->assertIsInt($value['id']);
        $this->assertGreaterThan(0, $value['id']);
        $this->assertSame($expectedId, $value['id']);
        $this->assertIsString($value['url']);
        $this->assertNotSame('', $value['url']);
        $this->assertSame(wp_get_attachment_url($expectedId), $value['url']);
        $this->assertIsString($value['alt']);
        $this->assertIsString($value['thumbnail']);
        $this->assertNotSame('', $value['thumbnail']);
    }
}
