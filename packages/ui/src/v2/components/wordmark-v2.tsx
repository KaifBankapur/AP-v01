import { createUniqueId, type ComponentProps } from "solid-js"
import { WORDMARK_D } from "../../components/logo"

export function WordmarkV2(props: Pick<ComponentProps<"svg">, "class">) {
  const fade = createUniqueId()
  const fadeGradient = createUniqueId()
  const sheen = createUniqueId()
  const weave = createUniqueId()
  const silk = createUniqueId()
  const threads = createUniqueId()

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 188"
      fill="none"
      classList={{ [props.class ?? ""]: !!props.class }}
    >
      <defs>
    <linearGradient id={sheen} x1="0" y1="0" x2="1000" y2="188" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="white" stop-opacity="0.5" />
      <stop offset="0.18" stop-color="white" stop-opacity="0.9" />
      <stop offset="0.36" stop-color="white" stop-opacity="0.55" />
      <stop offset="0.52" stop-color="white" stop-opacity="1" />
      <stop offset="0.7" stop-color="white" stop-opacity="0.6" />
      <stop offset="0.86" stop-color="white" stop-opacity="0.92" />
      <stop offset="1" stop-color="white" stop-opacity="0.45" />
    </linearGradient>
    <pattern id={weave} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(16)">
      <path d="M0,1 H10 M0,6 H10" stroke="white" stroke-opacity="0.85" stroke-width="0.7" />
      <path d="M0,3.5 H10 M0,8.5 H10" stroke="white" stroke-opacity="0.35" stroke-width="0.5" />
    </pattern>
    <mask id={silk} style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="188">
      <rect width="1000" height="188" fill={`url(#${sheen})`} />
    </mask>
    <mask id={threads} style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="188">
      <rect width="1000" height="188" fill={`url(#${weave})`} />
    </mask>
        <mask id={fade} style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="188">
          <rect width="1000" height="188" fill={`url(#${fadeGradient})`} />
        </mask>
        <linearGradient id={fadeGradient} x1="500" y1="94" x2="500" y2="188" gradientUnits="userSpaceOnUse">
          <stop stop-color="white" stop-opacity="0.7" />
          <stop offset="1" stop-color="white" stop-opacity="0" />
        </linearGradient>
      </defs>
      <g opacity="0.6">
        <g mask={`url(#${fade})`}>
          <g opacity="0.6">
            <path d={WORDMARK_D} fill-rule="nonzero" fill="currentColor" mask={`url(#${silk})`} />
            <path d={WORDMARK_D} fill-rule="nonzero" fill="currentColor" opacity="0.3" mask={`url(#${threads})`} />
          </g>
        </g>
      </g>
    </svg>
  )
}
