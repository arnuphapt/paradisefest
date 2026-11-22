import { getFeatureByType, type FeatureType } from "@/lib/features";

function PreviewFrame({ type }: { type: FeatureType }) {
  const label = getFeatureByType(type)?.name ?? type;
  return (
    <div className={`gift-preview gift-preview--${type}`}>
      <span>{label}</span>
    </div>
  );
}

export function GiftVisual({ type }: { type: FeatureType }) {
  return (
    <div className={`gift-art gift-art--${type}`} aria-hidden="true">
      {type === "krathong" || type === "bouquet" || type === "tarot" || type === "booth" ? (
        <PreviewFrame type={type} />
      ) : null}
      {type === "deeptalk" ? (
        <div className="conversation-cards">
          <div className="conversation-card conversation-card--back">
            <span>just us.</span>
            <i>
              บทสนทนา
              <br />
              ที่อยากมีด้วยกัน
            </i>
            <span>paradisefest</span>
          </div>
          <div className="conversation-card conversation-card--front">
            <span>DEEPTALK · ความรัก</span>
            <b>
              เรื่องเล็ก ๆ อะไร
              <br />
              ที่ทำให้ยิ้มได้
              <br />
              เมื่อนึกถึงเรา?
            </b>
            <span>เปิดใจทีละใบ</span>
          </div>
        </div>
      ) : null}
      {type === "xmas" ? (
        <svg className="christmas-gifts" viewBox="0 0 300 290" fill="none">
          <defs>
            <linearGradient id="gift-paper" x1="70" y1="130" x2="220" y2="270" gradientUnits="userSpaceOnUse">
              <stop stopColor="#d5d9b9" />
              <stop offset="1" stopColor="#a6af85" />
            </linearGradient>
            <linearGradient id="gift-ribbon" x1="100" y1="90" x2="200" y2="230" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f0d7b2" />
              <stop offset="1" stopColor="#c8a277" />
            </linearGradient>
            <linearGradient id="gift-rose" x1="120" y1="100" x2="270" y2="210" gradientUnits="userSpaceOnUse">
              <stop stopColor="#eac6c5" />
              <stop offset="1" stopColor="#c9949a" />
            </linearGradient>
          </defs>
          <ellipse cx="157" cy="269" rx="115" ry="12" fill="#403c32" opacity=".08" />
          <g transform="rotate(-9 100 200)">
            <path d="m36 167 79-16 65 31-78 18z" fill="#e5e6d0" />
            <path d="m36 167 66 33v69l-66-35z" fill="url(#gift-paper)" />
            <path d="m102 200 78-18v67l-78 20z" fill="#919d73" />
            <path d="m64 162 67 31v69l-27 7v-69l-66-33z" fill="url(#gift-ribbon)" />
            <path
              d="m74 144-15-34c-7-17 26-13 41 9l16 29m-16-5 38-36c20-14 29 13 6 25l-28 16"
              stroke="#c7a275"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path d="m40 169 61 30 77-18" stroke="#f2efdf" strokeWidth="2" />
          </g>
          <g transform="rotate(10 207 172)">
            <path d="m149 129 57-12 55 24-57 14z" fill="#f6dedd" />
            <path d="m149 129 55 26v78l-55-27z" fill="url(#gift-rose)" />
            <path d="m204 155 57-14v76l-57 16z" fill="#b77d86" />
            <path d="m171 124 53 26v78l-19 5v-78l-55-26z" fill="#f2e1bd" />
            <path
              d="m195 118-24-29c-15-19 14-28 29-2l9 26m-2 0 22-33c15-19 30 5 10 20l-26 18"
              stroke="#e3cfa5"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <path d="m150 131 54 25 55-14" stroke="#fff1e6" strokeWidth="2" />
          </g>
          <path d="m232 64 3 8 9 1-7 5 2 8-7-5-7 5 2-8-6-5 8-1z" fill="#ba9b5c" />
          <path d="m58 81 2 5 6 1-4 3 1 5-5-3-4 3 1-5-4-3 5-1z" fill="#c7b486" />
        </svg>
      ) : null}
    </div>
  );
}
