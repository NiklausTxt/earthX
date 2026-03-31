interface CoordDisplayProps {
  lat: number;
  lng: number;
}

function formatCoord(value: number, isLat: boolean): string {
  const abs = Math.abs(value);
  const degrees = Math.floor(abs);
  const minutes = Math.floor((abs - degrees) * 60);
  const seconds = Math.floor((abs - degrees - minutes / 60) * 3600);

  const direction = isLat ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';

  return `${degrees}\u00B0${minutes}'${seconds}"${direction}`;
}

export function CoordDisplay({ lat, lng }: CoordDisplayProps) {
  return `${formatCoord(lat, true)}, ${formatCoord(lng, false)}`;
}
