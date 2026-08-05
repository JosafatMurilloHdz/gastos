// utils/geometry.ts
export function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number,
) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;

  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

export function describeArc(
  x: number,
  y: number,
  radius: number,
  startAngle: number,
  endAngle: number,
) {
  // If the arc is exactly 360 degrees, it's a full circle.
  // We need to draw two arcs to make a full circle since SVG arc cannot draw 360 degrees.
  if (Math.abs(endAngle - startAngle) >= 360) {
    return [
      'M', x, y - radius,
      'A', radius, radius, 0, 1, 1, x, y + radius,
      'A', radius, radius, 0, 1, 1, x, y - radius
    ].join(' ');
  }

  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M', start.x, start.y,
    'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y,
  ].join(' ');
}
