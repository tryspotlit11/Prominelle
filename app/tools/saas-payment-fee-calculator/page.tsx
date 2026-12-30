import type { Metadata } from "next";
import CalcPage from "@/components/calc/CalcPage";
import PaymentFees from "@/components/calc/PaymentFees";
import { PROVIDERS } from "@/lib/calc/fees";

const PATH = "/tools/saas-payment-fee-calculator";
const DESCRIPTION = "Compare what Stripe, Paddle, Creem, Polar, Dodo Payments and Chargebee cost for your SaaS each month. Enter sales, average payment and foreign cards.";

export const metadata: Metadata = {
  title: "SaaS Payment Fee Calculator: Stripe vs Paddle vs Polar",
  description: DESCRIPTION,
  alternates: { canonical: PATH },
};

export default function Page() {
  return (
    <CalcPage
      tool="fee-calculator"
      path={PATH}
      title="SaaS payment fee calculator"
      lede="Type your monthly sales. See what each payment provider would take, and which ones also handle your sales tax."
      description={DESCRIPTION}
      checked="Fees read December 31, 2026"
      method={[
        ["Who it is for", "A US company that sells subscriptions, paid by card. Fees differ if your company is in another country."],
        ["Merchant of record", "Paddle, Polar, Creem, Dodo Payments and Stripe Managed Payments are the seller on paper. They collect and pay sales tax and VAT for you."],
        ["Stripe + Stripe Billing", "2.9% + 30¢ per card payment, plus 0.7% for subscriptions."],
        ["Stripe + Chargebee", "The same Stripe card fee, plus Chargebee: 0.80%, or $99 + 0.65%, whichever is less."],
        ["Foreign cards", "Stripe, Polar and Dodo Payments add 1.5%. Creem and Paddle list no extra card fee."],
      ]}
      limits={[
        "Currency conversion, refunds, chargebacks and payout fees.",
        "Sales tax work. With a plain Stripe setup you do it yourself or pay for a tool, so the lowest fee is not always the lowest cost.",
        "Custom prices. Most providers offer less if you sell a lot.",
        "Fees charged on the tax part of a payment.",
      ]}
      sources={[...new Map(PROVIDERS.map((p) => [p.name, p.url] as [string, string])).entries()]}
      faq={[
        { q: "Is Stripe cheaper than Paddle?", a: "On fees alone, yes for most US card sales. $10,000 a month at $50 each costs about $420 with Stripe and Stripe Billing, and $600 with Paddle. Paddle’s price includes sales tax and VAT work. Stripe’s does not." },
        { q: "What is a merchant of record?", a: "A company that sells your product to the customer on your behalf. It collects the sales tax, files it and handles many disputes. You get one payout and one invoice." },
        { q: "Which merchant of record has the lowest fee?", a: "In this list, usually Creem at 3.9% + 40¢. Polar can be lower at higher volume on its paid plans if most buyers use US cards. Check payout fees and supported countries before you choose." },
        { q: "Why does the average payment matter?", a: "Each payment also has a fixed fee of 30 to 50 cents. On a $10 plan, 50 cents is 5% of the sale. On a $200 plan it is almost nothing." },
      ]}
      reading={[
        ["Best merchant of record, according to ChatGPT", "/shortlists/best-merchant-of-record-for-saas"],
        ["Best subscription billing software, according to ChatGPT", "/shortlists/best-subscription-billing-software-for-saas"],
        ["All ChatGPT Shortlists", "/shortlists"],
        ["AI visibility tool cost calculator", "/tools/ai-visibility-cost-calculator"],
      ]}
      closing={{ title: "Do buyers find you in ChatGPT?", sub: "Enter your website. See if ChatGPT names your product, who it names instead, and the pages it reads." }}
    >
      <PaymentFees />
    </CalcPage>
  );
}
