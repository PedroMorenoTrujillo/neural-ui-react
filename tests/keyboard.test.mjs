import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { Menu } from '@neural-ui/react/menu';
import { Gallery } from '@neural-ui/react/gallery';
import { Carousel } from '@neural-ui/react/carousel';
import { TreeTable } from '@neural-ui/react/tree-table';
import { Kanban } from '@neural-ui/react/kanban';
import { DashboardGrid } from '@neural-ui/react/dashboard-grid';

test('a nested menu starts closed and skips disabled actions in the tab order', () => {
  const html = renderToString(
    h(Menu, {
      label: 'File',
      items: [
        { id: 'empty', label: 'Empty', disabled: true, onSelect() {} },
        {
          id: 'edit',
          label: 'Edit',
          items: [{ id: 'name', label: 'Rename', onSelect() {} }],
        },
      ],
    }),
  );
  assert.equal(html.match(/tabindex="0"/gi)?.length, 1);
  assert.match(html, /aria-haspopup="menu" aria-expanded="false"/);
  assert.doesNotMatch(html, /Rename/);
});
test('empty image collections have no phantom controls and a bounded initial page', () => {
  assert.equal(renderToString(h(Gallery, { images: [] })), '');
  const empty = renderToString(h(Carousel, { slides: [], label: 'Demo', emptyLabel:'Sin diapositivas' }));
  assert.match(empty, /role="status">Sin diapositivas/);
  assert.doesNotMatch(empty, /<button|tabindex=/i);
  const props = { slides: ['Alpha', 'Bravo'], label: 'Demo', value: 100 };
  const html = renderToString(h(Carousel, props));
  assert.match(html, /Bravo/);
  assert.doesNotMatch(html, /Alpha/);
  assert.equal(renderToString(h(Carousel, props)), html);
});
test('a treegrid does not expose collapsed children in server HTML', () => {
  const html = renderToString(
    h(TreeTable, {
      caption: 'Files',
      headers: ['Path', 'Size'],
      rows: [
        {
          id: 'root',
          label: 'Folder',
          value: 2,
          children: [{ id: 'file', label: 'child.txt', value: 2 }],
        },
      ],
    }),
  );
  assert.match(html, /role="treegrid"/);
  assert.match(html, /aria-level="1"/);
  assert.doesNotMatch(html, /child.txt/);
});
test('a controlled dashboard preserves each card once when its data changes', () => {
  const html = renderToString(
    h(
      DashboardGrid,
      { moveLabels: ['Move A', 'Move B'], value: [1, 1, 7] },
      'First',
      'Second',
    ),
  );
  assert.equal(html.match(/Second/g)?.length, 1);
  assert(html.indexOf('Second') < html.indexOf('First'));
});
test('kanban exposes a named movement action even without a pointer', () => {
  const html = renderToString(
    h(Kanban, {
      columns: ['A', 'B'],
      value: [{ id: 'x', title: 'Review', column: 'A' }],
    }),
  );
  assert.match(html, /aria-label="Move Review"/);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /<select/);
});

test('server pages do not apply local sorting or slicing and keep external keys', async () => {
  const { Table } = await import('@neural-ui/react/table');
  const html = renderToString(
    h(Table, {
      caption: 'Totals',
      columns: [
        {
          id: 'id',
          header: 'ID',
          cell: (r) => r.id,
          compare: (a, b) => a.id - b.id,
        },
      ],
      rows: [{ id: 7 }, { id: 3 }],
      getRowId: (r) => r.id,
      totalRows: 18,
      page: 3,
      pageSize: 2,
      sort: { column: 'id', direction: 'ascending' },
      selection: {
        selectPageLabel: 'Page',
        label: (r) => 'Pick ' + r.id,
        selected: [7],
      },
      expansion: {
        label: (r) => 'Open ' + r.id,
        expanded: [3],
        render: (r) => 'Expanded ' + r.id,
      },
    }),
  );
  assert.match(html, /7–8 \/ 18/);
  assert(html.indexOf('Pick 7') < html.indexOf('Pick 3'));
  assert.match(html, /Expanded 3/);
  assert.doesNotMatch(html, /Expanded 7/);
});
test('calendar renders six full weeks with event metadata in UTC', async () => {
  const { Calendar } = await import('@neural-ui/react/calendar');
  const html = renderToString(
    h(Calendar, {
      month: '2024-02',
      defaultValue: '2024-02-29',
      events: [{ id: 'leap', date: '2024-02-29', title: 'Leap Day' }],
    }),
  );
  assert.equal(html.match(/class="neu-calendar__day-select"/g)?.length, 42);
  assert.equal(html.match(/Leap Day/g)?.length, 2);
});

test('Madrid calendar times reject gaps and preserve an existing repeated instant', async () => {
  const { appointmentInstant } = await import('@neural-ui/react/scheduler');
  const zone = 'Europe/Madrid';
  assert.equal(appointmentInstant('2026-03-29T02:30', zone), null);
  const repeated = '2026-10-25T02:30';
  assert.equal(
    appointmentInstant(repeated, zone),
    Date.parse('2026-10-25T00:30Z'),
  );
  const later = Date.parse('2026-10-25T01:30Z');
  assert.equal(appointmentInstant(repeated, zone, later), later);
});
test('weekly meetings keep wall time across DST, including moved and skipped exceptions', async () => {
  const { weeklyAppointments, localMinute } =
    await import('@neural-ui/react/scheduler');
  const zone = 'Europe/Madrid';
  const rule = {
    id: 'a',
    firstDate: '2026-03-22',
    time: '09:00',
    duration: 30,
    title: 'Team',
    timeZone: zone,
  };
  const events = weeklyAppointments(rule, '2026-03-22', 20, zone);
  assert.deepEqual(
    events.map((x) => localMinute(x.start, zone)),
    ['2026-03-22T09:00', '2026-03-29T09:00', '2026-04-05T09:00'],
  );
  assert.equal((events[1].start - events[0].start) / 3600000, 167);
  const override = {
    ...events[0],
    start: Date.parse('2026-03-31T10:00Z'),
    end: Date.parse('2026-03-31T10:30Z'),
  };
  const visible = weeklyAppointments(
    { ...rule, exceptions: { '2026-03-22': override, '2026-03-29': null } },
    '2026-03-29',
    7,
    zone,
  );
  assert.equal(visible.length, 1);
  assert.equal(visible[0].originalDate, '2026-03-22');
  assert.equal(visible[0].start, override.start);
});
