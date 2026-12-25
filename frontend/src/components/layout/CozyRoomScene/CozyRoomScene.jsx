import { cn } from '@/utils/cn';
import {
  CatEatingScene,
  CatOnLapScene,
  CatYarnScene,
  DogBranchScene,
  DogFrisbeeScene,
  DogOnBackScene,
  HugScene,
  SleepingCatScene,
} from './WallpaperStories';
import styles from './CozyRoomScene.module.css';

/**
 * Тёплые «обои» сайта: домик-разрез, кресло, спящий котик и лампа.
 *
 * Иллюстрация полностью векторная и живёт в фоне на всех страницах.
 * Цвета задаются CSS-переменными, поэтому днём это светлая комната,
 * а ночью — фиолетовая комната с тёплым светом лампы.
 */
export function CozyRoomScene() {
  return (
    <div className={styles.layer} aria-hidden="true">
      <svg
        className={styles.scene}
        viewBox="0 0 760 620"
        preserveAspectRatio="xMaxYMax meet"
        focusable="false"
      >
        {/* Звёзды за окном — только в ночной теме */}
        <g className={styles.nightOnly}>
          <path className={styles.star} d="M106 86 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" />
          <path className={styles.star} d="M246 38 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" />
          <circle className={styles.star} cx="628" cy="54" r="3" />
          <circle className={styles.star} cx="696" cy="118" r="2.4" />
          <circle className={styles.star} cx="46" cy="152" r="2.4" />
        </g>

        <ellipse className={styles.groundShadow} cx="380" cy="584" rx="286" ry="20" />

        {/* Труба и дым */}
        <rect className={styles.chimney} x="548" y="80" width="52" height="152" rx="10" />
        <rect className={styles.chimneyCap} x="540" y="70" width="68" height="18" rx="8" />
        <circle className={styles.smoke} cx="574" cy="61" r="9" />
        <circle className={styles.smoke} cx="562" cy="45" r="12" />
        <circle className={styles.smoke} cx="578" cy="29" r="8" />

        {/* Стены и открытая комната */}
        <rect className={styles.wall} x="125" y="280" width="510" height="294" rx="38" />
        <rect className={styles.room} x="152" y="304" width="464" height="242" rx="28" />
        <path
          className={styles.floor}
          d="M152 468 H616 V518 Q616 546 588 546 H180 Q152 546 152 518 Z"
        />

        <ellipse className={styles.rug} cx="405" cy="516" rx="195" ry="29" />
        <ellipse className={styles.rugInner} cx="405" cy="516" rx="162" ry="19" />
        <circle className={styles.lampGlow} cx="580" cy="330" r="92" />

        {/* Окно: днём солнце, ночью луна и звёзды */}
        <rect className={styles.windowFrame} x="178" y="330" width="140" height="112" rx="18" />
        <rect className={styles.windowSky} x="190" y="342" width="116" height="88" rx="14" />

        <g className={styles.dayOnly}>
          <circle className={styles.sun} cx="276" cy="370" r="14" />
          <path className={styles.sunRay} d="M276 349 v7 M276 384 v7 M255 370 h7 M290 370 h7" />
        </g>

        <g className={styles.nightOnly}>
          <path
            className={styles.moon}
            d="M282 352 A16 16 0 1 0 300 375 A13 13 0 0 1 282 352 Z"
          />
          <circle className={styles.windowStar} cx="206" cy="358" r="2.4" />
          <circle className={styles.windowStar} cx="225" cy="379" r="1.8" />
          <circle className={styles.windowStar} cx="288" cy="402" r="2" />
          <circle className={styles.windowStar} cx="239" cy="352" r="1.6" />
        </g>

        <path className={styles.windowCross} d="M246 342 V430 M190 383 H306" />
        <rect className={styles.windowSill} x="170" y="438" width="156" height="10" rx="5" />
        <path
          className={styles.curtain}
          d="M164 326 Q188 326 197 356 L197 438 Q187 445 175 437 Q164 402 164 372 Z"
        />
        <path
          className={styles.curtain}
          d="M334 326 Q310 326 301 356 L301 438 Q311 445 323 437 Q334 402 334 372 Z"
        />
        <rect className={styles.curtainTie} x="165" y="398" width="28" height="8" rx="4" />
        <rect className={styles.curtainTie} x="305" y="398" width="28" height="8" rx="4" />

        {/* Кресло */}
        <rect className={styles.chairLeg} x="318" y="508" width="18" height="34" rx="7" />
        <rect className={styles.chairLeg} x="484" y="508" width="18" height="34" rx="7" />
        <rect className={styles.chairBack} x="315" y="322" width="190" height="188" rx="68" />
        <rect className={styles.chairBackLight} x="338" y="344" width="144" height="118" rx="50" />
        <rect className={styles.chairArm} x="270" y="388" width="62" height="112" rx="30" />
        <rect className={styles.chairArm} x="488" y="388" width="62" height="112" rx="30" />
        <rect className={styles.chairSeat} x="278" y="430" width="264" height="86" rx="38" />
        <rect className={styles.cushion} x="326" y="403" width="158" height="58" rx="24" />

        <path
          className={styles.blanket}
          d="M491 399 Q520 386 545 401 Q553 431 536 468 Q515 472 500 458 Q492 430 491 399 Z"
        />
        <path className={styles.blanketStripe} d="M506 398 Q525 390 545 403" />

        {/* Спящий котик */}
        <path
          className={styles.catTail}
          d="M449 438 C490 439 489 415 465 416"
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <ellipse className={styles.catBody} cx="430" cy="426" rx="44" ry="22" />
        <circle className={styles.catHead} cx="396" cy="420" r="22" />
        <path className={styles.catEar} d="M380 406 L375 385 L393 396 Z" />
        <path className={styles.catEar} d="M403 396 L420 384 L423 406 Z" />
        <path className={styles.catEarInner} d="M382 403 L379 392 L389 398 Z" />
        <path className={styles.catEarInner} d="M406 398 L417 390 L418 403 Z" />
        <path className={styles.catLine} d="M386 420 q5 4 10 0 M400 420 q5 4 10 0" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path className={styles.catLine} d="M388 403 v9 M397 400 v12 M406 403 v9" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.45" />
        <path className={styles.catNose} d="M393 427 l6 3 -6 4 z" />
        <path className={styles.catLine} d="M389 433 q-8 3 -13 6 M389 436 q-8 5 -12 9 M402 433 q8 3 13 6 M402 436 q8 5 12 9" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.75" />
        <path className={styles.sleepZ} d="M355 388 h11 l-11 13 h11 M343 374 h8 l-8 9 h8" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />

        {/* Торшер */}
        <ellipse className={styles.lampBase} cx="580" cy="505" rx="30" ry="9" />
        <rect className={styles.lampPole} x="577" y="336" width="6" height="170" rx="3" />
        <path className={styles.lampShade} d="M553 314 H607 L596 361 H564 Z" />
        <ellipse className={styles.lampTop} cx="580" cy="314" rx="27" ry="5" />

        {/* Столик с кружкой */}
        <ellipse className={styles.tableBase} cx="216" cy="518" rx="24" ry="8" />
        <rect className={styles.tableStem} x="213" y="486" width="6" height="30" rx="3" />
        <ellipse className={styles.tableTop} cx="216" cy="478" rx="38" ry="12" />
        <rect className={styles.mug} x="203" y="451" width="24" height="25" rx="6" />
        <path className={styles.mugHandle} d="M227 457 q12 0 12 8 q0 8 -12 8" fill="none" strokeWidth="4" strokeLinecap="round" />
        <path className={styles.steam} d="M211 442 q-6 -7 0 -13 q5 -5 0 -11 M221 442 q-6 -7 0 -13 q5 -5 0 -11" fill="none" strokeWidth="2" strokeLinecap="round" opacity="0.55" />

        {/* Крыша — поверх стен и мебели */}
        <path
          className={styles.roof}
          d="M70 272 Q70 242 95 229 L360 67 Q380 57 400 67 L665 229 Q690 242 690 272 L690 285 Q690 300 675 300 H85 Q70 300 70 285 Z"
        />
        <path
          className={styles.roofEave}
          d="M72 279 H688 Q688 300 672 300 H88 Q72 300 72 279 Z"
        />
      </svg>

      <CatYarnScene className={cn(styles.wallpaperStory, styles.storyBall)} />
      <DogFrisbeeScene className={cn(styles.wallpaperStory, styles.storyFrisbee)} />
      <DogBranchScene className={cn(styles.wallpaperStory, styles.storyBranch)} />
      <SleepingCatScene className={cn(styles.wallpaperStory, styles.storySleepCat)} />
      <DogOnBackScene className={cn(styles.wallpaperStory, styles.storyBackDog)} />
      <HugScene className={cn(styles.wallpaperStory, styles.storyHug)} />
      <CatOnLapScene className={cn(styles.wallpaperStory, styles.storyLapCat)} />
      <CatEatingScene className={cn(styles.wallpaperStory, styles.storyEatingCat)} />
    </div>
  );
}
