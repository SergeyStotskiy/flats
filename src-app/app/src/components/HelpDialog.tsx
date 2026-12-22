import { Button, Group, Modal, Stack, Text, Title } from '@mantine/core'
import { FLATS } from '../data'
import type { Marks } from '../types'

function exportFavourites(marks: Marks) {
  const favs = FLATS.filter((d) => marks[d.id]?.s === 'fav')
  if (!favs.length) return alert('Пока нет понравившихся квартир.')
  // the leading quote stops spreadsheets from running a note as a formula
  const cell = (v: unknown) =>
    `"${String(v)
      .replace(/^[=+\-@]/, "'$&")
      .replace(/"/g, '""')}"`
  const rows = [
    ['цена', 'м2', 'комнат', 'этаж', 'ссылка', 'звонили', 'заметка'],
    ...favs.map((d) => [
      d.price,
      d.area,
      d.rooms,
      `${d.floor}/${d.fl}`,
      d.urls[0],
      marks[d.id].c ? 'да' : '',
      marks[d.id].t ?? '',
    ]),
  ]
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob(['\uFEFF' + rows.map((r) => r.map(cell).join(';')).join('\n')], { type: 'text/csv' }),
  )
  a.download = 'ponravilis.csv'
  a.click()
}

export function HelpDialog({ open, marks, onClose }: { open: boolean; marks: Marks; onClose: () => void }) {
  return (
    <Modal opened={open} onClose={onClose} title="Как пользоваться" centered size="lg">
      <Stack gap="sm">
        <Text>
          1. Нажмите «Объявление», чтобы посмотреть телефон.
          <br />
          2. Если квартира понравилась, нажмите «Нравится».
          <br />
          3. Если не подходит, нажмите «Убрать».
          <br />
          4. После звонка нажмите «Звонили» и запишите заметку.
          <br />
          5. На карте нажмите на кружок: справа появятся подробности.
          <br />
          6. Нажмите на фото, чтобы посмотреть все снимки.
        </Text>
        <Title order={4}>Что значат пометки</Title>
        <Text>
          «Проверено»: страница объявления открывалась 14.12.2026. Это не значит, что квартира ещё продаётся. Оценка от
          0 до 100 считается по цене и словам в объявлении, это только подсказка.
        </Text>
        <Title order={4}>Перед задатком</Title>
        <Text>
          Покажите документы нотариусу или юристу. Проверьте собственника, аресты и ипотеку, кто зарегистрирован в
          квартире и узаконены ли перепланировки. Без этого деньги не отдавайте.
        </Text>
        <Text>Отметки и заметки сохраняются только на этом устройстве.</Text>
        <Group>
          <Button onClick={onClose}>Понятно</Button>
          <Button variant="default" onClick={() => exportFavourites(marks)}>
            Сохранить список понравившихся
          </Button>
        </Group>
      </Stack>
    </Modal>
  )
}
