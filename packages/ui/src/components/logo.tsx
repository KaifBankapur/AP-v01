import { type ComponentProps } from "solid-js"

const MARK_D = "M1,65 L1,125 L135,125 L137,164 L2,166 L0,308 L194,309 L194,65 Z M60,220 L135,218 L137,251 L61,252 Z"

export const Mark = (props: { class?: string }) => {
  return (
    <svg
      data-component="logo-mark"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 65 194 244"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path data-slot="logo-logo-mark" d={MARK_D} fill="var(--icon-strong-base)" />
    </svg>
  )
}

export const Splash = (props: Pick<ComponentProps<"svg">, "ref" | "class">) => {
  return (
    <svg
      ref={props.ref}
      data-component="logo-splash"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 65 194 244"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={MARK_D} fill="var(--icon-base)" />
    </svg>
  )
}

export const Logo = (props: { class?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 65 1778 244"
      fill="none"
      classList={{ [props.class ?? ""]: !!props.class }}
    >
      <path
        data-slot="logo-logo-wordmark"
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M1,65 L1,125 L135,125 L137,164 L2,166 L0,308 L194,309 L194,65 Z M60,220 L135,218 L137,251 L61,252 Z M254,76 h6 v180 h-6 Z M260,76 h6 v180 h-6 Z M266,76 h6 v180 h-6 Z M272,76 h6 v180 h-6 Z M278,76 h6 v180 h-6 Z M284,76 h6 v180 h-6 Z M290,76 h6 v36 h-6 Z M290,172 h6 v36 h-6 Z M296,76 h6 v36 h-6 Z M296,172 h6 v36 h-6 Z M302,76 h6 v36 h-6 Z M302,172 h6 v36 h-6 Z M308,76 h6 v36 h-6 Z M308,172 h6 v36 h-6 Z M314,76 h6 v36 h-6 Z M314,172 h6 v36 h-6 Z M320,76 h6 v36 h-6 Z M320,172 h6 v36 h-6 Z M326,76 h6 v36 h-6 Z M326,172 h6 v36 h-6 Z M332,76 h6 v36 h-6 Z M332,172 h6 v36 h-6 Z M338,76 h6 v36 h-6 Z M338,172 h6 v36 h-6 Z M344,76 h6 v36 h-6 Z M344,172 h6 v36 h-6 Z M350,76 h6 v36 h-6 Z M350,172 h6 v36 h-6 Z M356,76 h6 v36 h-6 Z M356,172 h6 v36 h-6 Z M362,76 h6 v180 h-6 Z M368,76 h6 v180 h-6 Z M374,76 h6 v180 h-6 Z M380,76 h6 v180 h-6 Z M386,76 h6 v180 h-6 Z M392,76 h6 v180 h-6 Z M470,136 h6 v120 h-6 Z M476,136 h6 v120 h-6 Z M482,136 h6 v120 h-6 Z M488,136 h6 v120 h-6 Z M494,136 h6 v120 h-6 Z M500,136 h6 v120 h-6 Z M506,220 h6 v36 h-6 Z M512,220 h6 v36 h-6 Z M518,220 h6 v36 h-6 Z M524,220 h6 v36 h-6 Z M530,220 h6 v36 h-6 Z M536,220 h6 v36 h-6 Z M542,220 h6 v36 h-6 Z M548,220 h6 v36 h-6 Z M554,136 h6 v120 h-6 Z M560,136 h6 v120 h-6 Z M566,136 h6 v120 h-6 Z M572,136 h6 v120 h-6 Z M578,136 h6 v120 h-6 Z M584,136 h6 v120 h-6 Z M662,136 h6 v36 h-6 Z M668,136 h6 v36 h-6 Z M674,136 h6 v36 h-6 Z M680,136 h6 v36 h-6 Z M686,136 h6 v36 h-6 Z M692,136 h6 v36 h-6 Z M698,76 h6 v180 h-6 Z M704,76 h6 v180 h-6 Z M710,76 h6 v180 h-6 Z M716,76 h6 v180 h-6 Z M722,76 h6 v180 h-6 Z M728,76 h6 v180 h-6 Z M734,136 h6 v36 h-6 Z M740,136 h6 v36 h-6 Z M746,136 h6 v36 h-6 Z M752,136 h6 v36 h-6 Z M758,136 h6 v36 h-6 Z M764,136 h6 v36 h-6 Z M842,136 h6 v120 h-6 Z M848,136 h6 v120 h-6 Z M854,136 h6 v120 h-6 Z M860,136 h6 v120 h-6 Z M866,136 h6 v120 h-6 Z M872,136 h6 v120 h-6 Z M878,136 h6 v36 h-6 Z M878,220 h6 v36 h-6 Z M884,136 h6 v36 h-6 Z M884,220 h6 v36 h-6 Z M890,136 h6 v36 h-6 Z M890,220 h6 v36 h-6 Z M896,136 h6 v36 h-6 Z M896,220 h6 v36 h-6 Z M902,136 h6 v36 h-6 Z M902,220 h6 v36 h-6 Z M908,136 h6 v36 h-6 Z M908,220 h6 v36 h-6 Z M914,136 h6 v36 h-6 Z M914,220 h6 v36 h-6 Z M920,136 h6 v36 h-6 Z M920,220 h6 v36 h-6 Z M926,136 h6 v120 h-6 Z M932,136 h6 v120 h-6 Z M938,136 h6 v120 h-6 Z M944,136 h6 v120 h-6 Z M950,136 h6 v120 h-6 Z M956,136 h6 v120 h-6 Z M1034,76 h6 v228 h-6 Z M1040,76 h6 v228 h-6 Z M1046,76 h6 v228 h-6 Z M1052,76 h6 v228 h-6 Z M1058,76 h6 v228 h-6 Z M1064,76 h6 v228 h-6 Z M1070,76 h6 v36 h-6 Z M1070,220 h6 v36 h-6 Z M1076,76 h6 v36 h-6 Z M1076,220 h6 v36 h-6 Z M1082,76 h6 v36 h-6 Z M1082,220 h6 v36 h-6 Z M1088,76 h6 v36 h-6 Z M1088,220 h6 v36 h-6 Z M1094,76 h6 v36 h-6 Z M1094,220 h6 v36 h-6 Z M1100,76 h6 v36 h-6 Z M1100,220 h6 v36 h-6 Z M1106,76 h6 v36 h-6 Z M1106,220 h6 v36 h-6 Z M1112,76 h6 v36 h-6 Z M1112,220 h6 v36 h-6 Z M1118,76 h6 v36 h-6 Z M1118,220 h6 v36 h-6 Z M1124,76 h6 v36 h-6 Z M1124,220 h6 v36 h-6 Z M1130,76 h6 v36 h-6 Z M1130,220 h6 v36 h-6 Z M1136,76 h6 v36 h-6 Z M1136,220 h6 v36 h-6 Z M1142,76 h6 v180 h-6 Z M1148,76 h6 v180 h-6 Z M1154,76 h6 v180 h-6 Z M1160,76 h6 v180 h-6 Z M1166,76 h6 v180 h-6 Z M1172,76 h6 v180 h-6 Z M1250,88 h6 v36 h-6 Z M1250,136 h6 v120 h-6 Z M1256,88 h6 v36 h-6 Z M1256,136 h6 v120 h-6 Z M1262,88 h6 v36 h-6 Z M1262,136 h6 v120 h-6 Z M1268,88 h6 v36 h-6 Z M1268,136 h6 v120 h-6 Z M1274,88 h6 v36 h-6 Z M1274,136 h6 v120 h-6 Z M1280,88 h6 v36 h-6 Z M1280,136 h6 v120 h-6 Z M1370,76 h6 v180 h-6 Z M1376,76 h6 v180 h-6 Z M1382,76 h6 v180 h-6 Z M1388,76 h6 v180 h-6 Z M1394,76 h6 v180 h-6 Z M1400,76 h6 v180 h-6 Z M1478,136 h6 v120 h-6 Z M1484,136 h6 v120 h-6 Z M1490,136 h6 v120 h-6 Z M1496,136 h6 v120 h-6 Z M1502,136 h6 v120 h-6 Z M1508,136 h6 v120 h-6 Z M1514,136 h6 v36 h-6 Z M1514,220 h6 v36 h-6 Z M1520,136 h6 v36 h-6 Z M1520,220 h6 v36 h-6 Z M1526,136 h6 v36 h-6 Z M1526,220 h6 v36 h-6 Z M1532,136 h6 v36 h-6 Z M1532,220 h6 v36 h-6 Z M1538,136 h6 v36 h-6 Z M1538,220 h6 v36 h-6 Z M1544,136 h6 v36 h-6 Z M1544,220 h6 v36 h-6 Z M1550,136 h6 v36 h-6 Z M1550,220 h6 v36 h-6 Z M1556,136 h6 v36 h-6 Z M1556,220 h6 v36 h-6 Z M1562,136 h6 v120 h-6 Z M1568,136 h6 v120 h-6 Z M1574,136 h6 v120 h-6 Z M1580,136 h6 v120 h-6 Z M1586,136 h6 v120 h-6 Z M1592,136 h6 v120 h-6 Z M1670,136 h6 v36 h-6 Z M1676,136 h6 v36 h-6 Z M1682,136 h6 v36 h-6 Z M1688,136 h6 v36 h-6 Z M1694,136 h6 v36 h-6 Z M1700,136 h6 v36 h-6 Z M1706,76 h6 v180 h-6 Z M1712,76 h6 v180 h-6 Z M1718,76 h6 v180 h-6 Z M1724,76 h6 v180 h-6 Z M1730,76 h6 v180 h-6 Z M1736,76 h6 v180 h-6 Z M1742,136 h6 v36 h-6 Z M1748,136 h6 v36 h-6 Z M1754,136 h6 v36 h-6 Z M1760,136 h6 v36 h-6 Z M1766,136 h6 v36 h-6 Z M1772,136 h6 v36 h-6 Z"
        fill="var(--icon-base)"
      />
    </svg>
  )
}
