/** Sunrise over the pyramids: sun, felucca, palms and balloons. Decorative, drawn with the theme tokens. */
export function HeaderArt() {
  return (
    <svg
      viewBox="0 0 1200 340"
      role="img"
      aria-label="Sol sobre las pirámides de Giza, una faluca de velas terracota navegando por el Nilo, palmeras y globos aerostáticos al amanecer"
      className="block h-auto w-full"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g>
        <circle cx="168" cy="132" r="62" style={{ fill: 'var(--primary)' }} />
        <path d="M60 132H96M240 132H276M168 40V56M104 68l10 10M232 68l-10 10" style={{ stroke: 'var(--primary)' }} strokeWidth="2" />
      </g>
      <g style={{ stroke: 'var(--nile)', fill: 'var(--accent)' }} strokeWidth="1.5">
        <path d="M236 262L296 196L356 262Z" />
        <path d="M372 262L528 78L684 262Z" />
        <path d="M628 262L742 140L856 262Z" />
      </g>
      <g style={{ stroke: 'var(--nile)' }} strokeWidth="1" opacity="0.6">
        <path d="M528 78V262M742 140V262M296 196V262" />
        <path d="M492 120H564M458 160H598M424 200H632M398 232H658M706 180H778M676 216H808M272 224H320" />
      </g>
      <g style={{ stroke: 'var(--nile)' }} strokeWidth="1.25">
        <path d="M0 262H1200" />
        <path d="M40 276C120 262 200 262 280 276M380 282C450 270 520 270 590 282M700 278C760 268 830 268 900 278M20 292h70M120 288h120M300 296h90M440 292h60M820 290h110M960 284h80" />
        <path d="M0 308H1200M70 322h90M210 316h60M300 328h110M470 318h50M560 326h130M730 314h80M860 328h60M980 318h110M1120 326h60" />
      </g>
      <g>
        <path d="M920 268L1120 268C1110 290 1090 302 1060 302L968 302C938 300 926 288 920 268Z" style={{ fill: 'var(--nile)' }} />
        <path d="M944 284H1096" style={{ stroke: 'var(--background)' }} strokeWidth="1.5" />
        <path d="M1010 266L1010 108" style={{ stroke: 'var(--foreground)' }} strokeWidth="2" />
        <path d="M1012 116C1060 156 1086 214 1096 266L1012 266Z" style={{ fill: 'var(--primary)' }} />
        <path d="M1008 150C970 180 954 224 950 266L1008 266Z" style={{ fill: 'var(--primary)' }} />
        <path d="M1010 108l22 6l-22 6" style={{ stroke: 'var(--primary)' }} strokeWidth="1.5" />
      </g>
      <g style={{ stroke: 'var(--foreground)' }} strokeWidth="1.5">
        <path d="M1148 262C1154 226 1152 196 1144 168" />
        <path d="M1144 168C1126 160 1110 166 1100 180M1144 168C1132 150 1112 148 1098 154M1144 168C1146 150 1158 138 1176 136M1144 168C1162 156 1182 160 1192 174M1144 168C1158 170 1170 180 1174 194" />
        <path d="M1092 262C1096 232 1094 212 1088 192" />
        <path d="M1088 192C1074 188 1062 194 1056 206M1088 192C1080 178 1064 176 1052 182M1088 192C1090 178 1100 170 1114 170M1088 192C1102 186 1116 192 1120 204" />
      </g>
      <g>
        <path d="M860 36C896 36 912 68 902 96C896 112 884 120 878 128L842 128C836 120 824 112 818 96C808 68 824 36 860 36Z" style={{ fill: 'var(--primary)' }} />
        <path d="M860 36C846 56 846 104 852 128M860 36C874 56 874 104 868 128" style={{ stroke: 'var(--background)' }} strokeWidth="1.5" opacity="0.85" />
        <path d="M846 128L852 142M874 128L868 142M850 142H870V152H850Z" style={{ stroke: 'var(--foreground)' }} strokeWidth="1.5" />
      </g>
      <g>
        <path d="M1090 24C1112 24 1122 44 1116 62C1112 72 1106 76 1102 82L1078 82C1074 76 1068 72 1064 62C1058 44 1068 24 1090 24Z" style={{ fill: 'var(--nile)' }} />
        <path d="M1082 82L1085 90M1098 82L1095 90M1085 90H1095V96H1085Z" style={{ stroke: 'var(--foreground)' }} strokeWidth="1.25" />
      </g>
      <g style={{ stroke: 'var(--foreground)' }} strokeWidth="1.5">
        <path d="M720 60q8-8 16 0q8-8 16 0M770 90q6-6 12 0q6-6 12 0M640 40q6-6 12 0q6-6 12 0" />
      </g>
    </svg>
  );
}
