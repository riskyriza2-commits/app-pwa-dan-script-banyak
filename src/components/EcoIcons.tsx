import React from 'react';

interface IconProps {
  className?: string;
}

/** Small green ATM / cash slot icon used inside Tarik Saldo & Isi Saldo pills */
export const AtmCashIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <rect x="2" y="3" width="20" height="5" rx="1.5" fill="#185c27" />
    <rect x="4" y="4.5" width="16" height="2" rx="0.8" fill="#0d3816" />
    <rect
      x="6.5"
      y="5.5"
      width="11"
      height="15"
      rx="1"
      fill="#76be68"
      stroke="#185c27"
      strokeWidth="1.2"
    />
    <circle cx="12" cy="13" r="2.6" fill="#2d7a36" />
    <path
      d="M4.2 10.5v5M3.1 14.1l1.1 1.4 1.1-1.4M19.8 10.5v5M18.7 14.1l1.1 1.4 1.1-1.4"
      stroke="#185c27"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Bold 3-arrow green recycling symbol matching mockup 0003 (SETOR SAMPAH) */
export const RecycleArrowsIcon: React.FC<IconProps> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Top-left to top-right arrow */}
    <path
      d="M20.5 23.5L27.5 11.5C29.4 8.2 34.6 8.2 36.5 11.5L40.5 18.4L44.2 16.3L41.8 27.6L30.8 24L34.3 22L31.9 17.8L25.5 28.8L20.5 23.5Z"
      fill="#6eb236"
      stroke="#4e8522"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Bottom-right to top arrow */}
    <path
      d="M43.8 29.8L51 42.2C52.9 45.5 50.5 49.6 46.7 49.6H38.5V53.8L30 46.5L38.5 39.2V43.2H43.4L37.5 33L43.8 29.8Z"
      fill="#6eb236"
      stroke="#4e8522"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Bottom-left arrow */}
    <path
      d="M27.2 49.6H17.3C13.5 49.6 11.1 45.5 13 42.2L16.9 35.4L13.3 33.3L24 30.2L26.9 41.2L23.3 39.1L20.5 43.9H27.2V49.6Z"
      fill="#6eb236"
      stroke="#4e8522"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/** Winged flying money stack matching mockup 0003 (TARIK SALDO) */
export const FlyingMoneyIcon: React.FC<IconProps> = ({
  className = 'w-11 h-11',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Left wing */}
    <path
      d="M23 30C16 24 10 15 9 9C14 10 20 14 25 21C18 19 12 18 8 18C11 22 16 25 22 27C15 26 10 26 7 27C10 30 15 32 22 33Z"
      fill="#edf0ed"
      stroke="#4e5850"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Right wing */}
    <path
      d="M41 33C48 39 54 47 55 53C50 52 44 48 39 41C46 43 52 44 56 44C53 40 48 37 42 35C49 36 54 36 57 35C54 32 49 30 42 29Z"
      fill="#edf0ed"
      stroke="#4e5850"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Stack bottom layers */}
    <g transform="rotate(-14 32 32)">
      <rect
        x="15"
        y="25"
        width="34"
        height="19"
        rx="2"
        fill="#a3b59d"
        stroke="#4a5a47"
        strokeWidth="1.3"
      />
      <rect
        x="15"
        y="22"
        width="34"
        height="19"
        rx="2"
        fill="#bdd0b7"
        stroke="#4a5a47"
        strokeWidth="1.3"
      />
      {/* Top bill */}
      <rect
        x="15"
        y="19"
        width="34"
        height="19"
        rx="2"
        fill="#96bd8a"
        stroke="#3b5e36"
        strokeWidth="1.4"
      />
      <rect
        x="18"
        y="22"
        width="28"
        height="13"
        rx="1.2"
        fill="#b5d3aa"
        stroke="#5d8455"
        strokeWidth="1"
      />
      {/* Currency band */}
      <rect
        x="27.5"
        y="19"
        width="9"
        height="19"
        fill="#d9c698"
        stroke="#73633c"
        strokeWidth="1.1"
      />
      <circle cx="32" cy="28.5" r="4.2" fill="#92b687" stroke="#45653d" strokeWidth="1" />
      <text
        x="32"
        y="31.5"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="800"
        fill="#243a1f"
        fontFamily="serif"
      >
        $
      </text>
    </g>
  </svg>
);

/** Rolled green parchment report sheet matching mockup 0003 (RIWAYAT pengumpul) */
export const ReportScrollIcon: React.FC<IconProps> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Scroll main sheet */}
    <path
      d="M17 12C17 9.8 18.8 8 21 8H49C51.2 8 53 9.8 53 12V48C53 50.2 51.2 52 49 52H15C12.8 52 11 50.2 11 48V45H17V12Z"
      fill="#eef9f1"
      stroke="#5c9c6b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Rolled curl at bottom-left */}
    <path
      d="M11 45C11 43.3 12.3 42 14 42H44C45.7 42 47 43.3 47 45V48C47 50.2 45.2 52 43 52H15C12.8 52 11 50.2 11 48V45Z"
      fill="#8dc796"
      stroke="#538f5d"
      strokeWidth="1.8"
    />
    {/* Header lines */}
    <rect x="22" y="13" width="24" height="2.4" rx="1.2" fill="#4aa863" />
    {/* Small bar chart */}
    <rect x="22" y="19" width="12" height="9" rx="1" fill="#d9f4df" stroke="#85d799" strokeWidth="1" />
    <rect x="24" y="23" width="2.2" height="4" fill="#328f4b" />
    <rect x="27.2" y="21" width="2.2" height="6" fill="#52b86d" />
    <rect x="30.4" y="24" width="2.2" height="3" fill="#328f4b" />
    {/* Text lines beside chart */}
    <rect x="37" y="19.5" width="9" height="2" rx="1" fill="#7ec991" />
    <rect x="37" y="23" width="9" height="2" rx="1" fill="#7ec991" />
    <rect x="37" y="26.5" width="6" height="2" rx="1" fill="#7ec991" />
    {/* Lower mini line graph */}
    <rect x="22" y="31" width="24" height="8" rx="1" fill="#d9f4df" stroke="#85d799" strokeWidth="1" />
    <path
      d="M24 37L29 34L34 36L43 32.5"
      stroke="#2f8f47"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Light-green bars + dark-green trend line with dots matching mockup 0003 (LAPORAN) */
export const BarLineChartIcon: React.FC<IconProps> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Bars */}
    <rect x="10" y="39" width="6.5" height="14" rx="1" fill="#b8e3a1" />
    <rect x="19" y="34" width="6.5" height="19" rx="1" fill="#b8e3a1" />
    <rect x="28" y="31" width="6.5" height="22" rx="1" fill="#b8e3a1" />
    <rect x="37" y="35" width="6.5" height="18" rx="1" fill="#b8e3a1" />
    <rect x="46" y="26" width="6.5" height="27" rx="1" fill="#b8e3a1" />
    {/* Line graph */}
    <path
      d="M13 33L22 25L31 27L40 20L49 14"
      stroke="#1e4223"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="13" cy="33" r="2.6" fill="#ffffff" stroke="#1e4223" strokeWidth="1.8" />
    <circle cx="22" cy="25" r="2.6" fill="#ffffff" stroke="#1e4223" strokeWidth="1.8" />
    <circle cx="31" cy="27" r="2.6" fill="#ffffff" stroke="#1e4223" strokeWidth="1.8" />
    <circle cx="40" cy="20" r="2.6" fill="#ffffff" stroke="#1e4223" strokeWidth="1.8" />
    <circle cx="49" cy="14" r="2.6" fill="#ffffff" stroke="#1e4223" strokeWidth="1.8" />
  </svg>
);

/** Waving dollar bill with location pin matching mockup 0020 (ATUR PENJUALAN) */
export const MoneyPinIcon: React.FC<IconProps> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Waving green bill */}
    <path
      d="M11 33C17 28 24 30 31 34C38 38 45 40 53 35L49 49C41 53 34 51 27 47C20 43 13 41 7 46L11 33Z"
      fill="#87bf82"
      stroke="#367a3c"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M14 36C19 32.5 25 34 31 37.5C37 41 43 42.5 49 38.5L46.5 46.5C40.5 49.5 34.5 48 28.5 44.5C22.5 41 16.5 39.5 11.5 43L14 36Z"
      fill="#aed4a9"
    />
    <ellipse cx="30" cy="40.5" rx="6.2" ry="4.5" transform="rotate(14 30 40.5)" fill="#23882b" />
    <text
      x="30"
      y="43.5"
      textAnchor="middle"
      fontSize="8.5"
      fontWeight="800"
      fill="#ffffff"
      fontFamily="serif"
    >
      $
    </text>
    {/* Dark green location pin above right */}
    <path
      d="M41 10C35.5 10 31 14.4 31 19.8C31 26.8 41 35 41 35C41 35 51 26.8 51 19.8C51 14.4 46.5 10 41 10Z"
      fill="#1b4d21"
      stroke="#0f3414"
      strokeWidth="1.5"
    />
    <circle cx="41" cy="19.8" r="4.2" fill="#ffffff" />
  </svg>
);

/** Scalloped dark-green seal badge with white checkmark matching mockup 0020 (VERIFIKASI) */
export const VerifiedSealIcon: React.FC<IconProps> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M32 7L37.2 11.4L44 10.6L46.7 16.9L53 19.6L52.2 26.4L56.6 31.6L52.2 36.8L53 43.6L46.7 46.3L44 52.6L37.2 51.8L32 56.2L26.8 51.8L20 52.6L17.3 46.3L11 43.6L11.8 36.8L7.4 31.6L11.8 26.4L11 19.6L17.3 16.9L20 10.6L26.8 11.4L32 7Z"
      fill="#326c31"
    />
    <path
      d="M22.5 32.5L29 39L42 25"
      stroke="#ffffff"
      strokeWidth="4.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Green folder with paperclip matching mockup 0020 (RIWAYAT pengepul) */
export const ClippedFolderIcon: React.FC<IconProps> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Back tab */}
    <path
      d="M11 18C11 15.8 12.8 14 15 14H26L30 19H49C51.2 19 53 20.8 53 23V46C53 48.2 51.2 50 49 50H15C12.8 50 11 48.2 11 46V18Z"
      fill="#b4dbad"
      stroke="#6ba463"
      strokeWidth="1.5"
    />
    {/* Sheet peeking out */}
    <rect x="16" y="21" width="32" height="10" rx="1.5" fill="#f5faf4" />
    {/* Front green folder flap */}
    <rect
      x="11"
      y="24"
      width="42"
      height="26"
      rx="3"
      fill="#76b86a"
      stroke="#539149"
      strokeWidth="1.5"
    />
    {/* Orange/gold paperclip on right */}
    <path
      d="M42 15V31C42 33.8 39.8 36 37 36C34.2 36 32 33.8 32 31V18C32 16.1 33.6 14.5 35.5 14.5C37.4 14.5 39 16.1 39 18V29.5C39 30.6 38.1 31.5 37 31.5C35.9 31.5 35 30.6 35 29.5V20"
      stroke="#d69c46"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);

/** Outlined green open book matching mockup 0020 (BUKU BESAR) */
export const OpenLedgerBookIcon: React.FC<IconProps> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Left & right covers */}
    <path
      d="M9 17L32 21L55 17V47L32 51L9 47V17Z"
      fill="#ffffff"
      stroke="#367a32"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Inner pages */}
    <path
      d="M14 13L32 17L50 13V43L32 47L14 43V13Z"
      fill="#ffffff"
      stroke="#367a32"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Spine */}
    <path d="M32 17V47" stroke="#367a32" strokeWidth="2.2" />
    {/* Page lines left */}
    <path
      d="M18 21L28 23M18 27L28 29M18 33L28 35"
      stroke="#6eb467"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {/* Page lines right */}
    <path
      d="M36 23L46 21M36 29L46 27M36 35L46 33"
      stroke="#6eb467"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

/** Soft botanical 3-leaf sprout icon */
export const ThreeLeafSproutIcon: React.FC<IconProps> = ({
  className = 'w-11 h-11',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Top center leaf */}
    <path
      d="M32 11C25 18 24 29 32 37C40 29 39 18 32 11Z"
      fill="#7eb86f"
    />
    {/* Left leaf */}
    <path
      d="M12 24C14 34 22 40 31 39C29 29 21 23 12 24Z"
      fill="#6ca362"
    />
    {/* Right leaf */}
    <path
      d="M52 24C43 23 35 29 33 39C42 40 50 34 52 24Z"
      fill="#8fc680"
    />
    {/* Stem & vein cutaways */}
    <path
      d="M32 52V37M32 37L32 22M31 39L20 30M33 39L44 30"
      stroke="#144d25"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>
);
