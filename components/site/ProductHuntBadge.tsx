/* Product Hunt launch badge (launch 1318180, 5 Dec 2026). The official
   embed from producthunt.com/posts/spotlit/embed, dark theme to match the
   site. Plain <img>: it is a remote SVG and needs no Next image config. */
export const PRODUCT_HUNT_URL =
  "https://www.producthunt.com/products/hafiz?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-spotlit";

export default function ProductHuntBadge({ className = "" }: { className?: string }) {
  return (
    <a
      href={PRODUCT_HUNT_URL}
      target="_blank"
      rel="noopener"
      className={`inline-block transition-opacity hover:opacity-90 ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1318180&theme=dark"
        alt="Spotlit - See if AI recommends your brand, and who it names instead | Product Hunt"
        width={250}
        height={54}
        style={{ width: 250, height: 54 }}
      />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
