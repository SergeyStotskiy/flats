import { Button, Chip, Group, Modal, NativeSelect, Stack, Text, TextInput } from '@mantine/core'
import type { Filters, Flag } from '../types'

const IMPORTANT: [Flag, string][] = [
  ['ren', 'С ремонтом'],
  ['gas', 'Есть газ'],
  ['gen', 'Свет при отключениях'],
  ['brick', 'Кирпичный дом'],
]
const SHOW: [Flag, string][] = [
  ['chk', 'Только проверенные'],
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
      <Text size="sm" fw={500} mb={6}>{title}</Text>
      <Group gap="xs">
        {list.map(([flag, label]) => (
          <Chip
            key={flag}
            checked={filters.flags.includes(flag)}
            onChange={(on) => onChange({ ...filters, flags: on ? [...filters.flags, flag] : filters.flags.filter((f) => f !== flag) })}
          >
            {label}
          </Chip>
        ))}
      </Group>
    </div>
  )

  return (
    <Modal opened={open} onClose={onClose} title="Фильтры" centered size="lg">
      <Stack>
        <NativeSelect
          label="Цена не дороже"
          value={String(filters.max)}
          onChange={(e) => onChange({ ...filters, max: Number(e.currentTarget.value) })}
          data={[75000, 65000, 55000, 45000].map((n) => ({ value: String(n), label: `${n.toLocaleString('ru')} $` }))}
        />
        {chips('Что важно', IMPORTANT)}
        {chips('Показать', SHOW)}
        <TextInput label="Улица или слово" type="search" value={filters.q} onChange={(e) => onChange({ ...filters, q: e.currentTarget.value })} />
        <Group>
          <Button onClick={onClose}>Показать квартиры</Button>
          <Button variant="default" onClick={onReset}>Сбросить</Button>
        </Group>
      </Stack>
    </Modal>
  )
}
