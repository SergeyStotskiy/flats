import { Carousel } from '@mantine/carousel'
import { Anchor, Badge, Box, Button, Card, Collapse, Group, Paper, Stack, Text, Textarea } from '@mantine/core'
import {
  IconChevronDown,
  IconEye,
  IconEyeOff,
  IconHeart,
  IconHeartFilled,
  IconMapPin,
  IconPhone,
  IconX,
} from '@tabler/icons-react'
import { useState } from 'react'
import { FLATS, money, site } from '../data'
import { districtMedians, fromMedian, listedAgo } from '../stats'
import type { Flat, Mark } from '../types'

export interface CardActions {
  onPhoto: (id: string, index: number) => void
  onMap: (id: string) => void
  onFav: (id: string) => void
  onCall: (id: string) => void
  /** the listing or a photo was opened, or the flat was marked by hand */
  onSeen: (id: string, seen?: boolean) => void
  onRemove: (id: string) => void
  onNote: (id: string, text: string) => void
}

const TAGS = [
  ['ren', 'С ремонтом'],
  ['raw', 'Нужен ремонт'],
  ['gas', 'Газ'],
  ['gen', 'Генератор'],
  ['brick', 'Кирпич'],
] as const

// computed once, when the first card is drawn: the flats are loaded by then
let medians: Map<string, number> | undefined

interface Props extends CardActions {
  flat: Flat
  mark?: Mark
  /** the side panel shows all details at once */
  full?: boolean
}

function Photos({ flat, onPhoto }: { flat: Flat; onPhoto: CardActions['onPhoto'] }) {
  const [index, setIndex] = useState(0)
  const photos = flat.photos!
  return (
    <Box pos="relative">
      <Carousel
        height={220}
        withControls={photos.length > 1}
        emblaOptions={{ loop: true }}
        onSlideChange={setIndex}
        classNames={{ controls: 'arrows' }}
        previousControlProps={{ 'aria-label': 'Предыдущее фото' }}
        nextControlProps={{ 'aria-label': 'Следующее фото' }}
      >
        {photos.map((src, i) => (
          <Carousel.Slide key={src}>
            <img
              className="photo"
              src={src}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              onClick={() => onPhoto(flat.id, i)}
            />
          </Carousel.Slide>
        ))}
      </Carousel>
      <Badge className="count" color="dark" variant="filled">
        {index + 1} / {photos.length}
      </Badge>
    </Box>
  )
}

export function FlatCard({ flat: d, mark: m = {}, full, ...on }: Props) {
  // open by default only if there already was a note when the card appeared
  const [open, setOpen] = useState(!!m.t)

  medians ??= districtMedians(FLATS)
  const compared = fromMedian(d, medians)

  const details = (
    <Stack gap="xs" mt="xs">
      <Textarea
        aria-label="Заметка"
        placeholder="Что сказали по телефону, впечатления"
        autosize
        minRows={3}
        value={m.t ?? ''}
        onChange={(e) => on.onNote(d.id, e.currentTarget.value)}
      />
      <Text fw={600} mt="xs">
        Описание продавца
      </Text>
      <Text size="sm" style={{ whiteSpace: 'pre-line' }}>
        {d.text || 'Описание не удалось получить. Откройте объявление.'}
      </Text>
      <Text size="xs" c="dimmed">
        Объявление от {d.date} ({site(d.urls[0])}).
      </Text>
      <Paper withBorder p="sm" mt="xs">
        <Group justify="space-between" gap="xs">
          <Text fw={600}>Оценка по цене и тексту объявления</Text>
          <Badge size="lg" variant="light">
            {d.score} из 100
          </Badge>
        </Group>
        {d.note && d.kind !== 'bad' && (
          <Text size="sm" mt="xs">
            {d.note}
          </Text>
        )}
        {(
          [
            ['Плюсы', '+'],
            ['Минусы', '-'],
          ] as const
        ).map(([title, sign]) => {
          const reasons = d.why.split(', ').filter((r) => r.includes(` ${sign}`))
          return (
            !!reasons.length && (
              <Text size="sm" mt={6} key={title}>
                <b>{title}:</b> {reasons.map((r) => r.slice(0, r.lastIndexOf(` ${sign}`))).join(', ')}.
              </Text>
            )
          )
        })}
        <Text size="xs" c="dimmed" mt="xs">
          Оценка считается по цене и словам в объявлении, начиная с 50 баллов
          {d.pick && '; эту квартиру ИИ отметил как свой выбор'}. Это только подсказка.
        </Text>
      </Paper>
      {d.urls.length > 1 && (
        <Text size="sm">
          Другие объявления:{' '}
          {d.urls.slice(1).map((u, i) => (
            <Anchor key={u} href={u} target="_blank" rel="noopener" mr="xs" inherit>
              {site(u)} {i + 2}
            </Anchor>
          ))}
        </Text>
      )}
    </Stack>
  )

  return (
    <Card
      component="article"
      withBorder
      shadow="xs"
      padding="md"
      className={`card ${m.s === 'no' ? 'no' : m.v ? 'seen' : ''}`}
    >
      {!!d.photos?.length && (
        <Card.Section>
          <Photos flat={d} onPhoto={on.onPhoto} />
        </Card.Section>
      )}

      <Group justify="space-between" align="baseline" mt="sm" gap="xs">
        <Text fz={26} fw={700} lh={1.2}>
          {money(d.price)}
        </Text>
        <Text size="sm" c="dimmed">
          {money(d.pm)} за м²
        </Text>
      </Group>
      {compared && (
        <Text size="sm" ta="right" c="dimmed">
          {compared}
        </Text>
      )}
      <Text fw={600}>
        {d.rooms} комнаты · {d.area} м² · этаж {d.floor}
        {d.fl ? ` из ${d.fl}` : ''}
      </Text>
      <Text size="sm">Кухня {d.k ? `${d.k} м²` : 'не указана'}</Text>
      <Text size="sm" c="dimmed" lineClamp={full ? undefined : 2}>
        {d.name}
      </Text>
      <Text size="sm" c="dimmed">
        Объявление появилось {listedAgo(d.date)}
      </Text>

      <Group gap={6} mt="xs">
        {m.v ? (
          <Badge color="gray" variant="filled" leftSection={<IconEye size={12} />}>
            Просмотрено
          </Badge>
        ) : (
          <Badge color="blue" variant="filled">
            Новая
          </Badge>
        )}
        {d.gone && <Badge color="red">Объявление снято</Badge>}
        {d.kind === 'ok' && (
          <Badge color="green" variant="light">
            Проверено
          </Badge>
        )}
        {d.kind === 'bad' && (
          <Badge color="red" variant="light">
            Осторожно
          </Badge>
        )}
        {TAGS.filter(([key]) => d[key]).map(([key, label]) => (
          <Badge key={key} color="gray" variant="light">
            {label}
          </Badge>
        ))}
      </Group>
      {d.kind === 'bad' && (
        <Text size="sm" c="red" mt="xs">
          {d.note}
        </Text>
      )}

      <Box mt="auto" pt="sm">
        <Group gap="xs" grow>
          <Button component="a" href={d.urls[0]} target="_blank" rel="noopener" onClick={() => on.onSeen(d.id, true)}>
            Объявление
          </Button>
          {!full && d.geo && (
            <Button variant="light" leftSection={<IconMapPin size={18} />} onClick={() => on.onMap(d.id)}>
              На карте
            </Button>
          )}
        </Group>
        <Group gap={2} mt="xs" justify="space-between" wrap="wrap">
          <Button
            size="compact-sm"
            variant={m.s === 'fav' ? 'light' : 'subtle'}
            color={m.s === 'fav' ? 'red' : 'gray'}
            aria-pressed={m.s === 'fav'}
            leftSection={m.s === 'fav' ? <IconHeartFilled size={16} /> : <IconHeart size={16} />}
            onClick={() => on.onFav(d.id)}
          >
            Нравится
          </Button>
          <Button
            size="compact-sm"
            variant={m.v ? 'light' : 'subtle'}
            color={m.v ? 'blue' : 'gray'}
            aria-pressed={!!m.v}
            leftSection={m.v ? <IconEye size={16} /> : <IconEyeOff size={16} />}
            onClick={() => on.onSeen(d.id)}
          >
            Смотрели
          </Button>
          <Button
            size="compact-sm"
            variant={m.c ? 'light' : 'subtle'}
            color={m.c ? 'green' : 'gray'}
            aria-pressed={!!m.c}
            leftSection={<IconPhone size={16} />}
            onClick={() => on.onCall(d.id)}
          >
            Звонили
          </Button>
          <Button
            size="compact-sm"
            variant="subtle"
            color="gray"
            leftSection={<IconX size={16} />}
            onClick={() => on.onRemove(d.id)}
          >
            {m.s === 'no' ? 'Вернуть' : 'Убрать'}
          </Button>
        </Group>
        {full ? (
          details
        ) : (
          <>
            <Button
              fullWidth
              size="compact-md"
              variant="transparent"
              mt={4}
              aria-expanded={open}
              rightSection={<IconChevronDown size={16} style={{ rotate: open ? '180deg' : '0deg' }} />}
              onClick={() => setOpen(!open)}
            >
              Заметка и подробности
            </Button>
            <Collapse expanded={open}>{details}</Collapse>
          </>
        )}
      </Box>
    </Card>
  )
}
