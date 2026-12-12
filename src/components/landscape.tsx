// A miniature riverside panorama, composed entirely from local vector artwork.
function Pine({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-2 0 0-72 3 0" />
      <path d="M0-72Q-4-59-13-53L-5-54Q-10-44-20-39L-9-40Q-14-31-25-26L-11-27Q-18-19-31-13Q-6-12 0-17Q13-11 32-14Q21-18 13-27L25-26Q13-32 10-40L20-39Q10-46 6-54L14-53Q3-62 0-72Z" />
    </g>
  );
}

function Roof({ y, size }: { y: number; size: number }) {
  return (
    <g transform={`translate(372 ${y}) scale(${size})`}>
      <path fill="#A54130" d="M-38 0H38V33H-38z" />
      <path fill="#FECE87" d="M-33 7H33V26H-33z" />
      <path
        stroke="#813328"
        strokeWidth="3"
        d="M-24 4V30M-14 4V30M-5 4V30M5 4V30M14 4V30M24 4V30"
      />
      <path fill="#DC4532" d="M-58 2H58L52 8H-52ZM-50 26H50V31H-50Z" />
      <path
        fill="#1C3B4C"
        d="M-75-8Q-60 3-27-17L0-34 29-16Q55 0 75-8L60 3H-60Z"
      />
      <path
        d="M-74-8Q-60 3-27-17L0-34 29-16Q56 0 74-8"
        fill="none"
        stroke="#B4432F"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M-57 3V14M57 3V14" stroke="#953B30" strokeWidth="1.5" />
      <g fill="#F65139">
        <ellipse cx="-57" cy="13" rx="4" ry="6" />
        <ellipse cx="57" cy="13" rx="4" ry="6" />
      </g>
    </g>
  );
}

export function Landscape({ greeting = false }: { greeting?: boolean }) {
  return (
    <div className="river-art" aria-hidden="true">
      <svg viewBox="0 0 540 366" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="325" cy="137" r="101" fill="#FFA16D" />
        <circle cx="325" cy="137" r="88" stroke="#FFE3BF" strokeOpacity=".55" />
        <g fill="#FFF9EE">
          <path d="M357 87H494C478 83 469 68 450 73C440 52 415 58 411 71C391 68 387 84 357 87Z" />
          <path d="M54 170H203C188 160 166 170 150 152C129 131 110 147 104 157Q86 153 54 170Z" />
          <path
            d="M85 180H143M368 99H419M481 94H514"
            stroke="#FFF9EE"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
        <path
          fill="#F9C8A1"
          d="M0 244Q61 205 85 220Q136 168 172 191Q194 198 235 163Q268 135 315 193Q347 219 401 168Q465 109 540 154V299H0Z"
        />
        <path
          fill="#94C3B9"
          d="M0 212C26 217 59 142 103 196C140 241 148 182 181 211C220 246 234 180 263 197Q314 241 370 211Q397 172 446 180Q537 52 540 130V275H0Z"
        />
        <path
          fill="#5CA29C"
          d="M0 220Q52 187 106 224T204 239Q252 189 298 220T413 232Q492 127 540 170V297H0Z"
        />
        <path
          fill="#DCF0E6"
          d="M0 259Q67 233 143 253T277 254Q386 241 540 250V366H0Z"
        />
        <path
          fill="#B4DFD3"
          d="M0 276Q101 251 190 272Q271 282 383 261L540 276V366H0Z"
        />
        <path
          d="M62 274H175M281 282H425M31 330H151M237 343H387M373 350H446M130 312H203M198 292H228M269 337H295"
          stroke="#F1FBED"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <g fill="#28686C">
          <Pine x={292} y={227} size={0.76} />
          <Pine x={266} y={241} size={0.48} />
          <Pine x={453} y={210} size={1.02} />
          <Pine x={484} y={208} size={0.88} />
          <Pine x={116} y={246} size={0.5} />
          <Pine x={98} y={241} size={0.7} />
        </g>
        <path stroke="#203B48" strokeWidth="3" d="M372 58V101" />
        <circle cx="372" cy="68" r="4" fill="#243948" />
        <Roof y={110} size={0.7} />
        <Roof y={139} size={0.87} />
        <Roof y={173} size={1.05} />
        <path d="M314 201H431L450 226H297Z" fill="#244752" />
        <path d="M348 201H394L400 224H343Z" fill="#F9C299" />
        <path
          fill="#275963"
          d="M248 251L292 232L321 210L381 219L420 199L479 204L540 174V299Z"
        />
        <path
          fill="#1B414E"
          d="M276 252L319 241L349 232L392 244L440 220L502 214L540 203V303L485 291L400 289L358 272Z"
        />
        <g fill="#173C4B">
          <Pine x={483} y={272} size={1.15} />
          <Pine x={524} y={280} size={1.85} />
          <Pine x={440} y={267} size={0.74} />
          <Pine x={55} y={272} size={0.85} />
          <Pine x={9} y={277} size={1.5} />
        </g>
        <g stroke="#243A49" strokeWidth="3" strokeLinecap="round">
          <path d="M236 109q9-5 16 1 1-11 14-14M204 131q9-5 15 1 1-9 12-13M260 138q7-5 12 0 3-8 10-9" />
        </g>
        <g className="river-boat">
          <path d="M196 306Q238 314 279 302L268 315H210Z" fill="#1A4150" />
          <path d="M213 308Q222 276 251 285Q264 288 265 307Z" fill="#F14D37" />
          <path d="M213 308Q223 280 243 285L239 307Z" fill="#FF885D" />
          <path d="M236 306Q242 279 256 292L258 306Z" fill="#203D4E" />
          <path d="M263 293L288 317" stroke="#203D4E" strokeWidth="2" />
          <path
            d="M206 321H262M265 325H278"
            stroke="#4E9085"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        <path
          fill="#173C4B"
          d="M0 247Q36 255 78 287Q142 288 208 359L250 366H0ZM385 366Q427 324 475 324Q520 317 540 264V366Z"
        />
        <g fill="#EF593D">
          <path d="M0 328Q8 287 49 299Q66 276 93 295Q114 284 134 306Q157 303 171 333Z" />
          <path d="M540 276Q507 251 482 279Q449 273 443 299Q408 293 400 316L540 323Z" />
        </g>
        <g fill="#102F3F">
          <Pine x={10} y={360} size={1.2} />
          <Pine x={77} y={365} size={0.86} />
          <Pine x={513} y={365} size={1.57} />
          <Pine x={470} y={363} size={1.03} />
          <path d="M0 328Q73 299 161 342L245 366H0ZM336 366Q395 345 428 345Q454 319 540 303V366Z" />
        </g>
      </svg>
      {greeting && (
        <div className="river-greeting">
          <b lang="zh-CN">你好</b>
          <span>nǐ hǎo</span>
        </div>
      )}
    </div>
  );
}
