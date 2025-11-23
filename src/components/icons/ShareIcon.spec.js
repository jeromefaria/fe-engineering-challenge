import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ShareIcon from './ShareIcon.vue';

describe('ShareIcon.vue', () => {
  it('renders SVG element', () => {
    const wrapper = mount(ShareIcon);
    const svg = wrapper.find('svg');

    expect(svg.exists()).toBe(true);
    expect(svg.element.tagName).toBe('svg');
  });

  it('renders with default size of 16', () => {
    const wrapper = mount(ShareIcon);
    const svg = wrapper.find('svg');

    expect(svg.attributes('width')).toBe('16');
    expect(svg.attributes('height')).toBe('16');
  });

  it('renders with custom size prop', () => {
    const wrapper = mount(ShareIcon, {
      props: { size: 24 }
    });
    const svg = wrapper.find('svg');

    expect(svg.attributes('width')).toBe('24');
    expect(svg.attributes('height')).toBe('24');
  });

  it('accepts string size prop', () => {
    const wrapper = mount(ShareIcon, {
      props: { size: '32' }
    });
    const svg = wrapper.find('svg');

    expect(svg.attributes('width')).toBe('32');
    expect(svg.attributes('height')).toBe('32');
  });

  it('has correct SVG attributes for accessibility', () => {
    const wrapper = mount(ShareIcon);
    const svg = wrapper.find('svg');

    expect(svg.attributes('aria-hidden')).toBe('true');
    expect(svg.attributes('xmlns')).toBe('http://www.w3.org/2000/svg');
    expect(svg.attributes('viewBox')).toBe('0 0 24 24');
    expect(svg.attributes('fill')).toBe('none');
    expect(svg.attributes('stroke')).toBe('currentColor');
  });

  it('renders share icon circles', () => {
    const wrapper = mount(ShareIcon);
    const circles = wrapper.findAll('circle');

    expect(circles).toHaveLength(3);
    expect(circles[0].attributes('cx')).toBe('18');
    expect(circles[0].attributes('cy')).toBe('5');
    expect(circles[0].attributes('r')).toBe('3');
  });

  it('renders share icon connecting lines', () => {
    const wrapper = mount(ShareIcon);
    const lines = wrapper.findAll('line');

    expect(lines).toHaveLength(2);
    expect(lines[0].attributes('x1')).toBe('8.59');
    expect(lines[0].attributes('y1')).toBe('13.51');
    expect(lines[1].attributes('x1')).toBe('15.41');
    expect(lines[1].attributes('y1')).toBe('6.51');
  });

  it('passes through additional attributes via inheritAttrs', () => {
    const wrapper = mount(ShareIcon, {
      attrs: {
        class: 'custom-class',
        'data-testid': 'share-icon'
      }
    });
    const svg = wrapper.find('svg');

    expect(svg.attributes('class')).toBe('custom-class');
    expect(svg.attributes('data-testid')).toBe('share-icon');
  });

  it('has correct stroke styling', () => {
    const wrapper = mount(ShareIcon);
    const svg = wrapper.find('svg');

    expect(svg.attributes('stroke-width')).toBe('2');
    expect(svg.attributes('stroke-linecap')).toBe('round');
    expect(svg.attributes('stroke-linejoin')).toBe('round');
  });

  it('uses currentColor for stroke to inherit parent color', () => {
    const wrapper = mount(ShareIcon);
    const svg = wrapper.find('svg');

    expect(svg.attributes('stroke')).toBe('currentColor');
  });
});
