import Image from "next/image";
import { BadgeCheck, CheckCircle2, Clock3, CreditCard, ExternalLink, MessageCircle, QrCode, ShieldCheck, Smartphone } from "lucide-react";
import { Button, Container } from "../DesignSystem";
import SiteFooter from "../SiteFooter";
import SiteHeader from "../SiteHeader";
import CopyDetailButton from "./CopyDetailButton";
import type { PaymentProgram } from "./paymentData";
import styles from "./payment.module.css";

export default function PaymentPage({ program }: { program: PaymentProgram }) {
  return <>
    <SiteHeader variant="landing" ctaHref="/programs" ctaLabel="Explore Programs" />
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroGrid} aria-hidden="true" />
        <Container className={styles.heroLayout}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>{program.eyebrow}</span>
            <h1>{program.title}</h1>
            <h2>{program.lead}</h2>
            <p>{program.description}</p>
            <div className={styles.heroTrust}>
              <span><BadgeCheck size={18} /> Official Sikumna enrollment</span>
              <span><MessageCircle size={18} /> Payment support available</span>
            </div>
            {program.syllabusHref && <a className={styles.syllabusLink} href={program.syllabusHref} target="_blank" rel="noreferrer">{program.syllabusLabel}<ExternalLink size={17} /></a>}
          </div>
          <aside className={styles.priceCard} aria-label="Program fee">
            <span className={styles.priceLabel}>Program fee</span>
            {program.actualPrice && <div className={styles.actualPrice}><span>Actual price</span><del>{program.actualPrice}</del></div>}
            {program.priceNote && <p className={styles.priceNote}>{program.priceNote}</p>}
            <div className={styles.offerCard}>
              {program.offerNote && <strong>{program.offerNote}</strong>}
              <b>{program.price}</b>
              <span>{program.priceSuffix}</span>
            </div>
            <div className={styles.priceAssurance}><ShieldCheck size={20} /><span>Pay only to the account details shown on this page.</span></div>
          </aside>
        </Container>
      </section>

      {program.timeline && <section className={styles.timelineSection}>
        <Container>
          <div className={styles.sectionHeading}><span>Your six-month runway</span><h2>A clear path from offer to client acquisition</h2></div>
          <div className={styles.timeline}>{program.timeline.map((item, index) => <article key={item.title}><i>{String(index + 1).padStart(2, "0")}</i><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>
        </Container>
      </section>}

      <section className={styles.processSection}>
        <Container>
          <div className={styles.processGrid}>
            <article><span><CreditCard size={22} /></span><div><small>Step 1</small><strong>Choose a payment method</strong></div></article>
            <article><span><QrCode size={22} /></span><div><small>Step 2</small><strong>Scan or transfer</strong></div></article>
            <article><span><MessageCircle size={22} /></span><div><small>Step 3</small><strong>Send your screenshot</strong></div></article>
          </div>
        </Container>
      </section>

      <section className={styles.paymentSection}>
        <Container>
          <div className={styles.sectionHeading}><span>Payment options</span><h2>Choose the method that works for you</h2><p>Use a QR code or transfer with the details below. Check the recipient name before confirming your payment.</p></div>
          <div className={`${styles.methodGrid} ${program.methods.length === 1 ? styles.singleMethod : ""}`}>
            {program.methods.map((method) => <article className={styles.methodCard} key={method.name}>
              <div className={styles.methodHeader}><div><span>Payment method</span><h3>{method.name}</h3>{method.description && <p>{method.description}</p>}</div><Smartphone size={25} /></div>
              <div className={styles.methodBody}>
                <div className={styles.details}>
                  {method.details.map((detail) => <div className={styles.detailRow} key={detail.label}><div><span>{detail.label}</span><strong>{detail.value}</strong></div><CopyDetailButton value={detail.copyValue ?? detail.value} label={detail.label} /></div>)}
                  {method.note && <p className={styles.methodNote}><ShieldCheck size={17} />{method.note}</p>}
                </div>
                <figure className={styles.qrCard}><div><Image src={method.qr} alt={method.qrAlt} fill sizes="(max-width: 620px) 78vw, 260px" /></div><figcaption>Scan to make your payment</figcaption></figure>
              </div>
            </article>)}
          </div>
        </Container>
      </section>

      <section className={styles.afterSection}>
        <Container>
          <div className={styles.afterCard}>
            <div className={styles.afterCopy}>
              <span className={styles.afterIcon}><CheckCircle2 size={25} /></span>
              <div><small>After payment</small><h2>Send your payment screenshot</h2><p>{program.afterPaymentText}</p><div className={styles.supportDetails}><strong>{program.supportName}</strong><span>{program.supportNumber}</span></div></div>
            </div>
            <div className={styles.afterAction}>
              {program.supportImage ? <div className={styles.supportImage}><Image src={program.supportImage} alt={`${program.supportName} representative`} fill sizes="120px" /></div> : <div className={styles.whatsappIcon}><MessageCircle size={38} /></div>}
              <Button href={program.whatsappHref} size="lg">Send screenshot on WhatsApp</Button>
              <span><Clock3 size={15} /> Keep this page open until your transfer is complete.</span>
            </div>
          </div>
        </Container>
      </section>
    </main>
    <SiteFooter />
  </>;
}
