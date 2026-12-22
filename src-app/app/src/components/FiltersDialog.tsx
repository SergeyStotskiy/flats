import { Button, Chip, Group, Modal, NativeSelect, NumberInput, Stack, Text, TextInput } from '@mantine/core'
import { FLATS } from '../data'
import { NO_FILTERS } from '../filters'
import type { Filters, Flag } from '../types'
import { AGES } from '../url'

/** a floor number box: empty means "any" */
const floorInput = (label: string, value: number, set: (n: number) => void) => (
  <NumberInput
    label={label}
    placeholder="любой"
    value={value || ''}
    onChange={(v) => set(typeof v === 'number' ? v : 0)}
    min={1}
    max={99}
    allowDecimal={false}
    allowNegative={false}
    hideControls
    inputMode="numeric"
  />
)

const IMPORTANT: [Flag, string][] = [
  ['ren', 'С ремонтом'],
  ['raw', 'Нужен ремонт'],
  ['gas', 'Есть газ'],
  ['gen', 'Свет при отключениях'],
  ['brick', 'Кирпичный дом'],
  ['notlast', 'Не последний этаж'],
]
const SHOW: [Flag, string][] = [
  ['geo', 'Только с точкой на карте'],
  ['photos', 'Больше 3 фото'],
  ['chk', 'Только проверенные'],
  ['unseen', 'Только не просмотренные'],
  ['fav', 'Только понравившиеся'],
  ['gone', 'И убранные тоже'],
]

interface Props {
  open: boolean
  filters: Filters
  onChange: (next: Filters) => void
  onReset: () => void
  onClose: () => void
}

export function FiltersDialog({ open, filters, onChange, onReset, onClose }: Props) {
  const chips = (title: string, list: [Flag, string][]) => (
    <div>
      <Text size="sm" fw={500} mb={6}>
        {title}
      </Text>
      <Group gap="xs">
        {list.map(([flag, label]) => (
          <Chip
            key={flag}
            checked={filters.flags.includes(flag)}
            onChange={(on) =>
              onChange({ ...filters, flags: on ? [...filters.flags, flag] : filters.flags.filter((f) => f !== flag) })
            }
          >
            {label}
          </Chip>
        ))}
      </Group>
    </div>
  )

  const districts = [...new Set(FLATS.flatMap((d) => d.district ?? []))].sort((x, y) => x.localeCompare(y, 'uk'))

  return (
    <Modal opened={open} onClose={onClose} title="Фильтры" centered size="lg">
      <Stack>
        <NumberInput
          label="Цена не дороже, $"
          value={filters.max}
          onChange={(v) => onChange({ ...filters, max: typeof v === 'number' && v > 0 ? v : NO_FILTERS.max })}
          min={1000}
          max={1e6}
          step={5000}
          thousandSeparator=" "
          allowDecimal={false}
          allowNegative={false}
          hideControls
          inputMode="numeric"
        />
        <NativeSelect
          label="Район"
          value={filters.district}
          onChange={(e) => onChange({ ...filters, district: e.currentTarget.value })}
          data={[{ value: '', label: 'все районы' }, ...districts.map((name) => ({ value: name, label: name }))]}
        />
        <Group grow align="flex-start">
          {floorInput('Этаж квартиры от', filters.floorMin, (n) => onChange({ ...filters, floorMin: n }))}
          {floorInput('до', filters.floorMax, (n) => onChange({ ...filters, floorMax: n }))}
        </Group>
        {floorInput('Этажей в доме не меньше', filters.flMin, (n) => onChange({ ...filters, flMin: n }))}
        <NativeSelect
          label="Объявление появилось"
          value={String(filters.days)}
          onChange={(e) => onChange({ ...filters, days: Number(e.currentTarget.value) })}
          data={[
            { value: '0', label: 'за всё время' },
            ...AGES.map((n) => ({ value: String(n), label: `за последние ${n} дн.` })),
          ]}
        />
        {chips('Что важно', IMPORTANT)}
        {chips('Показать', SHOW)}
        <TextInput
          label="Улица или слово"
          type="search"
          value={filters.q}
          onChange={(e) => onChange({ ...filters, q: e.currentTarget.value })}
        />
        <Group>
          <Button onClick={onClose}>Показать квартиры</Button>
          <Button variant="default" onClick={onReset}>
            Сбросить
          </Button>
        </Group>
      </Stack>
    </Modal>
  )
}
