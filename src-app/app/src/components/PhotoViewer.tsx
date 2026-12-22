import { Carousel } from '@mantine/carousel'
import { Anchor, Modal, Text } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import type { EmblaCarouselType } from 'embla-carousel'
import { useEffect, useRef, useState } from 'react'
import { money } from '../data'
import type { Flat } from '../types'

export function PhotoViewer({ flat, start, onClose }: { flat?: Flat; start: number; onClose: () => void }) {
  const phone = useMediaQuery('(max-width: 899px)')
  const [index, setIndex] = useState(start)
  const embla = useRef<EmblaCarouselType>(null)
  const photos = flat?.photos ?? []

  useEffect(() => setIndex(start), [flat, start])

  useEffect(() => {
    if (!flat) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') embla.current?.scrollPrev()
      if (e.key === 'ArrowRight') embla.current?.scrollNext()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [flat])

  return (
    <Modal
      opened={!!flat}
      onClose={onClose}
      size="min(1100px, 96vw)"
      fullScreen={phone}
      centered
      closeButtonProps={{ 'aria-label': 'Закрыть' }}
      title={flat && `${money(flat.price)} · ${flat.rooms} комнаты, ${flat.area} м²`}
    >
      {flat && (
        <>
          <Carousel
            key={flat.id}
            initialSlide={start}
            emblaOptions={{ loop: true }}
            getEmblaApi={(api) => (embla.current = api)}
            onSlideChange={setIndex}
            previousControlProps={{ 'aria-label': 'Предыдущее фото' }}
            nextControlProps={{ 'aria-label': 'Следующее фото' }}
          >
            {photos.map((src) => (
              <Carousel.Slide key={src}>
                <img className="big" src={src} alt="" loading="lazy" referrerPolicy="no-referrer" />
              </Carousel.Slide>
            ))}
          </Carousel>
          <Text ta="center" mt="sm">
            <span id="viewnum">
              {index + 1} из {photos.length}
            </span>{' '}
            ·{' '}
            <Anchor href={flat.urls[0]} target="_blank" rel="noopener">
              Открыть объявление
            </Anchor>
          </Text>
        </>
      )}
    </Modal>
  )
}
