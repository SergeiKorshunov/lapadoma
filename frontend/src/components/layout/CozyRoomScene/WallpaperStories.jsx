import { cn } from '@/utils/cn';
import styles from './WallpaperStories.module.css';

/**
 * Маленькие истории для «обоев» сайта.
 *
 * Они лежат в общем фоне страницы на разных уровнях: при прокрутке
 * иллюстрации остаются на своих местах и постепенно сменяют друг друга.
 * Цвета берутся из CSS-переменных --story-* (см. CozyRoomScene.module.css),
 * поэтому днём и ночью картинки выглядят по-разному.
 */
function StorySvg({ className, children }) {
  return (
    <svg
      className={cn(styles.story, className)}
      viewBox="0 0 320 240"
      preserveAspectRatio="xMidYMid meet"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function CatYarnScene({ className }) {
  return (
    <StorySvg className={className}>
      <ellipse className={styles.shadow} cx="160" cy="212" rx="118" ry="14" />
      <path className={styles.catTail} d="M77 164 C49 164 36 141 51 124 C60 113 73 118 75 129" strokeWidth="13" fill="none" />
      <ellipse className={styles.cat} cx="109" cy="165" rx="60" ry="34" transform="rotate(-6 109 165)" />
      <ellipse className={styles.catLight} cx="143" cy="161" rx="19" ry="23" />
      <path className={styles.catPaw} d="M 146 165 Q 166 158 184 161" strokeWidth="14" fill="none" />
      <path className={styles.catLight} d="M 180 153 C 190 150 198 155 199 162 C 200 169 194 175 187 175 C 181 174 177 170 178 165 C 179 160 178 156 180 153 Z" />
      <path className={styles.catLine} d="M 184 160 q6 -2 11 2 M 182 166 q7 -2 12 2" strokeWidth="1.4" fill="none" opacity=".65" />
      <ellipse className={styles.catLight} cx="143" cy="191" rx="20" ry="8" />
      <circle className={styles.cat} cx="137" cy="128" r="29" />
      <path className={styles.cat} d="M114 110 L107 82 L132 100 Z" />
      <path className={styles.cat} d="M146 100 L168 81 L170 111 Z" />
      <path className={styles.catLight} d="M116 107 L112 92 L125 101 Z" />
      <path className={styles.catLight} d="M150 100 L163 90 L164 105 Z" />
      <circle className={styles.catEye} cx="126" cy="127" r="2.8" />
      <circle className={styles.catEye} cx="146" cy="127" r="2.8" />
      <circle className={styles.eyeWhite} cx="125" cy="126" r="0.9" />
      <circle className={styles.eyeWhite} cx="145" cy="126" r="0.9" />
      <path className={styles.catLine} d="M127 138 Q137 145 147 138" strokeWidth="2.3" fill="none" />
      <path className={styles.catNose} d="M 131 132 Q 137 128 143 132 Q 143 137 137 140 Q 131 137 131 132 Z" />
      <path className={styles.catLine} d="M128 134 Q117 138 111 142 M146 134 Q157 138 163 142" strokeWidth="1.6" fill="none" opacity="0.7" />
      <circle className={styles.yarn} cx="236" cy="183" r="26" />
      <path className={styles.yarnLine} d="M213 176 Q234 165 256 179 M212 189 Q235 179 257 193 M221 202 Q235 191 250 205" strokeWidth="2.5" fill="none" />
      <path className={styles.yarnLine} d="M221 200 Q203 211 188 194" strokeWidth="2.5" fill="none" />
    </StorySvg>
  );
}

export function DogFrisbeeScene({ className }) {
  return (
    <StorySvg className={className}>
      <ellipse className={styles.shadow} cx="160" cy="214" rx="102" ry="12" />
      <path className={styles.motion} d="M36 190 Q18 158 35 126 M58 198 Q38 160 58 118" strokeWidth="3.5" fill="none" opacity="0.65" />
      <path className={styles.dogTail} d="M93 162 C68 156 59 136 70 122" strokeWidth="12" fill="none" />
      <ellipse className={styles.dog} cx="136" cy="158" rx="58" ry="32" transform="rotate(-20 136 158)" />
      <ellipse className={styles.dogLight} cx="174" cy="154" rx="22" ry="28" transform="rotate(-20 174 154)" />
      <path className={styles.dogLeg} d="M111 176 Q104 191 105 203 M137 181 Q133 196 137 206" strokeWidth="15" fill="none" />
      <circle className={styles.dogLight} cx="105" cy="205" r="9" />
      <circle className={styles.dogLight} cx="138" cy="208" r="8" />
      <path className={styles.dogLeg} d="M176 145 Q190 137 202 138 M188 154 Q205 152 218 150" strokeWidth="14" fill="none" />
      <circle className={styles.dogLight} cx="206" cy="138" r="8" />
      <circle className={styles.dogLight} cx="222" cy="150" r="8" />
      <g transform="rotate(-12 202 106)">
        <path className={styles.dog} d="M 178 114 C 178 94 192 80 210 80 C 226 80 238 88 245 100 C 252 102 260 104 267 108 C 276 113 275 123 267 128 L 249 134 C 238 145 216 148 198 141 C 182 135 174 126 178 114 Z" />
        <path className={styles.dogDark} d="M 192 88 C 182 76 198 66 211 78 C 220 86 220 98 210 103 C 201 100 195 95 192 88 Z" />
        <path className={styles.dogLight} d="M 226 107 C 238 102 251 104 261 111 C 269 117 267 127 256 130 L 243 134 C 232 137 222 131 220 122 C 219 117 221 111 226 107 Z" />
        <circle className={styles.dogNose} cx="268" cy="116" r="5" />
        <circle className={styles.dogEye} cx="213" cy="98" r="2.6" />
        <path className={styles.dogLine} d="M 229 122 Q 246 118 261 123" strokeWidth="2.2" fill="none" />
        <path className={styles.tongue} d="M 248 125 Q 250 138 259 136 Q 262 129 258 123 Z" />
      </g>
      <ellipse className={styles.frisbeeDark} cx="258" cy="78" rx="30" ry="10" transform="rotate(-18 258 78)" />
      <ellipse className={styles.frisbee} cx="258" cy="78" rx="24" ry="6.5" transform="rotate(-18 258 78)" />
      <path className={styles.motion} d="M249 109 Q257 99 269 97" strokeWidth="2.5" fill="none" opacity="0.8" />
      <path className={styles.spark} d="M291 93 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" />
    </StorySvg>
  );
}

export function DogBranchScene({ className }) {
  return (
    <StorySvg className={className}>
      <ellipse className={styles.shadow} cx="160" cy="214" rx="122" ry="12" />
      <rect className={styles.trunk} x="18" y="112" width="22" height="98" rx="10" />
      <ellipse className={styles.leaf} cx="28" cy="78" rx="50" ry="54" />
      <circle className={styles.leafDark} cx="68" cy="58" r="22" />
      <circle className={styles.leaf} cx="4" cy="52" r="24" />
      <path className={styles.branch} d="M40 108 l18 -24 M52 130 l18 10" strokeWidth="6" fill="none" />
      <path className={styles.dogTail} d="M96 160 C70 154 62 132 74 118" strokeWidth="12" fill="none" />
      <ellipse className={styles.dog} cx="139" cy="163" rx="56" ry="31" />
      <ellipse className={styles.dogLight} cx="170" cy="160" rx="20" ry="26" />
      <path className={styles.dogLeg} d="M109 178 Q100 190 104 205 M131 183 Q127 195 132 207 M164 177 Q177 190 173 204 M184 169 Q198 185 196 202" strokeWidth="14" fill="none" />
      <circle className={styles.dogLight} cx="104" cy="207" r="8" />
      <circle className={styles.dogLight} cx="132" cy="210" r="8" />
      <circle className={styles.dogLight} cx="173" cy="206" r="8" />
      <circle className={styles.dogLight} cx="196" cy="204" r="8" />
      <path className={styles.dog} d="M 174 143 C 173 127 185 113 202 110 C 217 108 229 114 236 124 C 242 125 247 127 252 131 C 261 137 260 148 250 153 L 233 157 C 223 165 204 166 190 159 C 177 153 169 147 174 143 Z" />
      <path className={styles.dogDark} d="M 190 116 C 180 104 196 94 209 106 C 218 114 218 126 208 131 C 199 128 193 123 190 116 Z" />
      <path className={styles.dogLight} d="M 212 137 C 224 133 238 134 247 140 C 253 145 252 152 244 155 L 232 159 C 221 160 210 153 208 146 C 207 142 209 139 212 137 Z" />
      <circle className={styles.dogNose} cx="253" cy="140" r="4.4" />
      <circle className={styles.dogEye} cx="205" cy="127" r="2.5" />
      <path className={styles.dogLine} d="M 218 147 Q 229 153 241 148" strokeWidth="2" fill="none" />
      <path className={styles.branch} d="M225 142 Q258 149 300 161" strokeWidth="8" fill="none" />
      <path className={styles.branchDark} d="M248 153 l12 -14 M266 158 l10 8" strokeWidth="4" fill="none" />
      <path className={styles.leaf} d="M256 138 l9 -12 l9 11 z" />
      <path className={styles.personSleeve} d="M 320 104 C 312 121 306 136 301 145" strokeWidth="18" fill="none" />
      <path className={styles.personSkin} d="M 302 134 C 310 137 313 144 309 150 C 306 156 299 160 293 159 C 289 159 286 156 288 152 C 291 148 294 144 294 140 C 294 137 298 134 302 134 Z" />
      <path className={styles.personFinger} d="M 295 147 C 290 150 284 153 279 155 M 297 151 C 292 155 286 158 281 160 M 300 156 C 295 159 289 162 284 164" strokeWidth="5.2" />
      <path className={styles.personFinger} d="M 305 140 C 309 143 310 147 309 151" strokeWidth="5" />
      <path className={styles.heart} d="M269 114 c-7 -9 -20 0 -10 10 l10 9 l10 -9 c10 -10 -3 -19 -10 -10z" />
    </StorySvg>
  );
}

export function SleepingCatScene({ className }) {
  return (
    <StorySvg className={className}>
      <ellipse className={styles.shadow} cx="160" cy="209" rx="118" ry="16" />
      <circle className={styles.catGray} cx="158" cy="148" r="66" />
      <path className={styles.catGrayTail} d="M212 170 C242 175 240 206 195 205 C165 204 138 192 128 174" strokeWidth="17" fill="none" />
      <circle className={styles.catGray} cx="118" cy="146" r="32" />
      <path className={styles.catGray} d="M94 126 L86 96 L112 116 Z" />
      <path className={styles.catGray} d="M126 112 L148 94 L150 124 Z" />
      <path className={styles.catGrayLight} d="M97 122 L92 105 L106 116 Z" />
      <path className={styles.catGrayLight} d="M131 114 L144 103 L145 118 Z" />
      <ellipse className={styles.catGrayLight} cx="118" cy="158" rx="15" ry="10" />
      <path className={styles.catGrayLine} d="M104 148 q6 4 12 0 M122 148 q6 4 12 0" strokeWidth="2.2" fill="none" />
      <path className={styles.catNose} d="M114 154 l6 3 -6 3 z" />
      <path className={styles.catGrayLine} d="M93 149 Q84 145 78 143 M93 155 Q84 158 79 162" strokeWidth="1.5" fill="none" opacity="0.7" />
      <path className={styles.catGrayLine} d="M185 87 h13 l-13 16 h13 M207 68 h9 l-9 11 h9" strokeWidth="3" fill="none" />
      <circle className={styles.catGrayLight} cx="176" cy="180" r="18" />
    </StorySvg>
  );
}

export function DogOnBackScene({ className }) {
  return (
    <StorySvg className={className}>
      <ellipse className={styles.shadow} cx="160" cy="211" rx="130" ry="15" />
      <ellipse className={styles.dog} cx="172" cy="164" rx="76" ry="40" />
      <ellipse className={styles.dogLight} cx="170" cy="168" rx="58" ry="25" />
      <path className={styles.dogLeg} d="M 128 146 C 119 134 119 114 124 102 M 154 142 C 149 128 150 110 156 96 M 192 144 C 194 132 201 121 207 112 M 216 149 C 226 141 234 133 238 124" strokeWidth="16" fill="none" />
      <circle className={styles.dogLight} cx="124" cy="102" r="9" />
      <circle className={styles.dogLight} cx="157" cy="95" r="9" />
      <circle className={styles.dogLight} cx="207" cy="112" r="9" />
      <circle className={styles.dogLight} cx="238" cy="124" r="9" />
      <path className={styles.dogTail} d="M239 165 C265 163 274 145 263 132" strokeWidth="12" fill="none" />
      <path className={styles.dog} d="M 86 111 C 104 111 116 123 116 141 C 116 159 104 172 86 172 C 68 172 56 159 56 141 C 56 123 68 111 86 111 Z" />
      <path className={styles.dogDark} d="M 67 119 C 56 114 52 127 57 139 C 60 147 68 150 75 146 C 70 136 68 126 67 119 Z" />
      <path className={styles.dogDark} d="M 106 119 C 117 114 121 127 116 139 C 113 147 105 150 98 146 C 103 136 105 126 106 119 Z" />
      <ellipse className={styles.dogLight} cx="86" cy="154" rx="17" ry="13" />
      <circle className={styles.dogNose} cx="86" cy="148" r="4.6" />
      <path className={styles.dogLine} d="M 73 137 q6 4 12 0 M 88 137 q6 4 12 0" strokeWidth="2.2" fill="none" />
      <path className={styles.dogLine} d="M 79 130 q6 -4 13 0" strokeWidth="1.7" fill="none" opacity=".55" />
      <path className={styles.dogLine} d="M 76 162 q10 7 20 0" strokeWidth="1.8" fill="none" />
      <path className={styles.tongue} d="M 82 166 q0 10 10 10 q8 -5 4 -12 z" />
    </StorySvg>
  );
}

export function HugScene({ className }) {
  return (
    <StorySvg className={className}>
      <ellipse className={styles.shadow} cx="160" cy="212" rx="126" ry="14" />

      {/* Человек: мягкие колени, плечи, шея и собранные волосы */}
      <ellipse className={styles.personPants} cx="214" cy="201" rx="43" ry="22" />
      <ellipse className={styles.personPantsDark} cx="235" cy="196" rx="28" ry="15" transform="rotate(14 235 196)" />
      <path className={styles.personTop} d="M 172 216 C 176 172 188 140 208 132 C 230 138 244 168 250 216 C 240 224 186 224 172 216 Z" />
      <path className={styles.personSkin} d="M 198 108 C 202 106 218 106 222 108 L 222 140 C 216 148 204 148 198 140 Z" />
      <circle className={styles.personHair} cx="211" cy="48" r="15" />
      <path className={styles.personSkin} d="M 210 56 C 230 56 243 71 242 92 C 241 113 228 130 210 132 C 192 130 179 113 178 92 C 177 71 190 56 210 56 Z" />
      <path className={styles.personHair} d="M 178 96 C 174 70 189 51 210 49 C 232 49 246 67 242 96 C 238 82 228 72 214 69 C 199 66 187 75 181 92 C 180 100 181 106 183 112 C 178 107 177 102 178 96 Z" />
      <path className={styles.personLine} d="M 191 91 q6 4 12 0 M 217 91 q6 4 12 0" strokeWidth="2.2" fill="none" />
      <path className={styles.personLine} d="M 190 82 q6 -4 12 -1 M 218 81 q6 -3 12 1" strokeWidth="1.8" fill="none" opacity=".65" />
      <path className={styles.personLine} d="M 210 93 C 208 99 209 104 213 106" strokeWidth="2" fill="none" opacity=".7" />
      <path className={styles.personLine} d="M 202 112 q8 6 16 0" strokeWidth="2" fill="none" opacity=".8" />
      <path className={styles.personHairStroke} d="M 181 75 C 184 61 196 52 210 51" strokeWidth="4" />

      {/* Собака */}
      <path className={styles.dogTail} d="M93 184 C65 185 48 169 57 151" strokeWidth="12" fill="none" />
      <ellipse className={styles.dog} cx="132" cy="162" rx="44" ry="50" />
      <ellipse className={styles.dogLight} cx="148" cy="160" rx="19" ry="29" />
      <path className={styles.dogLeg} d="M112 180 Q102 196 110 208 M146 183 Q153 197 147 209" strokeWidth="14" fill="none" />
      <path className={styles.dogLight} d="M 103 207 C 103 201 107 197 112 197 C 117 197 121 201 121 207 C 121 212 116 216 111 216 C 106 216 102 213 103 207 Z" />
      <path className={styles.dogLight} d="M 139 208 C 139 202 143 198 148 198 C 153 198 157 202 157 208 C 157 213 152 217 147 217 C 142 217 138 214 139 208 Z" />
      <path className={styles.dog} d="M 117 79 C 142 79 159 93 160 114 C 161 134 145 148 117 148 C 89 148 73 134 74 114 C 75 93 92 79 117 79 Z" />
      <path className={styles.dogDark} d="M 93 94 C 82 86 80 103 83 113 C 86 124 97 127 104 118 C 98 110 95 102 93 94 Z" />
      <path className={styles.dogDark} d="M 141 94 C 152 86 154 103 151 113 C 148 124 137 127 130 118 C 136 110 139 102 141 94 Z" />
      <ellipse className={styles.dogLight} cx="117" cy="123" rx="18" ry="14" />
      <circle className={styles.dogNose} cx="117" cy="117" r="4.5" />
      <path className={styles.dogLine} d="M 100 104 q6 4 12 0 M 122 104 q6 4 12 0" strokeWidth="2.2" fill="none" />
      <path className={styles.dogLine} d="M 109 130 q8 6 16 0" strokeWidth="1.8" fill="none" />

      {/* Руки: кисти с пальцами, лежащие на плече и груди собаки */}
      <path className={styles.personSleeve} d="M 190 143 C 180 138 171 135 163 135" strokeWidth="16" fill="none" />
      <path className={styles.personSleeve} d="M 198 161 C 186 166 176 168 166 169" strokeWidth="16" fill="none" />
      <path className={styles.personSkin} d="M 159 126 C 167 128 171 134 169 140 C 167 145 162 147 157 146 C 152 145 149 141 149 136 C 149 131 153 126 159 126 Z" />
      <path className={styles.personFinger} d="M 154 141 C 151 147 148 152 146 157 M 158 143 C 155 150 153 156 152 162 M 163 143 C 161 151 159 158 158 164 M 167 139 C 165 145 164 151 163 156" strokeWidth="5.5" />
      <path className={styles.personFingerLine} d="M 155 145 C 153 150 151 154 150 158 M 161 146 C 159 151 158 156 157 161 M 165 143 C 164 147 163 151 162 155" strokeWidth="1.2" />
      <path className={styles.personSkin} d="M 163 161 C 169 162 173 167 171 173 C 169 178 164 181 159 180 C 154 179 151 175 151 170 C 151 165 156 160 163 161 Z" />
      <path className={styles.personFinger} d="M 154 172 C 149 174 144 175 139 175 M 156 176 C 150 179 146 180 142 181 M 160 180 C 155 183 151 185 148 186 M 165 178 C 161 182 158 185 156 187" strokeWidth="5.2" />
      <path className={styles.personFingerLine} d="M 154 175 C 150 177 146 178 143 179 M 160 178 C 155 181 152 182 149 183 M 164 176 C 161 179 158 181 156 183" strokeWidth="1.1" />
      <path className={styles.personFinger} d="M 168 132 C 173 134 175 138 174 142" strokeWidth="5" />
      <path className={styles.heart} d="M168 62 c-7 -9 -21 0 -10 10 l10 9 l10 -9 c11 -10 -3 -19 -10 -10z" />
    </StorySvg>
  );
}

export function CatOnLapScene({ className }) {
  return (
    <StorySvg className={className}>
      <ellipse className={styles.shadow} cx="160" cy="211" rx="130" ry="16" />

      {/* Человек сидит по-турецки; волосы короткие, руки уходят под кошку */}
      <ellipse className={styles.personPants} cx="160" cy="198" rx="94" ry="35" />
      <ellipse className={styles.personPantsDark} cx="94" cy="204" rx="43" ry="20" transform="rotate(-14 94 204)" />
      <ellipse className={styles.personPantsDark} cx="226" cy="204" rx="43" ry="20" transform="rotate(14 226 204)" />
      <path className={styles.personPantsLine} d="M 92 207 C 118 215 146 215 178 211 M 228 207 C 202 215 174 215 142 211" strokeWidth="9" />
      <path className={styles.personTopAlt} d="M 123 206 C 121 168 135 140 160 132 C 186 140 199 168 197 206 C 192 217 178 222 160 222 C 142 222 128 217 123 206 Z" />
      <path className={styles.personTopAltDark} d="M 125 204 C 124 175 133 152 148 138 C 137 154 132 179 132 205 Z" opacity=".45" />
      <path className={styles.personSkin} d="M 148 126 C 150 112 170 112 172 126 L 170 138 C 165 143 155 143 150 138 Z" />
      <path className={styles.personSkin} d="M 146 130 C 150 146 170 146 174 130 Z" />
      <path className={styles.personTopAltDark} d="M 144 132 C 150 150 170 150 176 132 C 168 142 152 142 144 132 Z" opacity=".55" />

      <ellipse className={styles.personSkin} cx="126" cy="84" rx="6" ry="11" />
      <ellipse className={styles.personSkin} cx="194" cy="84" rx="6" ry="11" />
      <path className={styles.personSkin} d="M 160 47 C 181 47 194 62 194 83 C 194 103 180 117 160 120 C 140 117 126 103 126 83 C 126 62 139 47 160 47 Z" />
      <path className={styles.personHair} d="M 127 86 C 124 61 138 43 160 41 C 183 41 197 59 193 86 C 188 71 180 63 167 59 C 153 55 140 64 135 80 C 133 86 133 92 133 98 C 131 94 130 90 127 86 Z" />
      <path className={styles.personHairStroke} d="M 133 77 C 137 61 148 51 160 48" strokeWidth="4" />
      <path className={styles.personLine} d="M 144 74 C 148 70 154 70 158 73 M 162 73 C 166 70 172 70 176 74" strokeWidth="1.7" fill="none" opacity=".65" />
      <path className={styles.personLine} d="M 148 82 q5 4 10 0 M 162 82 q5 4 10 0" strokeWidth="2.2" fill="none" />
      <path className={styles.personLine} d="M 160 86 C 158 91 159 95 162 97" strokeWidth="1.9" fill="none" opacity=".7" />
      <path className={styles.personLine} d="M 153 104 q7 5 14 0" strokeWidth="2" fill="none" opacity=".8" />

      {/* Руки уходят к кошке и скрываются за её пушистым боком */}
      <path className={styles.personSleeveAlt} d="M 130 145 C 119 158 118 171 125 181" strokeWidth="16" fill="none" />
      <path className={styles.personSleeveAlt} d="M 190 145 C 201 158 202 171 195 181" strokeWidth="16" fill="none" />

      {/* Кошка, свернувшаяся на коленях */}
      <path className={styles.catTail} d="M 211 170 C 234 182 226 205 194 206 C 166 207 142 201 130 190" strokeWidth="12" fill="none" />
      <path className={styles.cat} d="M 108 178 C 106 158 128 146 157 146 C 188 146 212 158 214 178 C 216 196 194 205 161 205 C 131 205 110 196 108 178 Z" />
      <ellipse className={styles.catLight} cx="149" cy="181" rx="28" ry="20" opacity=".9" />
      <path className={styles.catLight} d="M 137 194 C 135 187 139 182 145 182 C 151 182 155 187 154 194 C 153 200 148 203 144 203 C 140 203 137 200 137 194 Z" />
      <path className={styles.catLight} d="M 162 196 C 160 189 164 184 170 184 C 176 184 180 189 179 196 C 178 202 173 205 169 205 C 165 205 162 202 162 196 Z" />
      <path className={styles.cat} d="M 187 132 C 203 132 213 143 213 156 C 213 169 201 178 187 178 C 173 178 162 169 162 156 C 162 143 173 132 187 132 Z" />
      <path className={styles.cat} d="M 169 141 L 163 121 L 180 133 Z" />
      <path className={styles.cat} d="M 192 131 L 207 120 L 207 144 Z" />
      <path className={styles.catLight} d="M 170 139 L 168 128 L 177 135 Z" />
      <path className={styles.catLight} d="M 195 134 L 204 128 L 204 140 Z" />
      <ellipse className={styles.catLight} cx="187" cy="163" rx="12" ry="9" />
      <path className={styles.catLine} d="M 179 151 q5 4 10 0 M 188 150 q5 4 10 0" strokeWidth="2" fill="none" />
      <path className={styles.catNose} d="M 184 160 l6 3 -6 4 z" />
      <path className={styles.catLine} d="M 183 165 Q 180 168 175 167 M 195 165 Q 198 168 203 167" strokeWidth="1.4" fill="none" opacity=".7" />
    </StorySvg>
  );
}

export function CatEatingScene({ className }) {
  return (
    <StorySvg className={className}>
      <ellipse className={styles.shadow} cx="160" cy="211" rx="120" ry="15" />
      <path className={styles.catTail} d="M79 163 C51 163 38 141 52 124 C61 113 74 119 75 129" strokeWidth="13" fill="none" />
      <ellipse className={styles.cat} cx="119" cy="160" rx="55" ry="34" />
      <ellipse className={styles.catLight} cx="151" cy="158" rx="21" ry="25" />
      <path className={styles.catPaw} d="M153 172 Q169 181 174 197" strokeWidth="15" fill="none" />
      <circle className={styles.catLight} cx="174" cy="199" r="10" />
      <ellipse className={styles.catLight} cx="130" cy="193" rx="20" ry="8" />
      <circle className={styles.cat} cx="185" cy="170" r="27" />
      <path className={styles.cat} d="M162 154 L155 128 L180 144 Z" />
      <path className={styles.cat} d="M188 143 L210 130 L211 157 Z" />
      <path className={styles.catLight} d="M164 151 L160 138 L174 146 Z" />
      <path className={styles.catLight} d="M192 147 L206 139 L206 152 Z" />
      <path className={styles.catLine} d="M179 174 q6 4 12 0 M193 172 q5 4 10 0" strokeWidth="2.2" fill="none" />
      <path className={styles.catNose} d="M 188 182 Q 194 178 200 182 Q 200 187 194 190 Q 188 187 188 182 Z" />
      <path className={styles.catLine} d="M187 185 Q180 182 174 184 M199 184 Q206 182 212 185" strokeWidth="1.4" fill="none" opacity="0.7" />
      <path className={styles.bowl} d="M213 187 Q218 215 247 215 Q276 215 281 187 Z" />
      <ellipse className={styles.bowlDark} cx="247" cy="187" rx="34" ry="9" />
      <ellipse className={styles.food} cx="247" cy="184" rx="25" ry="7" />
      <circle className={styles.foodDark} cx="232" cy="185" r="4" />
      <circle className={styles.food} cx="248" cy="180" r="6" />
      <circle className={styles.foodDark} cx="262" cy="186" r="5" />
      <path className={styles.motion} d="M229 166 q6 -9 14 -7" strokeWidth="2.4" fill="none" opacity="0.7" />
    </StorySvg>
  );
}
