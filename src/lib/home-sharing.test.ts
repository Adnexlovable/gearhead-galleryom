import { describe, expect, it } from 'vitest';
import { homeShareImage, HOME_SHARE_DEFAULT_IMAGE } from './home-sharing';

describe('homepage sharing photo', () => {
  it('uses the saved gallery photo', () => {
    expect(homeShareImage({ og_image: 'https://www.gearheadrc.store/gallery.png' })).toBe('https://www.gearheadrc.store/gallery.png');
  });
  it('keeps same-origin paths on the production domain', () => {
    expect(homeShareImage({ og_image: '/gallery.png' })).toBe('https://www.gearheadrc.store/gallery.png');
  });
  it('falls back when no photo is selected', () => {
    expect(homeShareImage({})).toBe(HOME_SHARE_DEFAULT_IMAGE);
  });
  it('rejects unsafe image schemes', () => {
    expect(homeShareImage({ og_image: 'javascript:alert(1)' })).toBe(HOME_SHARE_DEFAULT_IMAGE);
  });
});