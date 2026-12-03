import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeExternalUrl,
  sanitizeYouTubeEmbedUrl,
  sanitizeImageUrl,
} from '../src/lib/url.mjs';

test('sanitizeExternalUrl accepts valid https URLs', () => {
  assert.equal(
    sanitizeExternalUrl('https://drive.google.com/file/d/abc/view'),
    'https://drive.google.com/file/d/abc/view'
  );
  assert.equal(
    sanitizeExternalUrl('  https://youtu.be/CWrGE1BF-do  '),
    'https://youtu.be/CWrGE1BF-do'
  );
});

test('sanitizeExternalUrl rejects unsafe and non-https schemes', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('JAVASCRIPT:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(sanitizeExternalUrl('http://example.com'), null);
  assert.equal(sanitizeExternalUrl(''), null);
  assert.equal(sanitizeExternalUrl(null), null);
});

test('sanitizeYouTubeEmbedUrl allows only official YouTube embed URLs', () => {
  assert.equal(
    sanitizeYouTubeEmbedUrl('https://www.youtube.com/embed/CWrGE1BF-do'),
    'https://www.youtube.com/embed/CWrGE1BF-do'
  );
  assert.equal(
    sanitizeYouTubeEmbedUrl('https://www.youtube-nocookie.com/embed/UshDWwMbQPo'),
    'https://www.youtube-nocookie.com/embed/UshDWwMbQPo'
  );
  assert.equal(sanitizeYouTubeEmbedUrl('https://www.youtube.com/watch?v=CWrGE1BF-do'), null);
  assert.equal(sanitizeYouTubeEmbedUrl('https://evil.example.com/embed/123'), null);
  assert.equal(sanitizeYouTubeEmbedUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeYouTubeEmbedUrl('https://www.youtube.com/embed/'), null);
});

test('sanitizeImageUrl allows only https image URLs', () => {
  assert.equal(
    sanitizeImageUrl('https://abc.supabase.co/storage/v1/object/public/stage-photos/a.webp'),
    'https://abc.supabase.co/storage/v1/object/public/stage-photos/a.webp'
  );
  assert.equal(sanitizeImageUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeImageUrl('data:image/svg+xml,<svg/>'), null);
});
