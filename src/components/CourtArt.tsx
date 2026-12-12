import { memo } from 'react';

// Each line is literal terminal text. The viewBox scales the character grid
// and the simulation together, including on phones and during rotation.
const PITCH = 520 / 60;

function Lines({ x = 0, y, art, className }: {
  x?: number; y: number; art: string; className: string;
}) {
  return <text className={className} xmlSpace="preserve">
    {art.split('\n').map((row, index) =>
      <tspan key={index} x={x} y={y + index * 14} textLength={row.length * PITCH} lengthAdjust="spacingAndGlyphs">{row}</tspan>
    )}
  </text>;
}

export const CourtArt = memo(function CourtArt() {
  return <>
    <Lines className="sky" x={17} y={23} art={String.raw`         .                 +                     .
                    .                   *
    .                           .                      +
               *                           .`}/>
    <Lines className="moon" x={39} y={36} art={String.raw` .-.
( (
 '-'`}/>
    <Lines className="skyline" y={103} art={String.raw`                            |
               .           /|\           .
      __      _|_         |:::|         _|_
  _  |::|    | . |   __   |:::|   _    | : |    ___
_| |_|  |____| : |__|..|__| : |__| |___|   |___| : |___   __
 | : | .| :: |   | .|  |  |   |  : | . | : | . |   |   |_| :
_|___|__|____|___|__|__|__|___|____|___|___|___|___|___|___|`}/>
    <Lines className="court-lines" y={202} art={String.raw`  ________________________________________________________
 /                       .-'                              \
/                    .-'           .-----------------------\
                   .'            .'     |          (       |
                   '.            '------'------------------'
_____________________'-._` + '_'.repeat(35)}/>
    <Lines className="support" x={53 * PITCH} y={62} art={String.raw`+--+
|  |
|[]|-.
|  | |
|  | |
+--+ |
     |
     |
     |
     |
     |
     |
   __|_`}/>
    <g className="hoop">
      <Lines className="rim" x={45 * PITCH} y={119} art="o======o"/>
      <g transform="translate(424 115)">
        <Lines className="net" x={-4 * PITCH} y={16} art={String.raw` \X/\X/
  \XX/
   \/`}/>
      </g>
    </g>
  </>;
});

export const Shooter = memo(function Shooter() {
  return <g transform="scale(1.3)" textAnchor="middle">
    <text y="-42">o</text>
    <text y="-28" className="low-arm">{'/|\\'}</text>
    <text y="-28" className="high-arm">{'\\|/'}</text>
    <text y="-14">|</text>
    <text>{'/ \\'}</text>
  </g>;
});
