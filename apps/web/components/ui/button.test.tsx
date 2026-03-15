/**
 * @jest-environment jsdom
 */
import React from 'react';

// Basic smoke test without requiring full React Testing Library setup
describe('Button component', () => {
  it('should be importable', () => {
    // Verify the module can be imported
    expect(typeof require('./button').Button).toBe('object');
  });
});

describe('Utils', () => {
  const { formatPrice, formatDate, formatOrderStatus, cn } = require('@/lib/utils');

  it('should format price correctly', () => {
    // formatPrice returns French formatted number + ' FCFA'
    const result = formatPrice(450000);
    expect(result).toContain('450');
    expect(result).toContain('FCFA');
  });

  it('should format date correctly', () => {
    const result = formatDate('2026-03-15');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('should format order status', () => {
    expect(formatOrderStatus('PENDING')).toBe('En attente');
    expect(formatOrderStatus('DELIVERED')).toBe('Livree');
  });

  it('should merge class names with cn()', () => {
    expect(cn('a', 'b')).toBe('a b');
    expect(cn('a', false && 'b', 'c')).toBe('a c');
  });
});
