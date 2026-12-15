'use client';
import { useNeuralConfig } from './config.js';

import { Button } from './button.js';
import { Select } from './select.js';
import { Input } from './input.js';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export type FilterRule = {
  field: string;
  op: '=' | '>' | '<' | 'between' | 'contains';
  value: string;
};
export type FilterGroup = {
  join: 'and' | 'or';
  rules: readonly (FilterRule | FilterGroup)[];
};
export function matchesFilter(
  group: FilterGroup,
  record: Readonly<Record<string, unknown>>,
): boolean {
  function match(r: FilterRule | FilterGroup): boolean {
    if ('join' in r) return matchesFilter(r, record);
    const actual = record[r.field];
    if (actual == null || !r.value.trim()) return false;
    if (r.op === 'contains')
      return String(actual)
        .toLowerCase()
        .includes(r.value.trim().toLowerCase());
    if (r.op === '=') return String(actual) === r.value.trim();
    const number = Number(actual);
    if (!Number.isFinite(number)) return false;
    if (r.op === 'between') {
      const parts = r.value.split(',');
      if (parts.length !== 2 || parts.some((x) => !x.trim())) return false;
      return number >= Number(parts[0]) && number <= Number(parts[1]);
    }
    return r.op === '>' ? number > Number(r.value) : number < Number(r.value);
  }
  return (
    group.rules.length === 0 ||
    (group.join === 'and' ? group.rules.every(match) : group.rules.some(match))
  );
}
export type FilterBuilderProps = State<readonly FilterRule[]> & {
  readOnly?: boolean;
  fields: readonly string[];
  renderEditor?: (
    rule: FilterRule,
    update: (value: string) => void,
    readOnly: boolean,
  ) => React.ReactNode;
  add?: string;
  remove?: string;
  locale?: 'es' | 'en';
  label?: string;
  expression?: FilterGroup;
  onExpressionChange?: (value: FilterGroup) => void;
  maxDepth?: number;
};
export function FilterBuilder({
  readOnly,
  fields,
  renderEditor,
  add,
  remove,
  locale: localeProp,
  label,
  expression,
  onExpressionChange,
  maxDepth = 3,
  ...state
}: FilterBuilderProps) {
  const config = useNeuralConfig();
  const locale =
    localeProp ?? (config.locale?.toLowerCase().startsWith('es') ? 'es' : 'en');

  const [rules, set] = useValue<readonly FilterRule[]>(state, []);
  const t = (a: string, b: string) => (locale === 'es' ? a : b);
  const options = (names: Record<string, string>) =>
    Object.entries(names).map(([value, label]) => ({ value, label }));
  const fresh = (): FilterRule => ({
    field: fields[0] ?? '',
    op: '=',
    value: '',
  });
  function invalid(rule: FilterRule | FilterGroup): boolean {
    if ('join' in rule) return rule.rules.some(invalid);
    if (!rule.value.trim() || rule.op === 'contains' || rule.op === '=')
      return false;
    const values = rule.value.split(',');
    return (
      values.length !== (rule.op === 'between' ? 2 : 1) ||
      values.some((v) => !v.trim() || !Number.isFinite(Number(v))) ||
      (values.length === 2 && Number(values[0]) > Number(values[1]))
    );
  }
  function render(
    group: FilterGroup,
    change: (next: FilterGroup) => void,
    depth: number,
  ) {
    const title = depth
      ? t('Grupo', 'Group')
      : (label ?? t('Filtros', 'Filters'));
    const replace = (i: number, item: FilterRule | FilterGroup) =>
      change({
        ...group,
        rules: group.rules.map((r, j) => (i === j ? item : r)),
      });
    return (
      <fieldset
        disabled={readOnly}
        className={depth ? 'neu-filter-builder__nested' : undefined}
      >
        <legend
          className={depth ? 'neu-filter-builder__group-title' : undefined}
        >
          {title}
        </legend>
        {expression && (
          <div className="neu-filter-builder__operator">
            <Select
              staticLabel
              className="neu-select--sm"
              label={t('Combinar condiciones', 'Combine conditions')}
              options={options({
                and: t('Todas las condiciones', 'All conditions'),
                or: t('Alguna condición', 'Any condition'),
              })}
              value={group.join}
              onValueChange={(v) =>
                change({ ...group, join: v as FilterGroup['join'] })
              }
            />
          </div>
        )}
        {group.rules.map((r, i) => (
          <div className="neu-filter-builder__entry" key={i}>
            {'join' in r ? (
              render(r, (next) => replace(i, next), depth + 1)
            ) : (
              <div className="neu-filter-builder__condition">
                <div>
                  <Select
                    staticLabel
                    className="neu-select--sm"
                    label={t('Campo', 'Field')}
                    options={fields.map((value) => ({ value, label: value }))}
                    value={r.field}
                    onValueChange={(field) => replace(i, { ...r, field })}
                  />
                </div>
                <div>
                  <Select
                    staticLabel
                    className="neu-select--sm"
                    label={t('Comparación', 'Comparison')}
                    value={r.op}
                    options={options({
                      '=': t('Igual', 'Equals'),
                      '>': t('Mayor que', 'Greater than'),
                      '<': t('Menor que', 'Less than'),
                      between: t('Entre', 'Between'),
                      contains: t('Contiene', 'Contains'),
                    })}
                    onValueChange={(op) =>
                      replace(i, { ...r, op: op as FilterRule['op'] })
                    }
                  />
                </div>
                {renderEditor?.(
                  r,
                  (value) => {
                    if (!readOnly) replace(i, { ...r, value });
                  },
                  !!readOnly,
                ) ?? (
                  <Input
                    staticLabel
                    controlSize="sm"
                    label={t('Valor', 'Value')}
                    value={r.value}
                    hint={
                      r.op === 'between'
                        ? t(
                            'Dos límites separados por coma. Ej. 2, 5',
                            'Comma-separated limits, e.g. 2, 5',
                          )
                        : undefined
                    }
                    onChange={(e) =>
                      replace(i, { ...r, value: e.target.value })
                    }
                  />
                )}
              </div>
            )}
            {!readOnly && (
              <Button
                size="sm"
                tone="neutral"
                variant="ghost"
                onClick={() =>
                  change({
                    ...group,
                    rules: group.rules.filter((_, j) => i !== j),
                  })
                }
              >
                {remove ?? t('Quitar', 'Remove')}
              </Button>
            )}
          </div>
        ))}
        {!readOnly && (
          <div className="neu-filter-builder__actions">
            <Button
              size="sm"
              tone="neutral"
              variant="outline"
              disabled={!fields.length}
              onClick={() =>
                change({ ...group, rules: [...group.rules, fresh()] })
              }
            >
              {add ?? t('Añadir condición', 'Add condition')}
            </Button>
            {expression && depth < maxDepth && (
              <Button
                size="sm"
                tone="neutral"
                variant="ghost"
                disabled={!fields.length}
                onClick={() =>
                  change({
                    ...group,
                    rules: [...group.rules, { join: 'and', rules: [fresh()] }],
                  })
                }
              >
                {t('Añadir grupo', 'Add group')}
              </Button>
            )}
          </div>
        )}
      </fieldset>
    );
  }
  return (
    <div className="neu-filter-builder">
      {render(
        expression ?? { join: 'and', rules },
        (next) => {
          if (expression) onExpressionChange?.(next);
          else set(next.rules.filter((r): r is FilterRule => 'field' in r));
        },
        0,
      )}
      {(expression?.rules ?? rules).some(invalid) && (
        <p className="neu-filter-builder__status" role="status">
          {t(
            'Introduce un número o un intervalo válido.',
            'Enter a valid number or range.',
          )}
        </p>
      )}
    </div>
  );
}
