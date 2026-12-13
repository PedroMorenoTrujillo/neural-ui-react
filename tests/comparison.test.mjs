import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { Compare } from '@neural-ui/react/compare';
import { CompareIndicator } from '@neural-ui/react/compare-indicator';
import { PickList } from '@neural-ui/react/pick-list';
import { OrderList } from '@neural-ui/react/order-list';
const props = {
  before: 'Old',
  after: 'New',
  label: 'Split',
  min: 10,
  max: 50,
  step: 5,
};
test('Compare snaps a controlled value on its own scale and exposes one native range', () => {
  const html = render(
    h(Compare, {
      ...props,
      orientation: 'vertical',
      value: 29,
      defaultValue: 15,
    }),
  );
  assert.match(html, /--neu-compare-percent:50%/);
  assert.match(html, /aria-orientation="vertical"/);
  assert.equal(html.match(/type="range"/g)?.length, 1);
  assert.match(html, /value="30"/);
  assert.match(
    render(h(Compare, { ...props, defaultValue: 70, disabled: true })),
    /--neu-compare-percent:100%/,
  );
  for (const invalid of [{ step: 0 }, { min: 60 }, { max: Infinity }])
    assert.throws(
      () => render(h(Compare, { ...props, ...invalid })),
      RangeError,
    );
});
test('CompareIndicator supports embedded decoration and standalone output', () => {
  assert.match(
    render(h(CompareIndicator, { embedded: true })),
    /aria-hidden="true"/,
  );
  assert.match(
    render(h(CompareIndicator, { label: 'Split', value: 120 })),
    /Split 100%/,
  );
});
test('PickList separates targets and disables locked items before hydration', () => {
  const html = render(
    h(PickList, {
      labels: ['Source', 'Target'],
      options: ['One', 'Two', 'Three'],
      locked: ['Two'],
      defaultValue: ['One'],
      filter: true,
    }),
  );
  assert.equal(html.match(/type="search"/g)?.length, 2);
  assert.equal(html.match(/>One<\/button>/g)?.length, 1);
  assert.match(html, /disabled=""[^>]*>Two<\/button>/);
  assert(html.indexOf('>One</button>') > html.indexOf('>Target</h3>'));
});
test('OrderList keeps the selected item when filtered', () => {
  const html = render(
    h(OrderList, {
      label: 'Order',
      value: ['One', 'Two'],
      selection: ['One'],
      filter: true,
      filterValue: 'ON',
    }),
  );
  assert.match(html, /aria-pressed="true">One<\/button>/);
  assert(!html.includes('>Two</button>'));
});
