import {
  ActionIcon,
  Box,
  Button,
  Card,
  Group,
  NativeSelect,
  Paper,
  SegmentedControl,
  SimpleGrid,
  Text,
  Title,
} from '@mantine/core'
import { IconAdjustments, IconHelp } from '@tabler/icons-react'
import type { LatLngBounds } from 'leaflet'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { FiltersDialog } from './components/FiltersDialog'
import { type CardActions, FlatCard } from './components/FlatCard'
import { HelpDialog } from './components/HelpDialog'
import { MapView } from './components/MapView'
import { PhotoViewer } from './components/PhotoViewer'
import { byId, site } from './data'
import { NO_FILTERS, SORTS } from './filters'
import type { Filters, Mark, View } from './types'
import { readUrl, toQuery } from './url'
import { useFound } from './useFound'
import { useMarks } from './useMarks'

const PAGE = 15
const VIEWS: [View, string][] = [
  ['list', 'Список'],
  ['map', 'Карта'],
  ['fav', 'Нравятся'],
]
const ROOMS: [Filters['rooms'], string][] = [
  ['', 'Все'],
  ['2', '2 комнаты'],
  ['3', '3 комнаты'],
]

export function App() {
  const [marks, mark] = useMarks()
  const [initial] = useState(readUrl)
  const [view, setView] = useState<View>(initial.view)
  const [filters, setFilters] = useState(initial.filters)
  const [sort, setSort] = useState<string>(initial.sort)
  const [limit, setLimit] = useState(PAGE)
  const [area, setArea] = useState<LatLngBounds | null>(null)
  const [opened, setOpened] = useState<string[]>(initial.opened)
  const [fitToken, setFitToken] = useState(0)
  const [focus, setFocus] = useState<{ id: string; n: number } | null>(
    initial.opened.length ? { id: initial.opened[0], n: 0 } : null,
  )
  const [dialog, setDialog] = useState<'filters' | 'help' | null>(null)
  const [viewing, setViewing] = useState<{ id: string; index: number } | null>(null)
  const [removed, setRemoved] = useState<{ id: string; before: Mark['s'] } | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const { found, stale, error } = useFound(filters, marks, view, sort)
  // what to do with the map when the flats for the new state are here
  const [pending, setPending] = useState<'filter' | 'restore' | null>('restore')
  const current = area ? found.filter((d) => d.geo && area.contains([d.geo[0], d.geo[1]])) : found
  // how many of the shown flats each site has; a flat listed on two sites counts for both
  const perSite = useMemo(() => {
    const n = new Map<string, number>()
    for (const d of current) for (const name of new Set(d.urls.map(site))) n.set(name, (n.get(name) ?? 0) + 1)
    return n.size ? ` (${[...n].map(([name, c]) => `${name} ${c}`).join(', ')})` : ''
  }, [current])

  const toTop = () => {
    setLimit(PAGE)
    listRef.current?.scrollTo(0, 0)
  }

  /** after a filter change keep the opened flat if it still matches, else refit the map */
  const refilter = () => {
    setArea(null)
    setPending('filter')
    toTop()
  }

  useEffect(() => {
    if (!pending || stale) return
    const ids = new Set(found.map((d) => d.id))
    // a shared link may open a flat that the filters would hide
    const kept = pending === 'filter' ? opened.filter((id) => ids.has(id)) : opened
    setOpened(kept)
    if (!kept.length) setFitToken((n) => n + 1)
    setPending(null)
  }, [pending, stale, found, opened])

  const changeFilters = (next: Filters) => {
    setFilters(next)
    refilter()
  }

  const changeView = (next: View) => {
    setView(next)
    if ((view === 'fav') !== (next === 'fav')) refilter()
    else toTop()
  }

  // a layout effect: the map must be visible before its own effects measure it
  useLayoutEffect(() => {
    document.body.dataset.view = view
  }, [view])

  // a new view is a new history entry; other changes replace the current one
  const shownView = useRef(initial.view)
  useEffect(() => {
    const query = toQuery({ view, filters, sort, opened })
    const changedView = shownView.current !== view
    shownView.current = view
    if (query === location.search) return
    history[changedView ? 'pushState' : 'replaceState'](null, '', query || location.pathname)
  }, [view, filters, sort, opened])

  useEffect(() => {
    const restore = () => {
      const s = readUrl()
      shownView.current = s.view
      setView(s.view)
      setFilters(s.filters)
      setSort(s.sort)
      setOpened(s.opened)
      setArea(null)
      setLimit(PAGE)
      setPending('restore')
    }
    addEventListener('popstate', restore)
    return () => removeEventListener('popstate', restore)
  }, [])

  useEffect(() => {
    if (!removed) return
    const timer = setTimeout(() => setRemoved(null), 8000)
    return () => clearTimeout(timer)
  }, [removed])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('[role=dialog]')) setOpened([])
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])

  const actions: CardActions = {
    onPhoto: (id, index) => {
      setViewing({ id, index })
      mark(id, { v: 1 })
    },
    // no value = toggle by hand
    onSeen: (id, seen) => mark(id, { v: (seen ?? !marks[id]?.v) ? 1 : 0 }),
    onMap: (id) => {
      setView('map')
      setOpened([id])
      setFocus((f) => ({ id, n: (f?.n ?? 0) + 1 }))
    },
    onFav: (id) => mark(id, { s: marks[id]?.s === 'fav' ? '' : 'fav' }),
    onCall: (id) => mark(id, { c: marks[id]?.c ? 0 : 1 }),
    onRemove: (id) => {
      const before = marks[id]?.s ?? ''
      mark(id, { s: before === 'no' ? '' : 'no' })
      if (before !== 'no') setRemoved({ id, before })
    },
    onNote: (id, t) => mark(id, { t }),
  }

  const activeCount =
    filters.flags.length +
    Number(!!filters.district) +
    Number(filters.max !== NO_FILTERS.max) +
    Number(!!filters.q.trim()) +
    Number(!!filters.floorMin) +
    Number(!!filters.floorMax) +
    Number(!!filters.flMin) +
    Number(!!filters.days)
  const onMap = found.filter((d) => d.geo).length
  const left = current.length - limit

  const viewSwitch = (fullWidth?: boolean) => (
    <SegmentedControl
      fullWidth={fullWidth}
      aria-label="Вид"
      value={view}
      onChange={(v) => changeView(v as View)}
      data={VIEWS.map(([value, label]) => ({ value, label }))}
    />
  )

  return (
    <>
      <Box component="header" px="md" py="sm">
        <Group justify="space-between" wrap="nowrap" align="flex-start">
          <div>
            <Title order={1} fz={{ base: 20, sm: 24 }}>
              Квартиры<span className="wide"> в Киевском районе</span>
            </Title>
            <Text id="cnt" role="status" size="sm" c="dimmed">
              Найдено: {current.length}
              {perSite}. Список обновлён 20.12.2026
            </Text>
          </div>
          <ActionIcon variant="default" size="lg" aria-label="Помощь" onClick={() => setDialog('help')}>
            <IconHelp size={20} />
          </ActionIcon>
        </Group>
        <Group mt="xs" gap="xs">
          <div className="views">{viewSwitch()}</div>
          <SegmentedControl
            aria-label="Сколько комнат"
            value={filters.rooms || 'all'}
            onChange={(v) => changeFilters({ ...filters, rooms: (v === 'all' ? '' : v) as Filters['rooms'] })}
            data={ROOMS.map(([value, label]) => ({ value: value || 'all', label }))}
          />
          <NativeSelect
            aria-label="Порядок"
            value={sort}
            onChange={(e) => {
              setSort(e.currentTarget.value)
              toTop()
            }}
            data={SORTS.map(([value, label]) => ({ value, label }))}
          />
          <Button variant="default" leftSection={<IconAdjustments size={18} />} onClick={() => setDialog('filters')}>
            Фильтры{activeCount ? ` · ${activeCount}` : ''}
          </Button>
        </Group>
      </Box>

      <main>
        <Box id="list" aria-label="Список квартир" ref={listRef} p="md">
          {area && (
            <Group id="areabar" justify="space-between" mb="sm">
              <Text fw={600}>
                Только из видимой части карты: {current.length} из {found.length}
              </Text>
              <Button variant="default" onClick={refilter}>
                Показать все
              </Button>
            </Group>
          )}
          <SimpleGrid
            id="cards"
            type="container"
            cols={{ base: 1, '640px': 2, '960px': 3, '1320px': 4, '1800px': 5, '2300px': 6 }}
          >
            {current.slice(0, limit).map((d) => (
              <FlatCard key={d.id} flat={d} mark={marks[d.id]} {...actions} />
            ))}
          </SimpleGrid>
          {!current.length && (
            <Card withBorder>
              <Text>
                {error
                  ? `Не удалось получить квартиры: ${error}`
                  : stale
                    ? 'Загрузка…'
                    : 'Таких квартир нет. Измените фильтры.'}
              </Text>
            </Card>
          )}
          {left > 0 && (
            <Button id="more" variant="light" fullWidth mt="md" onClick={() => setLimit(limit + PAGE)}>
              Показать ещё (осталось {left})
            </Button>
          )}
        </Box>

        <section id="side" aria-label="Карта">
          <MapView
            flats={found}
            marks={marks}
            opened={opened}
            fitToken={fitToken}
            focus={focus}
            locked={!!area}
            onOpen={setOpened}
            onArea={(bounds) => {
              setArea(bounds)
              setLimit(PAGE)
            }}
          />
          <Paper id="legend" shadow="sm" px="sm" py={6} withBorder>
            <Text size="sm">
              {area ? `Видно на карте: ${current.length}` : `Отмечено квартир: ${onMap}`} из {found.length}. Синие:
              квартиры, красные: понравились. Место примерное.
            </Text>
          </Paper>
          {!!opened.length && (
            <Paper component="aside" id="panel" aria-label="Подробности о квартире" shadow="xl" radius={0} withBorder>
              <Group justify="space-between" px="md" py="xs">
                <Text fw={600}>{opened.length > 1 ? `Квартир в этом месте: ${opened.length}` : 'О квартире'}</Text>
                <Button variant="default" size="compact-md" onClick={() => setOpened([])}>
                  Закрыть
                </Button>
              </Group>
              <Box id="panelbody" key={opened.join()} px="md" pb="md">
                {opened.map((id) => (
                  <Box key={id} mb="sm">
                    <FlatCard full flat={byId.get(id)!} mark={marks[id]} {...actions} />
                  </Box>
                ))}
              </Box>
            </Paper>
          )}
        </section>
      </main>

      <Box component="nav" id="tabs" aria-label="Разделы" p="xs">
        {viewSwitch(true)}
      </Box>

      {removed && (
        <Paper id="toast" role="status" shadow="md" withBorder p="xs" pl="md">
          <Group gap="md" wrap="nowrap">
            <Text>Квартира убрана</Text>
            <Button
              size="compact-md"
              onClick={() => {
                mark(removed.id, { s: removed.before })
                setRemoved(null)
              }}
            >
              Вернуть
            </Button>
          </Group>
        </Paper>
      )}

      <FiltersDialog
        open={dialog === 'filters'}
        filters={filters}
        onChange={changeFilters}
        onReset={() => changeFilters({ ...NO_FILTERS, rooms: filters.rooms })}
        onClose={() => setDialog(null)}
      />
      <HelpDialog open={dialog === 'help'} marks={marks} onClose={() => setDialog(null)} />
      <PhotoViewer
        flat={viewing ? byId.get(viewing.id) : undefined}
        start={viewing?.index ?? 0}
        onClose={() => setViewing(null)}
      />
    </>
  )
}
