import { Link } from '@tanstack/react-router'
import { CATEGORY_LABELS, formatDate, imageUrl, type Card } from '../lib/cards'
import { CardArt } from './CardArt'

export function CardTile({ card }: { card: Card }) {
  return (
    <Link to="/cards/$cardId" params={{ cardId: card.id }} className="tile">
      <div className="tile-art">
        <CardArt src={imageUrl(card)} alt={card.name} />
        {card.category !== 'base' && <span className="tile-flag">{CATEGORY_LABELS[card.category]}</span>}
      </div>
      <div className="tile-body">
        <span className="tile-no">{card.cardNo || card.set}</span>
        <span className="tile-name">{card.name}</span>
        <span className="tile-title">{formatDate(card.date)}</span>
      </div>
    </Link>
  )
}
