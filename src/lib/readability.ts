/** Keep the ring geometry stable; reflow text rather than reducing accessibility font sizes. */
export function activityRingLayout(
  width: number,
  scale: number,
  formattedSteps: string,
) {
  const innerDiameter = (160 * (80 - 11)) / 100;
  // Conservative digit width with room for separators and the line's vertical extent.
  const textWidth = formattedSteps.length * 20 * scale * 0.8;
  const textHeight = 26 * scale;
  return {
    stacked: width < 340 || scale > 1.2,
    numberOutside: Math.hypot(textWidth, textHeight) + 20 > innerDiameter,
  };
}
